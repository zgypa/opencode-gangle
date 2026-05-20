import { useState, useCallback, useEffect } from 'react'
import { Sidebar } from './components/Sidebar/Sidebar'
import { Chat } from './components/Chat/Chat'
import { Composer } from './components/Composer/Composer'
import { Avatar } from './components/Avatar/Avatar'
import { inferStateFromUserMessage, inferStateFromAssistantMessage } from './lib/emotion'
import * as oc from './lib/opencode'
import type { Message, Session, AvatarState } from './types'
import './App.css'

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  content: 'Ciao! Sono la tua AI. Come posso aiutarti oggi?',
  timestamp: new Date(),
  avatarState: 'idle',
}

function initialsFromConfig(config: Record<string, unknown>): string {
  // OpenCode config may expose git user name or similar
  const candidates = [
    config['name'],
    config['username'],
    (config['git'] as Record<string, unknown> | undefined)?.['name'],
    (config['user'] as Record<string, unknown> | undefined)?.['name'],
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) {
      const parts = c.trim().split(/\s+/)
      if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      return parts[0].slice(0, 2).toUpperCase()
    }
  }
  return '?'
}

function ocSessionToSession(s: oc.OCSession): Session {
  return {
    id: s.id,
    title: s.title ?? 'New chat',
    lastMessage: '',
    lastTime: '',
    icon: 'chat',
  }
}

function ocMessagesToMessages(ocMsgs: oc.OCMessage[]): Message[] {
  return ocMsgs
    .filter((m) => m.parts.some((p) => p.text))
    .map((m) => ({
      id: m.id,
      role: m.role,
      content: m.parts.map((p: { type: string; text?: string }) => p.text ?? '').join(''),
      timestamp: new Date(),
      avatarState: m.role === 'assistant' ? ('idle' as AvatarState) : undefined,
    }))
}

export default function App() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [avatarState, setAvatarState] = useState<AvatarState>('idle')
  const [isThinking, setIsThinking] = useState(false)
  const [ocSessionId, setOcSessionId] = useState<string | null>(null)
  const [backendAvailable, setBackendAvailable] = useState<boolean | null>(null)
  const [userInitials, setUserInitials] = useState('?')

  useEffect(() => {
    async function bootstrap() {
      try {
        const [ocSessions, config] = await Promise.all([
          oc.listSessions(),
          oc.getConfig(),
        ])
        setSessions(ocSessions.map(ocSessionToSession))
        setUserInitials(initialsFromConfig(config))
        setBackendAvailable(true)
      } catch {
        setBackendAvailable(false)
      }
    }
    bootstrap()
  }, [])

  const addMessage = useCallback((msg: Message) => {
    setMessages((prev) => [...prev, msg])
  }, [])

  async function handleSelectSession(id: string) {
    setActiveId(id)
    setOcSessionId(id)
    setMessages([])
    try {
      const ocMsgs = await oc.getMessages(id)
      const mapped = ocMessagesToMessages(ocMsgs)
      setMessages(mapped.length > 0 ? mapped : [WELCOME])
    } catch {
      setMessages([WELCOME])
    }
  }

  async function handleSend(text: string) {
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    }
    addMessage(userMsg)

    const inferred = inferStateFromUserMessage(text)
    if (inferred) setAvatarState(inferred)

    setIsThinking(true)

    try {
      let sid = ocSessionId

      if (!sid) {
        try {
          const session = await oc.createSession()
          sid = session.id
          setOcSessionId(sid)
          setBackendAvailable(true)
          const newSession = ocSessionToSession({ id: sid, title: text.slice(0, 40) })
          setSessions((prev) => [newSession, ...prev])
          setActiveId(sid)
        } catch {
          setBackendAvailable(false)
        }
      }

      if (!sid || backendAvailable === false) {
        const replyText = `[OpenCode non disponibile su localhost:4096]\n\nHai scritto: _${text}_`
        setAvatarState('curious')
        addMessage({
          id: crypto.randomUUID(),
          role: 'assistant',
          content: replyText,
          timestamp: new Date(),
          avatarState: 'curious',
        })
        return
      }

      // Stream the response via SSE. OpenCode emits message.part events with
      // text chunks, then message.updated when the assistant turn is complete.
      const streamId = crypto.randomUUID()
      let accumulated = ''

      await oc.sendMessage(sid, text)

      // Switch from thinking dots to a live streaming bubble
      setIsThinking(false)
      setMessages((prev) => [
        ...prev,
        { id: streamId, role: 'assistant', content: '', timestamp: new Date(), avatarState: 'idle' },
      ])

      await new Promise<void>((resolve) => {
        const timer = setTimeout(() => {
          // Fallback: if SSE never signals done, fetch final state after 30s
          unsubscribe()
          oc.getMessages(sid!).then((msgs) => {
            const last = msgs.filter((m) => m.role === 'assistant').at(-1)
            const finalText = last?.parts.map((p: { type: string; text?: string }) => p.text ?? '').join('') ?? accumulated
            setMessages((prev) => prev.map((m) => m.id === streamId ? { ...m, content: finalText } : m))
          }).finally(resolve)
        }, 30_000)

        const unsubscribe = oc.subscribeToGlobalEvents((event) => {
          // Text chunk arriving
          if (event.type === 'message.part') {
            const props = event.properties ?? {}
            const sessionID = props['sessionID'] as string | undefined
            const part = props['part'] as { type?: string; text?: string } | undefined
            if (sessionID === sid && part?.type === 'text' && part.text) {
              accumulated += part.text
              setMessages((prev) =>
                prev.map((m) => m.id === streamId ? { ...m, content: accumulated } : m)
              )
            }
          }

          // Assistant turn complete
          if (event.type === 'message.updated') {
            const info = (event.properties?.['info'] ?? {}) as Record<string, unknown>
            if (info['role'] === 'assistant' && info['sessionID'] === sid) {
              clearTimeout(timer)
              unsubscribe()
              // Use the final canonical text from the event if richer than accumulated
              const parts = (info['parts'] as { type?: string; text?: string }[] | undefined) ?? []
              const finalText = parts.filter(p => p.type === 'text').map(p => p.text ?? '').join('') || accumulated
              setMessages((prev) =>
                prev.map((m) => m.id === streamId ? { ...m, content: finalText } : m)
              )
              const replyState = inferStateFromAssistantMessage(finalText)
              setAvatarState(replyState)
              resolve()
            }
          }
        })
      })
    } finally {
      setIsThinking(false)
      if (!inferred) setAvatarState('idle')
    }
  }

  function handleNewSession() {
    setMessages([WELCOME])
    setAvatarState('idle')
    setOcSessionId(null)
    setActiveId(null)
  }

  return (
    <div className="app">
      <Sidebar
        sessions={sessions}
        activeId={activeId}
        onSelect={handleSelectSession}
        onNew={handleNewSession}
        userInitials={userInitials}
      />

      <div className="app__main">
        <div className="app__topbar">
          <Avatar state={avatarState} size={38} />
          <div className="app__topbar-info">
            <span className="app__topbar-name">Gangle AIC</span>
            <span className="app__topbar-status">
              {backendAvailable === false
                ? '⚠ OpenCode offline'
                : backendAvailable === true
                  ? '● Connesso'
                  : '● Connessione...'}
            </span>
          </div>
        </div>

        <Chat messages={messages} isThinking={isThinking} />
        <Composer onSend={handleSend} disabled={isThinking} />
      </div>
    </div>
  )
}
