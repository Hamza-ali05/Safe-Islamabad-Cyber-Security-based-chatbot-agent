import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  safeStorage,
  shell,
  session,
} from 'electron'
import fs from 'fs'
import path from 'path'
import { startBackend, stopBackend, type BackendHandle } from './backend-launcher'
import { loadProjectEnv } from './env-load'

let mainWindow: BrowserWindow | null = null
let backend: BackendHandle | null = null
const settingsPath = () => path.join(app.getPath('userData'), 'settings.json')
const secretPath = () => path.join(app.getPath('userData'), 'anthropic.key')

function readSettings(): Record<string, unknown> {
  try {
    return JSON.parse(fs.readFileSync(settingsPath(), 'utf-8'))
  } catch {
    return {}
  }
}

function writeSettings(patch: Record<string, unknown>) {
  const cur = { ...readSettings(), ...patch }
  fs.writeFileSync(settingsPath(), JSON.stringify(cur, null, 2))
  return cur
}

function createWindow() {
  const discreet = Boolean(readSettings().discreet)
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 900,
    minHeight: 600,
    title: discreet ? 'Notes' : 'SAFE-ISB',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
  mainWindow.webContents.on('will-navigate', (e, url) => {
    const allowed =
      url.startsWith('file://') ||
      url.startsWith('http://localhost:5173') ||
      url.startsWith('http://127.0.0.1:5173')
    if (!allowed) {
      e.preventDefault()
      shell.openExternal(url)
    }
  })

  void loadRenderer(mainWindow)

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function rendererDistPath(): string {
  return path.join(app.getAppPath(), 'renderer', 'dist', 'index.html')
}

async function viteReachable(url: string): Promise<boolean> {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 800)
    const r = await fetch(url, { signal: ctrl.signal })
    clearTimeout(t)
    return r.ok
  } catch {
    return false
  }
}

async function loadRenderer(win: BrowserWindow) {
  const dist = rendererDistPath()
  const viteUrl = process.env.VITE_DEV_SERVER_URL || 'http://127.0.0.1:5173/'

  if (!app.isPackaged && (await viteReachable(viteUrl))) {
    await win.loadURL(viteUrl)
    return
  }

  if (fs.existsSync(dist)) {
    await win.loadFile(dist)
    return
  }

  dialog.showErrorBox(
    'SAFE-ISB',
    'UI failed to load. Start the Vite renderer in another terminal:\n\n  npm run dev --prefix renderer\n\nor build it first:\n\n  npm run build --prefix renderer',
  )
}

function writeAnthropicKey(key: string) {
  if (!safeStorage.isEncryptionAvailable()) {
    fs.writeFileSync(secretPath(), key, { mode: 0o600 })
    return
  }
  fs.writeFileSync(secretPath(), safeStorage.encryptString(key))
}

/** Seed / refresh stored key from .env.local so local + installer-adjacent env works. */
function seedAnthropicFromEnv() {
  const key = process.env.ANTHROPIC_API_KEY || process.env.SAFE_ISB_ANTHROPIC_KEY
  if (!key?.trim()) return
  writeAnthropicKey(key.trim())
}

function registerIpc() {
  ipcMain.handle('backend:info', () => {
    if (!backend) throw new Error('backend not ready')
    return { baseUrl: backend.baseUrl, token: backend.token }
  })
  ipcMain.handle('settings:get', () => readSettings())
  ipcMain.handle('settings:save', (_e, s: Record<string, unknown>) => {
    const next = writeSettings(s)
    if (mainWindow && typeof s.discreet === 'boolean') {
      mainWindow.setTitle(s.discreet ? 'Notes' : 'SAFE-ISB')
    }
    return next
  })
  ipcMain.handle('shell:openExternal', (_e, url: string) => {
    if (/^https?:|^sms:|^mailto:/i.test(url)) return shell.openExternal(url)
  })
  ipcMain.handle('secrets:setAnthropic', (_e, key: string) => {
    writeAnthropicKey(key)
  })
  ipcMain.handle('secrets:getAnthropic', () => {
    if (!fs.existsSync(secretPath())) return null
    const buf = fs.readFileSync(secretPath())
    if (safeStorage.isEncryptionAvailable()) {
      try {
        return safeStorage.decryptString(buf)
      } catch {
        return null
      }
    }
    return buf.toString('utf-8')
  })
  ipcMain.handle('secrets:clearAnthropic', () => {
    if (fs.existsSync(secretPath())) fs.unlinkSync(secretPath())
  })
  ipcMain.handle('window:quickExit', () => {
    if (mainWindow) {
      mainWindow.setTitle('Notes')
      mainWindow.minimize()
    }
  })
  ipcMain.handle('contacts:import', async () => {
    const r = await dialog.showOpenDialog(mainWindow!, {
      filters: [{ name: 'JSON', extensions: ['json'] }],
      properties: ['openFile'],
    })
    if (r.canceled || !r.filePaths[0] || !backend) return { ok: false, error: 'cancelled' }
    const raw = fs.readFileSync(r.filePaths[0], 'utf-8')
    const res = await fetch(`${backend.baseUrl}/contacts/import`, {
      method: 'POST',
      headers: {
        'x-safe-token': backend.token,
        'content-type': 'application/json',
      },
      body: raw,
    })
    if (!res.ok) return { ok: false, error: await res.text() }
    return { ok: true }
  })
  ipcMain.handle('data:deleteAll', () => {
    const dir = app.getPath('userData')
    for (const name of ['settings.json', 'anthropic.key', 'history.json']) {
      const p = path.join(dir, name)
      if (fs.existsSync(p)) fs.unlinkSync(p)
    }
  })
}

app.whenReady().then(async () => {
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' http://127.0.0.1:* http://localhost:* ws://127.0.0.1:* ws://localhost:*; font-src 'self' data:",
        ],
      },
    })
  })
  if (!app.isPackaged) {
    loadProjectEnv(path.join(__dirname, '..', '..'))
  } else {
    loadProjectEnv(path.join(process.resourcesPath, '..'))
    loadProjectEnv(app.getPath('userData'))
  }
  seedAnthropicFromEnv()
  registerIpc()
  try {
    backend = await startBackend()
  } catch (e) {
    console.error(e)
    dialog.showErrorBox(
      'SAFE-ISB',
      'Could not start the local backend. For development, ensure the Python venv exists and dependencies are installed.',
    )
  }
  createWindow()
})

app.on('window-all-closed', () => {
  stopBackend(backend)
  backend = null
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  stopBackend(backend)
  backend = null
})
