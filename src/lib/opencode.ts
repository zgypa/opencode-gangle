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
  const res = await fetch(`${BASE}/session`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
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

export function subscribeToEvents(
  sessionId: string,
  onEvent: (event: { type: string; properties?: Record<string, unknown> }) => void,
): () => void {
  const es = new EventSource(`${BASE}/session/${sessionId}/event`)
  es.onmessage = (e) => {
    try {
      onEvent(JSON.parse(e.data))
    } catch {
      // non-JSON frame, ignore
    }
  }
  return () => es.close()
}
