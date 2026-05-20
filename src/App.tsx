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

      if (sid && backendAvailable !== false) {
        await oc.sendMessage(sid, text)

        const ocMsgs = await oc.getMessages(sid)
        const last = ocMsgs.filter((m) => m.role === 'assistant').at(-1)
        const replyText = last?.parts.map((p: { type: string; text?: string }) => p.text ?? '').join('') ?? '...'
        const replyState = inferStateFromAssistantMessage(replyText)
        setAvatarState(replyState)

        addMessage({
          id: crypto.randomUUID(),
          role: 'assistant',
          content: replyText,
          timestamp: new Date(),
          avatarState: replyState,
        })
      } else {
        const replyText = `[OpenCode non disponibile su localhost:4096]\n\nHai scritto: _${text}_`
        setAvatarState('curious')
        addMessage({
          id: crypto.randomUUID(),
          role: 'assistant',
          content: replyText,
          timestamp: new Date(),
          avatarState: 'curious',
        })
      }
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
