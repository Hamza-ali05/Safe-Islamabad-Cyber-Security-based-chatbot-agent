import { useState } from 'react'
import type { AppSettings } from '../types'
import type { UiLang } from '../i18n'
import { t } from '../i18n'
import { X } from 'lucide-react'

export function SettingsDrawer({
  open,
  lang,
  settings,
  onClose,
  onChange,
  onDeleteAll,
  onImportContacts,
}: {
  open: boolean
  lang: UiLang
  settings: AppSettings
  onClose: () => void
  onChange: (patch: Partial<AppSettings>) => void
  onDeleteAll: () => void
  onImportContacts: () => void
}) {
  const [apiKey, setApiKey] = useState('')
  const [savingKey, setSavingKey] = useState(false)

  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/40" role="dialog" aria-modal aria-label={t(lang, 'settings')}>
      <div className="h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-xl dark:bg-[#0B3D2A] dark:text-on-dark">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t(lang, 'settings')}</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>
        <label className="mb-3 block text-sm">
          {t(lang, 'language')}
          <select
            className="mt-1 w-full rounded border p-2 dark:bg-primary-dark"
            value={settings.uiLang}
            onChange={(e) => onChange({ uiLang: e.target.value as UiLang })}
          >
            <option value="en">English</option>
            <option value="ur">اردو</option>
            <option value="roman">Roman Urdu</option>
          </select>
        </label>
        <label className="mb-3 block text-sm">
          Chat {t(lang, 'language')}
          <select
            className="mt-1 w-full rounded border p-2 dark:bg-primary-dark"
            value={settings.chatLang}
            onChange={(e) => onChange({ chatLang: e.target.value as AppSettings['chatLang'] })}
          >
            <option value="auto">{t(lang, 'auto')}</option>
            <option value="en">English</option>
            <option value="ur">اردو</option>
            <option value="roman">Roman Urdu</option>
          </select>
        </label>
        <p className="mb-1 text-sm font-medium">{t(lang, 'provider')}: Anthropic (Claude)</p>
        <label className="mb-3 block text-sm">
          {t(lang, 'model')}
          <input
            className="mt-1 w-full rounded border p-2 dark:bg-primary-dark"
            value={settings.anthropicModel}
            onChange={(e) => onChange({ anthropicModel: e.target.value })}
          />
        </label>
        <label className="mb-3 block text-sm">
          {t(lang, 'anthropicKey')}
          <input
            className="mt-1 w-full rounded border p-2 dark:bg-primary-dark"
            type="password"
            placeholder="sk-ant-…"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            autoComplete="off"
          />
        </label>
        <button
          type="button"
          disabled={!apiKey.trim() || savingKey}
          className="mb-3 w-full rounded-lg border border-primary px-3 py-2 text-sm disabled:opacity-50"
          onClick={async () => {
            setSavingKey(true)
            try {
              await window.safeIsb?.setAnthropicKey(apiKey.trim())
              setApiKey('')
              onChange({ provider: 'anthropic', engineReady: true })
            } finally {
              setSavingKey(false)
            }
          }}
        >
          {t(lang, 'saveApiKey')}
        </button>
        {(
          [
            ['largeText', 'fontSize'],
            ['darkMode', 'darkMode'],
            ['historyOn', 'history'],
            ['discreet', 'discreet'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="mb-2 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(settings[key])}
              onChange={(e) => onChange({ [key]: e.target.checked })}
            />
            {t(lang, label)}
          </label>
        ))}
        <label className="mb-3 mt-4 block text-sm">
          {t(lang, 'trustedContact')}
          <input
            className="mt-1 w-full rounded border p-2 dark:bg-primary-dark"
            value={settings.trustedPhone}
            onChange={(e) => onChange({ trustedPhone: e.target.value })}
            placeholder="+92…"
          />
          <span className="text-xs opacity-70">{t(lang, 'trustedHint')}</span>
        </label>
        <button
          type="button"
          className="mb-2 w-full rounded-lg border border-primary px-3 py-2 text-sm"
          onClick={onImportContacts}
        >
          {t(lang, 'updateContacts')}
        </button>
        <button
          type="button"
          className="w-full rounded-lg bg-danger px-3 py-2 text-sm text-white"
          onClick={onDeleteAll}
        >
          {t(lang, 'deleteAll')}
        </button>
      </div>
    </div>
  )
}
