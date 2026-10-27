import type { BackendInfo, ChatLang, ContactEntry } from './types'

const DEV_FALLBACK: BackendInfo = {
  baseUrl: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8765',
  token: import.meta.env.VITE_API_TOKEN || 'devtoken123',
}

let cached: BackendInfo | null = null

export async function backendInfo(): Promise<BackendInfo> {
  if (cached) return cached
  if (window.safeIsb?.getBackendInfo) {
    cached = await window.safeIsb.getBackendInfo()
  } else {
    cached = DEV_FALLBACK
  }
  return cached
}

export function clearBackendCache() {
  cached = null
}

async function headers(): Promise<HeadersInit> {
  const { token } = await backendInfo()
  return { 'x-safe-token': token, 'content-type': 'application/json' }
}

export async function health(): Promise<{ ok: boolean; contacts_stale: boolean }> {
  const { baseUrl } = await backendInfo()
  const r = await fetch(`${baseUrl}/health`, { headers: await headers() })
  if (!r.ok) throw new Error(`health ${r.status}`)
  return r.json()
}

export async function fetchContacts(): Promise<{
  entries: ContactEntry[]
  agency_note: string
  stale: boolean
}> {
  const { baseUrl } = await backendInfo()
  const r = await fetch(`${baseUrl}/contacts`, { headers: await headers() })
  if (!r.ok) throw new Error(`contacts ${r.status}`)
  return r.json()
}

export async function postSettings(body: {
  provider: string
  model?: string
  anthropic_key?: string | null
  anthropic_model?: string | null
}) {
  const { baseUrl } = await backendInfo()
  const r = await fetch(`${baseUrl}/settings`, {
    method: 'POST',
    headers: await headers(),
    body: JSON.stringify(body),
  })
  if (!r.ok) throw new Error(`settings ${r.status}`)
  return r.json()
}

export async function clearSession(sid: string) {
  const { baseUrl } = await backendInfo()
  await fetch(`${baseUrl}/session/${encodeURIComponent(sid)}`, {
    method: 'DELETE',
    headers: await headers(),
  })
}

export type StreamHandlers = {
  onStatus?: (phase: string) => void
  onMeta: (meta: {
    kind: string
    tier: string | null
    language: string
    cards: ContactEntry[]
    notice: string | null
  }) => void
  onDelta: (delta: string) => void
  onDone: () => void
  onError: (err: Error) => void
}

export async function streamChat(
  sessionId: string,
  text: string,
  language: ChatLang,
  handlers: StreamHandlers,
  signal?: AbortSignal,
) {
  const { baseUrl } = await backendInfo()
  let res: Response
  try {
    res = await fetch(`${baseUrl}/chat`, {
      method: 'POST',
      headers: await headers(),
      body: JSON.stringify({ session_id: sessionId, text, language }),
      signal,
    })
  } catch (e) {
    handlers.onError(e instanceof Error ? e : new Error(String(e)))
    return
  }
  if (!res.ok || !res.body) {
    handlers.onError(new Error(`chat ${res.status}`))
    return
  }
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buf += decoder.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop() || ''
    for (const line of lines) {
      if (!line.trim()) continue
      try {
        const msg = JSON.parse(line)
        if (msg.type === 'status') handlers.onStatus?.(msg.phase || 'thinking')
        else if (msg.type === 'meta') handlers.onMeta(msg)
        else if (msg.type === 'text') handlers.onDelta(msg.delta || '')
        else if (msg.type === 'done') handlers.onDone()
      } catch {
        /* ignore partial */
      }
    }
  }
  handlers.onDone()
}
