import type { UiLang } from '../i18n'
import { t } from '../i18n'

export function NotesScreen({ lang }: { lang: UiLang }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f7f5] p-6 text-[#222]">
      <h1 className="text-xl font-medium">{t(lang, 'notesTitle')}</h1>
      <textarea
        className="mt-4 min-h-[60vh] w-full resize-none rounded border border-[#ddd] bg-white p-3 text-base outline-none"
        placeholder="…"
        aria-label={t(lang, 'notesTitle')}
      />
      <p className="mt-3 text-sm text-[#666]">{t(lang, 'notesBody')}</p>
    </div>
  )
}
