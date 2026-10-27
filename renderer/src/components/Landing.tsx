import { motion } from 'framer-motion'
import { Shield } from 'lucide-react'
import type { UiLang } from '../i18n'
import { t, isRtl } from '../i18n'

export function Landing({
  lang,
  engineReady,
  onOpen,
  onSetup,
}: {
  lang: UiLang
  engineReady: boolean
  onOpen: () => void
  onSetup: () => void
}) {
  const rtl = isRtl(lang)
  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-on-dark ${lang === 'ur' ? 'font-urdu' : ''}`}
      style={{ background: 'linear-gradient(160deg, #0B3D2A 0%, #1B7F4B 55%, #0F5C36 100%)' }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden>
        <div className="absolute -left-20 top-20 h-64 w-64 rounded-full bg-accent/40 blur-3xl" />
        <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-primary-light/20 blur-3xl" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex max-w-lg flex-col items-center text-center"
      >
        <Shield className="mb-4 h-16 w-16 text-accent" aria-hidden />
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">{t(lang, 'appName')}</h1>
        <p className="mt-3 text-lg text-on-dark/90">{t(lang, 'tagline')}</p>
        <button
          type="button"
          onClick={onOpen}
          className="mt-10 rounded-full bg-on-dark px-10 py-4 text-lg font-semibold text-primary-dark shadow-lg transition hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-accent"
        >
          {t(lang, 'openDashboard')}
        </button>
        <button
          type="button"
          onClick={onSetup}
          className={`mt-6 rounded-full px-3 py-1 text-sm ${engineReady ? 'bg-accent/30 text-on-dark' : 'bg-danger/80 text-white'}`}
        >
          {engineReady ? t(lang, 'engineReady') : t(lang, 'engineNotReady')}
        </button>
      </motion.div>
      <footer className="absolute bottom-4 z-10 max-w-md px-4 text-center text-xs text-on-dark/80">
        {t(lang, 'disclaimer')}
      </footer>
    </div>
  )
}
