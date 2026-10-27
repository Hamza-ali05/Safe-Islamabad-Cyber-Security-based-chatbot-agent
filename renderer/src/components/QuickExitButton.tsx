import { DoorOpen } from 'lucide-react'
import type { UiLang } from '../i18n'
import { t } from '../i18n'

export function QuickExitButton({ lang, onExit }: { lang: UiLang; onExit: () => void }) {
  return (
    <button
      type="button"
      onClick={onExit}
      className="fixed right-3 top-3 z-50 inline-flex items-center gap-1 rounded-full bg-danger px-3 py-1.5 text-sm font-semibold text-white shadow focus:outline-none focus:ring-2 focus:ring-white"
      aria-label={t(lang, 'quickExit')}
    >
      <DoorOpen size={16} aria-hidden />
      {t(lang, 'quickExit')}
    </button>
  )
}
