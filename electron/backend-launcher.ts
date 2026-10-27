import { ChildProcess, spawn } from 'child_process'
import crypto from 'crypto'
import net from 'net'
import path from 'path'
import { app } from 'electron'
import { loadProjectEnv } from './env-load'

export type BackendHandle = {
  port: number
  token: string
  baseUrl: string
  proc: ChildProcess | null
}

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = net.createServer()
    s.listen(0, '127.0.0.1', () => {
      const addr = s.address()
      if (addr && typeof addr === 'object') {
        const port = addr.port
        s.close(() => resolve(port))
      } else reject(new Error('no port'))
    })
    s.on('error', reject)
  })
}

function waitHealth(baseUrl: string, token: string, ms = 20000): Promise<void> {
  const start = Date.now()
  return new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const r = await fetch(`${baseUrl}/health`, { headers: { 'x-safe-token': token } })
        if (r.ok) return resolve()
      } catch {
        /* retry */
      }
      if (Date.now() - start > ms) return reject(new Error('backend health timeout'))
      setTimeout(tick, 300)
    }
    tick()
  })
}

export async function startBackend(): Promise<BackendHandle> {
  const root = app.isPackaged
    ? path.dirname(app.getPath('exe'))
    : path.join(__dirname, '..', '..')
  if (!app.isPackaged) {
    loadProjectEnv(path.join(__dirname, '..', '..'))
  } else {
    // Packaged: optional key next to the exe (never baked into the installer)
    loadProjectEnv(path.join(process.resourcesPath, '..'))
    loadProjectEnv(app.getPath('userData'))
  }

  const port = await freePort()
  const token = crypto.randomBytes(24).toString('hex')
  const baseUrl = `http://127.0.0.1:${port}`
  const env = {
    ...process.env,
    SAFE_ISB_TOKEN: token,
    SAFE_ISB_ORIGINS: 'app://safe-isb,http://localhost:5173,http://127.0.0.1:5173',
  }

  let proc: ChildProcess | null = null
  const isPackaged = app.isPackaged

  if (isPackaged) {
    const bin = path.join(process.resourcesPath, 'backend', 'safe-isb-backend.exe')
    proc = spawn(bin, ['--host', '127.0.0.1', '--port', String(port)], {
      env,
      stdio: 'ignore',
      windowsHide: true,
    })
  } else {
    const python = path.join(root, '.venv', 'Scripts', 'python.exe')
    proc = spawn(
      python,
      ['-m', 'uvicorn', 'app.main:app', '--app-dir', 'backend', '--host', '127.0.0.1', '--port', String(port)],
      { cwd: root, env, stdio: 'pipe', windowsHide: true },
    )
    proc.stderr?.on('data', (d) => console.error('[backend]', d.toString()))
  }

  proc?.on('error', (err) => console.error('backend spawn error', err.message))
  await waitHealth(baseUrl, token)
  return { port, token, baseUrl, proc }
}

export function stopBackend(handle: BackendHandle | null) {
  if (!handle?.proc) return
  try {
    handle.proc.kill()
  } catch {
    /* ignore */
  }
  handle.proc = null
}
