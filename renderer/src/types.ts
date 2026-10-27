export type ChatLang = 'auto' | 'en' | 'ur' | 'roman'

export interface ContactEntry {
  id: string
  name: string
  type: string
  phone?: string | null
  email?: string | null
  url?: string | null
  hours?: string | null
  last_verified?: string | null
  verified?: boolean
  note?: string
}

export interface ChatMeta {
  type: 'meta'
  kind: string
  tier: string | null
  language: string
  cards: ContactEntry[]
  notice: string | null
}

export interface Message {
  id: string
  role: 'user' | 'bot'
  text: string
  language?: string
  cards?: ContactEntry[]
  kind?: string
  tier?: string | null
  notice?: string | null
  streaming?: boolean
}

export interface AppSettings {
  uiLang: 'en' | 'ur' | 'roman'
  chatLang: ChatLang
  provider: 'anthropic'
  model: string
  anthropicModel: string
  largeText: boolean
  darkMode: boolean
  historyOn: boolean
  discreet: boolean
  wizardComplete: boolean
  trustedPhone: string
  engineReady: boolean
}

export interface BackendInfo {
  baseUrl: string
  token: string
}

export interface SafeIsbApi {
  getBackendInfo: () => Promise<BackendInfo>
  getSettings: () => Promise<Partial<AppSettings>>
  saveSettings: (s: Partial<AppSettings>) => Promise<void>
  openExternal: (url: string) => Promise<void>
  setAnthropicKey: (key: string) => Promise<void>
  getAnthropicKey: () => Promise<string | null>
  clearAnthropicKey: () => Promise<void>
  quickExitMinimize: () => Promise<void>
  importContacts: () => Promise<{ ok: boolean; error?: string }>
  deleteAllData: () => Promise<void>
  isElectron: boolean
}

declare global {
  interface Window {
    safeIsb?: SafeIsbApi
  }
}
