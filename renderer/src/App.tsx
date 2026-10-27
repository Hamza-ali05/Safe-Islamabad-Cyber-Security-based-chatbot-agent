import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { AppSettings } from './types'
import { postSettings } from './api'
import { Landing } from './components/Landing'
import { Chat } from './components/Chat'
import { NotesScreen } from './components/NotesScreen'
import { Wizard } from './components/Wizard'
import { QuickExitButton } from './components/QuickExitButton'

const DEFAULTS: AppSettings = {
  uiLang: 'en',
  chatLang: 'auto',
  provider: 'anthropic',
  model: '',
  anthropicModel: 'claude-haiku-4-5-20251001',
  largeText: false,
  darkMode: false,
  historyOn: false,
  discreet: false,
  wizardComplete: false,
  trustedPhone: '',
  engineReady: false,
}

type Screen = 'wizard' | 'landing' | 'chat' | 'notes'

function loadLocal(): Partial<AppSettings> {
  try {
    return JSON.parse(localStorage.getItem('safe-isb-settings') || '{}')
  } catch {
    return {}
  }
}

async function syncAnthropicToBackend(anthropicModel: string) {
  const key = await window.safeIsb?.getAnthropicKey()
  await postSettings({
    provider: 'anthropic',
    anthropic_key: key,
    anthropic_model: anthropicModel,
  })
  return Boolean(key)
}

function migrateSettings(raw: Partial<AppSettings>): Partial<AppSettings> {
  const next = { ...raw, provider: 'anthropic' as const }
  // retired Anthropic aliases 404 now
  if (!next.anthropicModel || next.anthropicModel.startsWith('claude-3-5-haiku')) {
    next.anthropicModel = DEFAULTS.anthropicModel
  }
  return next
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULTS,
    ...migrateSettings(loadLocal()),
  }))
  const [screen, setScreen] = useState<Screen>(() =>
    (loadLocal().wizardComplete ?? false) ? 'landing' : 'wizard',
  )
  const sessionId = useMemo(() => `s-${crypto.randomUUID()}`, [])
  const escTimes = useRef<number[]>([])
  const prevScreen = useRef<Screen>('landing')

  const patchSettings = useCallback(async (p: Partial<AppSettings>) => {
    setSettings((s) => {
      const next = { ...s, ...p, provider: 'anthropic' as const }
      localStorage.setItem('safe-isb-settings', JSON.stringify(next))
      return next
    })
    if (window.safeIsb?.saveSettings) await window.safeIsb.saveSettings({ ...p, provider: 'anthropic' })
    if (p.provider || p.model || p.anthropicModel || p.engineReady || p.wizardComplete) {
      const model = p.anthropicModel || settings.anthropicModel
      const hasKey = await syncAnthropicToBackend(model).catch(() => false)
      if (typeof hasKey === 'boolean') {
        setSettings((s) => {
          const next = { ...s, engineReady: hasKey }
          localStorage.setItem('safe-isb-settings', JSON.stringify(next))
          return next
        })
      }
    }
  }, [settings.anthropicModel])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode)
    document.documentElement.classList.toggle('large-text', settings.largeText)
    document.title = settings.discreet ? 'Notes' : 'SAFE-ISB'
  }, [settings.darkMode, settings.largeText, settings.discreet])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const stored = await window.safeIsb?.getSettings()
      if (cancelled) return
      const migrated = stored && Object.keys(stored).length ? migrateSettings(stored) : {}
      if (Object.keys(migrated).length) {
        setSettings((cur) => ({ ...cur, ...migrated }))
        if (migrated.wizardComplete) setScreen((sc) => (sc === 'wizard' ? 'landing' : sc))
      }
      const model =
        (migrated.anthropicModel as string) || settings.anthropicModel || DEFAULTS.anthropicModel
      const hasKey = await syncAnthropicToBackend(model).catch(() => false)
      if (cancelled) return
      setSettings((cur) => {
        const next = { ...cur, provider: 'anthropic' as const, engineReady: Boolean(hasKey) }
        localStorage.setItem('safe-isb-settings', JSON.stringify(next))
        return next
      })
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, [])

  const quickExit = useCallback(() => {
    prevScreen.current = screen === 'notes' ? prevScreen.current : screen
    setScreen('notes')
    window.safeIsb?.quickExitMinimize()
  }, [screen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const now = Date.now()
      escTimes.current = [...escTimes.current.filter((t) => now - t < 800), now]
      if (escTimes.current.length >= 2) {
        escTimes.current = []
        if (screen === 'notes') setScreen(prevScreen.current || 'landing')
        else quickExit()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [quickExit, screen])

  return (
    <>
      {(screen === 'landing' || screen === 'wizard') && (
        <QuickExitButton lang={settings.uiLang} onExit={quickExit} />
      )}
      {screen === 'wizard' && (
        <Wizard
          settings={settings}
          onSettings={patchSettings}
          onDone={() => setScreen('landing')}
        />
      )}
      {screen === 'landing' && (
        <Landing
          lang={settings.uiLang}
          engineReady={settings.engineReady}
          onOpen={() => setScreen('chat')}
          onSetup={() => setScreen('wizard')}
        />
      )}
      {screen === 'chat' && (
        <Chat
          settings={settings}
          sessionId={sessionId}
          onSettings={patchSettings}
          onOpenHelp={() => {}}
          onQuickExit={quickExit}
        />
      )}
      {screen === 'notes' && <NotesScreen lang={settings.uiLang} />}
    </>
  )
}
