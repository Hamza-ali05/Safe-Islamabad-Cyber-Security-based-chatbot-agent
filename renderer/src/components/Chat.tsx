import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Menu, Send, Trash2, FileDown, LifeBuoy, DoorOpen } from 'lucide-react'
import type { AppSettings, ContactEntry, Message } from '../types'
import { CHIPS, EVIDENCE_CHECKLIST, INTRO, isRtl, t } from '../i18n'
import { clearSession, fetchContacts, postSettings, streamChat } from '../api'
import { ContactCards } from './ContactCards'
import { SettingsDrawer } from './SettingsDrawer'

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function riskLabel(kind: string | undefined, tier: string | null | undefined, lang: 'en' | 'ur' | 'roman') {
  if (kind === 'crisis') return t(lang, 'tierCrisis')
  if (tier === 'low') return t(lang, 'tierLow')
  if (tier === 'moderate') return t(lang, 'tierModerate')
  if (tier === 'high') return t(lang, 'tierHigh')
  return null
}

function riskClass(kind: string | undefined, tier: string | null | undefined) {
  if (kind === 'crisis') return 'bg-danger/15 text-danger'
  if (tier === 'high') return 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100'
  if (tier === 'moderate') return 'bg-primary/10 text-primary-dark dark:text-accent'
  if (tier === 'low') return 'bg-primary-light text-primary-dark'
  return ''
}

export function Chat({
  settings,
  sessionId,
  onSettings,
  onOpenHelp,
  onQuickExit,
}: {
  settings: AppSettings
  sessionId: string
  onSettings: (p: Partial<AppSettings>) => void
  onOpenHelp: () => void
  onQuickExit: () => void
}) {
  const lang = settings.uiLang
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [helpCards, setHelpCards] = useState<ContactEntry[]>([])
  const [agencyNote, setAgencyNote] = useState('')
  const [stale, setStale] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMessages([
      {
        id: 'intro',
        role: 'bot',
        text: INTRO[lang],
        language: lang,
      },
    ])
  }, [lang])

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    fetchContacts()
      .then((c) => {
        setHelpCards(c.entries)
        setAgencyNote(c.agency_note)
        setStale(c.stale)
      })
      .catch(() => {})
    ;(async () => {
      const key = await window.safeIsb?.getAnthropicKey()
      await postSettings({
        provider: 'anthropic',
        anthropic_key: key,
        anthropic_model: settings.anthropicModel,
      }).catch(() => {})
    })()
  }, [settings.anthropicModel])

  async function sendText(text: string) {
    const trimmed = text.trim()
    if (!trimmed || busy) return
    const key = await window.safeIsb?.getAnthropicKey()
    await postSettings({
      provider: 'anthropic',
      anthropic_key: key,
      anthropic_model: settings.anthropicModel,
    }).catch(() => {})
    setInput('')
    const userMsg: Message = {
      id: uid(),
      role: 'user',
      text: trimmed,
      language: settings.chatLang === 'auto' ? undefined : settings.chatLang,
    }
    const botId = uid()
    setMessages((m) => [
      ...m,
      userMsg,
      { id: botId, role: 'bot', text: '', streaming: true },
    ])
    setBusy(true)
    await streamChat(sessionId, trimmed, settings.chatLang, {
      onStatus: () => {
        setMessages((m) =>
          m.map((msg) =>
            msg.id === botId && !msg.text ? { ...msg, text: '…' } : msg,
          ),
        )
      },
      onMeta: (meta) => {
        setMessages((m) =>
          m.map((msg) =>
            msg.id === botId
              ? {
                  ...msg,
                  text: msg.text === '…' ? '' : msg.text,
                  kind: meta.kind,
                  tier: meta.tier,
                  language: meta.language,
                  cards: meta.cards,
                  notice: meta.notice,
                }
              : msg,
          ),
        )
      },
      onDelta: (delta) => {
        setMessages((m) =>
          m.map((msg) =>
            msg.id === botId
              ? { ...msg, text: (msg.text === '…' ? '' : msg.text) + delta }
              : msg,
          ),
        )
      },
      onDone: () => {
        setMessages((m) => m.map((msg) => (msg.id === botId ? { ...msg, streaming: false } : msg)))
        setBusy(false)
      },
      onError: (err) => {
        setMessages((m) =>
          m.map((msg) =>
            msg.id === botId
              ? {
                  ...msg,
                  streaming: false,
                  text: `Could not reach the assistant (${err.message}). Is the backend running?`,
                }
              : msg,
          ),
        )
        setBusy(false)
      },
    })
  }

  async function clearChat() {
    await clearSession(sessionId).catch(() => {})
    setMessages([{ id: 'intro', role: 'bot', text: INTRO[lang], language: lang }])
  }

  function saveChecklist() {
    const blob = new Blob([EVIDENCE_CHECKLIST], { type: 'text/plain;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'SAFE-ISB-evidence-checklist.txt'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  function messageTrusted() {
    const phone = settings.trustedPhone.replace(/\D/g, '')
    if (!phone) return
    const body = encodeURIComponent(
      'I need support with an online safety issue. Can we talk when you have a moment?',
    )
    window.safeIsb?.openExternal(`sms:${phone}?body=${body}`) ||
      window.open(`https://wa.me/${phone}?text=${body}`, '_blank')
  }

  return (
    <div
      className={`flex h-screen flex-col bg-primary-light dark:bg-[#06281c] ${lang === 'ur' ? 'font-urdu' : ''}`}
      dir={isRtl(lang) ? 'rtl' : 'ltr'}
    >
      <header className="flex items-center gap-2 border-b border-primary/20 bg-white/90 px-3 py-2 dark:bg-primary-dark/80 dark:text-on-dark">
        <button type="button" onClick={() => setSettingsOpen(true)} aria-label={t(lang, 'settings')}>
          <Menu size={20} />
        </button>
        <h1 className="flex-1 text-base font-semibold">{t(lang, 'appName')}</h1>
        <select
          className="rounded border px-2 py-1 text-sm dark:bg-primary-dark"
          value={settings.chatLang}
          onChange={(e) => onSettings({ chatLang: e.target.value as AppSettings['chatLang'] })}
          aria-label={t(lang, 'language')}
        >
          <option value="auto">{t(lang, 'auto')}</option>
          <option value="en">EN</option>
          <option value="ur">اردو</option>
          <option value="roman">Roman</option>
        </select>
        <button type="button" onClick={saveChecklist} aria-label={t(lang, 'saveChecklist')} title={t(lang, 'saveChecklist')}>
          <FileDown size={18} />
        </button>
        <button type="button" onClick={clearChat} aria-label={t(lang, 'clear')} title={t(lang, 'clear')}>
          <Trash2 size={18} />
        </button>
        <button
          type="button"
          onClick={onQuickExit}
          className="inline-flex items-center gap-1 rounded-full bg-danger px-2.5 py-1 text-xs font-semibold text-white"
          aria-label={t(lang, 'quickExit')}
        >
          <DoorOpen size={14} aria-hidden />
          {t(lang, 'quickExit')}
        </button>
      </header>

      <div className="flex items-center justify-end gap-2 bg-danger/95 px-3 py-2 text-white">
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm font-semibold text-danger"
          onClick={() => {
            setHelpOpen(true)
            onOpenHelp()
          }}
        >
          <LifeBuoy size={16} /> {t(lang, 'getHelpNow')}
        </button>
      </div>

      {stale && (
        <div className="bg-amber-100 px-3 py-1 text-xs text-amber-950 dark:bg-amber-900 dark:text-amber-50">
          {t(lang, 'staleWarning')}
        </div>
      )}

      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {messages.map((m) => {
          const rtl = isRtl(m.language || lang)
          const label = m.role === 'bot' ? riskLabel(m.kind, m.tier, lang) : null
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                dir={rtl ? 'rtl' : 'ltr'}
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-accent/40 text-primary-dark dark:bg-accent/30 dark:text-on-dark'
                    : 'border-l-4 border-primary bg-white text-[#123] dark:bg-[#0d3a28] dark:text-on-dark'
                } ${m.language === 'ur' ? 'font-urdu' : ''}`}
              >
                {label && (
                  <p className={`mb-2 inline-block rounded-md px-2 py-0.5 text-xs font-medium ${riskClass(m.kind, m.tier)}`}>
                    {t(lang, 'riskLevel')}: {label}
                  </p>
                )}
                {m.text}
                {m.streaming && <span className="ml-1 inline-block animate-pulse">▍</span>}
                {m.notice && <p className="mt-2 text-xs opacity-80">{m.notice}</p>}
                {m.cards && m.cards.length > 0 && (
                  <ContactCards cards={m.cards} lang={lang} />
                )}
                {m.id === 'intro' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {CHIPS[lang].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        className="rounded-full border border-primary/40 bg-primary-light px-3 py-1 text-xs text-primary-dark"
                        onClick={() => sendText(chip)}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {settings.trustedPhone && (
        <div className="px-3 pb-1">
          <button
            type="button"
            className="text-xs text-primary underline dark:text-accent"
            onClick={messageTrusted}
          >
            {t(lang, 'trustedContact')}
          </button>
        </div>
      )}

      <form
        className="flex gap-2 border-t border-primary/20 bg-white p-3 dark:bg-primary-dark/90"
        onSubmit={(e) => {
          e.preventDefault()
          sendText(input)
        }}
      >
        <textarea
          className="max-h-32 min-h-[44px] flex-1 resize-y rounded-xl border border-primary/30 p-2 text-sm dark:bg-[#0B3D2A] dark:text-on-dark"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t(lang, 'placeholder')}
          rows={2}
          dir={isRtl(lang) ? 'rtl' : 'ltr'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              sendText(input)
            }
          }}
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="self-end rounded-xl bg-primary px-3 py-2 text-on-dark disabled:opacity-50"
          aria-label={t(lang, 'send')}
        >
          <Send size={18} />
        </button>
      </form>

      {helpOpen && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 dark:bg-[#0B3D2A] dark:text-on-dark">
            <div className="mb-2 flex justify-between">
              <h2 className="font-semibold">{t(lang, 'contacts')}</h2>
              <button type="button" onClick={() => setHelpOpen(false)}>
                ×
              </button>
            </div>
            <ContactCards cards={helpCards} lang={lang} agencyNote={agencyNote} />
          </div>
        </div>
      )}

      <SettingsDrawer
        open={settingsOpen}
        lang={lang}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onChange={onSettings}
        onDeleteAll={async () => {
          await window.safeIsb?.deleteAllData()
          localStorage.clear()
          onSettings({
            historyOn: false,
            wizardComplete: false,
            trustedPhone: '',
          })
          setSettingsOpen(false)
        }}
        onImportContacts={async () => {
          await window.safeIsb?.importContacts()
          const c = await fetchContacts().catch(() => null)
          if (c) {
            setHelpCards(c.entries)
            setAgencyNote(c.agency_note)
            setStale(c.stale)
          }
        }}
      />
    </div>
  )
}
