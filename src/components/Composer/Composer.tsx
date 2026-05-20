import { useState, type KeyboardEvent } from 'react'
import './Composer.css'

interface Props {
  onSend: (text: string) => void
  disabled?: boolean
}

export function Composer({ onSend, disabled }: Props) {
  const [text, setText] = useState('')

  function submit() {
    const trimmed = text.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setText('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className="composer">
      <button className="composer__attach" title="Attach">+</button>
      <textarea
        className="composer__input"
        placeholder="Scrivi un messaggio..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        rows={1}
        disabled={disabled}
      />
      <div className="composer__actions">
        <button className="composer__action-btn" title="Code mode">&lt;/&gt;</button>
        <button className="composer__action-btn" title="Media">▶</button>
        <button
          className="composer__send"
          onClick={submit}
          disabled={disabled || !text.trim()}
          title="Send"
        >
          ➤
        </button>
      </div>
    </div>
  )
}
