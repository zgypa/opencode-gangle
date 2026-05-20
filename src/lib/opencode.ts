const BASE = '/api'

export interface OCSession {
  id: string
  title?: string
}

export interface OCMessage {
  id: string
  role: 'user' | 'assistant'
  parts: { type: string; text?: string }[]
}

export async function listSessions(): Promise<OCSession[]> {
  const res = await fetch(`${BASE}/session`)
  if (!res.ok) throw new Error('Failed to list sessions')
  return res.json()
}

export async function createSession(): Promise<OCSession> {
  const res = await fetch(`${BASE}/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  })
  if (!res.ok) throw new Error('Failed to create session')
  return res.json()
}

export async function getMessages(sessionId: string): Promise<OCMessage[]> {
  const res = await fetch(`${BASE}/session/${sessionId}/message`)
  if (!res.ok) throw new Error('Failed to get messages')
  return res.json()
}

export async function sendMessage(sessionId: string, text: string): Promise<void> {
  const res = await fetch(`${BASE}/session/${sessionId}/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ parts: [{ type: 'text', text }] }),
  })
  if (!res.ok) throw new Error('Failed to send message')
}

export async function getConfig(): Promise<Record<string, unknown>> {
  const res = await fetch(`${BASE}/global/config`)
  if (!res.ok) throw new Error('Failed to get config')
  return res.json()
}

export interface OCEvent {
  type: string
  properties?: Record<string, unknown>
}

// Subscribes to the global SSE event stream.
// OpenCode emits all session events here: message.part, message.updated, etc.
export function subscribeToGlobalEvents(onEvent: (event: OCEvent) => void): () => void {
  const es = new EventSource(`${BASE}/global/event`)
  es.onmessage = (e) => {
    try {
      const parsed = JSON.parse(e.data)
      if (import.meta.env.DEV) console.debug('[oc event]', parsed)
      onEvent(parsed)
    } catch {
      // non-JSON ping frame, ignore
    }
  }
  return () => es.close()
}
