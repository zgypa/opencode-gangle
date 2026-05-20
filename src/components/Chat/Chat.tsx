import { useEffect, useRef } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Avatar } from '../Avatar/Avatar'
import type { Message } from '../../types'
import './Chat.css'

interface Props {
  messages: Message[]
  isThinking: boolean
}

const CODE_BLOCK_RE = /```(\w*)\n([\s\S]*?)```/g

function renderContent(text: string) {
  const parts: React.ReactNode[] = []
  let last = 0
  let match: RegExpExecArray | null
  CODE_BLOCK_RE.lastIndex = 0

  while ((match = CODE_BLOCK_RE.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(<span key={last}>{text.slice(last, match.index)}</span>)
    }
    parts.push(
      <SyntaxHighlighter
        key={match.index}
        language={match[1] || 'text'}
        style={vscDarkPlus}
        customStyle={{ borderRadius: '8px', fontSize: '13px', margin: '8px 0' }}
      >
        {match[2].trimEnd()}
      </SyntaxHighlighter>
    )
    last = match.index + match[0].length
  }

  if (last < text.length) parts.push(<span key={last}>{text.slice(last)}</span>)
  return parts
}

export function Chat({ messages, isThinking }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isThinking])

  return (
    <div className="chat">
      {messages.map((msg) => (
        <div key={msg.id} className={`chat__row chat__row--${msg.role}`}>
          {msg.role === 'assistant' && (
            <Avatar state={msg.avatarState ?? 'idle'} size={44} />
          )}
          <div className={`chat__bubble chat__bubble--${msg.role}`}>
            {renderContent(msg.content)}
            <span className="chat__time">
              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              {msg.role === 'user' && <span className="chat__tick"> ✓✓</span>}
            </span>
          </div>
        </div>
      ))}

      {isThinking && (
        <div className="chat__row chat__row--assistant">
          <Avatar state="idle" size={44} />
          <div className="chat__bubble chat__bubble--assistant chat__bubble--thinking">
            <span className="chat__dot" /><span className="chat__dot" /><span className="chat__dot" />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
