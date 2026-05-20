import { useState, useCallback } from 'react'
import { Sidebar } from './components/Sidebar/Sidebar'
import { Chat } from './components/Chat/Chat'
import { Composer } from './components/Composer/Composer'
import { Avatar } from './components/Avatar/Avatar'
import { inferStateFromUserMessage, inferStateFromAssistantMessage } from './lib/emotion'
import * as oc from './lib/opencode'
import type { Message, Session, AvatarState } from './types'
import './App.css'

const DEMO_SESSIONS: Session[] = [
  { id: 'demo-1', title: 'Introduzione a Python', lastMessage: 'Ciao! ...', lastTime: '10:45', icon: 'code' },
  { id: 'demo-2', title: 'Funzione di ordinamento', lastMessage: 'Ecco il codice...', lastTime: '09:30', icon: 'code' },
  { id: 'demo-3', title: 'Idee per progetto', lastMessage: 'Potremmo...', lastTime: 'Ieri', icon: 'idea' },
  { id: 'demo-4', title: 'Analisi dei dati', lastMessage: 'Questi sono i...', lastTime: 'Ieri', icon: 'data' },
  { id: 'demo-5', title: 'Concetti di machine learning', lastMessage: 'Spiegazione...', lastTime: 'Lun', icon: 'ml' },
  { id: 'demo-6', title: 'Note di studio', lastMessage: 'Ecco le note...', lastTime: 'Lun', icon: 'note' },
  { id: 'demo-7', title: 'Pianificazione roadmap', lastMessage: 'Ecco la...', lastTime: 'Dom', icon: 'roadmap' },
]

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  content: 'Ciao! Sono la tua AI. Come posso aiutarti oggi?',
  timestamp: new Date(),
  avatarState: 'idle',
}

export default function App() {
  const [sessions, setSessions] = useState<Session[]>(DEMO_SESSIONS)
  const [activeId, setActiveId] = useState<string | null>('demo-1')
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [avatarState, setAvatarState] = useState<AvatarState>('idle')
  const [isThinking, setIsThinking] = useState(false)
  const [ocSessionId, setOcSessionId] = useState<string | null>(null)
  const [backendAvailable, setBackendAvailable] = useState<boolean | null>(null)

  const addMessage = useCallback((msg: Message) => {
    setMessages((prev) => [...prev, msg])
  }, [])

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
        // First message — try to create an OpenCode session
        try {
          const session = await oc.createSession()
          sid = session.id
          setOcSessionId(sid)
          setBackendAvailable(true)

          const newSession: Session = {
            id: sid,
            title: text.slice(0, 40),
            lastMessage: text.slice(0, 30) + '...',
            lastTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            icon: 'chat',
          }
          setSessions((prev) => [newSession, ...prev])
          setActiveId(sid)
        } catch {
          setBackendAvailable(false)
        }
      }

      if (sid && backendAvailable !== false) {
        await oc.sendMessage(sid, text)

        const msgs = await oc.getMessages(sid)
        const last = msgs.filter((m) => m.role === 'assistant').at(-1)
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
        // Fallback: offline demo reply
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
        onSelect={(id) => setActiveId(id)}
        onNew={handleNewSession}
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
                  : '● Pronto'}
            </span>
          </div>
        </div>

        <Chat messages={messages} isThinking={isThinking} />
        <Composer onSend={handleSend} disabled={isThinking} />
      </div>
    </div>
  )
}
