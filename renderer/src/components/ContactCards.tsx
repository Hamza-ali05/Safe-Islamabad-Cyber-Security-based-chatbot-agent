import type { ContactEntry } from '../types'
import type { UiLang } from '../i18n'
import { t } from '../i18n'
import { Copy, ExternalLink, Phone, Mail } from 'lucide-react'

async function copyText(value: string) {
  await navigator.clipboard.writeText(value)
}

export function ContactCards({
  cards,
  lang,
  agencyNote,
}: {
  cards: ContactEntry[]
  lang: UiLang
  agencyNote?: string
}) {
  if (!cards.length) return null
  return (
    <div className="mt-3 space-y-2" role="list">
      {agencyNote && (
        <p className="text-xs text-primary-dark/80 dark:text-on-dark/80">{agencyNote}</p>
      )}
      {cards.map((c) => (
        <article
          key={c.id}
          role="listitem"
          className="rounded-xl border-2 border-primary/30 bg-white p-3 shadow-sm dark:bg-primary-dark/40 dark:border-accent/40"
        >
          <h3 className="font-semibold text-primary-dark dark:text-on-dark">{c.name}</h3>
          {c.hours && <p className="text-xs opacity-70">{c.hours}</p>}
          {c.last_verified && (
            <p className="text-xs opacity-60">last verified: {c.last_verified}</p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {c.phone && (
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-lg bg-primary px-2 py-1 text-sm text-on-dark focus:outline-none focus:ring-2 focus:ring-accent"
                onClick={() => copyText(c.phone!)}
                aria-label={`${t(lang, 'copy')} ${c.phone}`}
              >
                <Phone size={14} aria-hidden /> {c.phone}
              </button>
            )}
            {c.email && (
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-lg bg-primary-light px-2 py-1 text-sm text-primary-dark"
                onClick={() => copyText(c.email!)}
              >
                <Mail size={14} aria-hidden /> {t(lang, 'copy')}
              </button>
            )}
            {c.url && (
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-lg border border-primary px-2 py-1 text-sm text-primary-dark dark:text-on-dark"
                onClick={() => window.safeIsb?.openExternal(c.url!) || window.open(c.url!, '_blank')}
              >
                <ExternalLink size={14} aria-hidden /> {t(lang, 'openPortal')}
              </button>
            )}
            {(c.phone || c.email) && (
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm underline"
                onClick={() => copyText(c.phone || c.email || '')}
              >
                <Copy size={14} aria-hidden /> {t(lang, 'copy')}
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}
