import { useState } from 'react'
import type { AppSettings } from '../types'
import type { UiLang } from '../i18n'
import { t, isRtl } from '../i18n'

type Step = 'lang' | 'anthropic' | 'privacy'

export function Wizard({
  settings,
  onDone,
  onSettings,
}: {
  settings: AppSettings
  onDone: () => void
  onSettings: (p: Partial<AppSettings>) => void
}) {
  const [step, setStep] = useState<Step>('lang')
  const [apiKey, setApiKey] = useState('')
  const [optIn, setOptIn] = useState(false)
  const [understood, setUnderstood] = useState(false)
  const lang = settings.uiLang

  const box =
    'mx-auto w-full max-w-md rounded-2xl bg-white/95 p-6 text-primary-dark shadow-xl dark:bg-[#0B3D2A] dark:text-on-dark'

  return (
    <div
      className={`flex min-h-screen items-center justify-center px-4 ${lang === 'ur' ? 'font-urdu' : ''}`}
      style={{ background: 'linear-gradient(160deg, #0B3D2A, #1B7F4B)' }}
      dir={isRtl(lang) ? 'rtl' : 'ltr'}
    >
      <div className={box}>
        {step === 'lang' && (
          <>
            <h1 className="text-2xl font-semibold">{t(lang, 'wizardWelcome')}</h1>
            <p className="mt-2 text-sm opacity-80">{t(lang, 'wizardLang')}</p>
            <div className="mt-4 flex flex-col gap-2">
              {(['en', 'ur', 'roman'] as UiLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  className={`rounded-xl border px-3 py-2 ${settings.uiLang === l ? 'border-primary bg-primary-light' : ''}`}
                  onClick={() => onSettings({ uiLang: l })}
                >
                  {l === 'en' ? 'English' : l === 'ur' ? 'اردو' : 'Roman Urdu'}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="mt-6 w-full rounded-full bg-primary py-2 text-on-dark"
              onClick={() => setStep('anthropic')}
            >
              {t(lang, 'continue')}
            </button>
          </>
        )}

        {step === 'anthropic' && (
          <>
            <h2 className="text-xl font-semibold">{t(lang, 'anthropicRequired')}</h2>
            <p className="mt-2 text-sm text-danger">{t(lang, 'anthropicWarning')}</p>
            <label className="mt-3 flex items-start gap-2 text-sm">
              <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} />
              {t(lang, 'anthropicOptIn')}
            </label>
            <input
              className="mt-2 w-full rounded border p-2"
              type="password"
              placeholder="sk-ant-…"
              value={apiKey}
              disabled={!optIn}
              onChange={(e) => setApiKey(e.target.value)}
              autoComplete="off"
            />
            <button
              type="button"
              className="mt-4 w-full rounded-full bg-primary py-2 text-on-dark disabled:opacity-50"
              disabled={!optIn || !apiKey.trim()}
              onClick={async () => {
                const key = apiKey.trim()
                await window.safeIsb?.setAnthropicKey(key)
                onSettings({ provider: 'anthropic', engineReady: true })
                setStep('privacy')
              }}
            >
              {t(lang, 'continue')}
            </button>
          </>
        )}

        {step === 'privacy' && (
          <>
            <h2 className="text-xl font-semibold">{t(lang, 'privacyTitle')}</h2>
            <p className="mt-2 text-sm">{t(lang, 'privacyBody')}</p>
            {settings.engineReady && (
              <p className="mt-2 text-sm text-primary">{t(lang, 'engineReady')}</p>
            )}
            <label className="mt-4 flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={understood}
                onChange={(e) => setUnderstood(e.target.checked)}
              />
              {t(lang, 'iUnderstand')}
            </label>
            <button
              type="button"
              disabled={!understood}
              className="mt-4 w-full rounded-full bg-primary py-2 text-on-dark disabled:opacity-50"
              onClick={() => {
                onSettings({ wizardComplete: true })
                onDone()
              }}
            >
              {t(lang, 'continue')}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
