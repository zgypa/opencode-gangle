import type { Session } from '../../types'
import './Sidebar.css'

interface Props {
  sessions: Session[]
  activeId: string | null
  onSelect: (id: string) => void
  onNew: () => void
  userInitials: string
}

const ICON: Record<Session['icon'], string> = {
  code:     '</> ',
  idea:     '💡',
  data:     '📊',
  ml:       '🔗',
  note:     '📄',
  roadmap:  '🗺',
  chat:     '💬',
}

export function Sidebar({ sessions, activeId, onSelect, onNew, userInitials }: Props) {
  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <div className="sidebar__avatar">{userInitials}</div>
        <span className="sidebar__online">● Online</span>
      </div>

      <div className="sidebar__section-title">Chat</div>

      <ul className="sidebar__list">
        {sessions.map((s) => (
          <li
            key={s.id}
            className={`sidebar__item${s.id === activeId ? ' sidebar__item--active' : ''}`}
            onClick={() => onSelect(s.id)}
          >
            <span className="sidebar__item-icon">{ICON[s.icon]}</span>
            <div className="sidebar__item-text">
              <span className="sidebar__item-title">{s.title}</span>
              <span className="sidebar__item-preview">{s.lastMessage}</span>
            </div>
            <span className="sidebar__item-time">{s.lastTime}</span>
          </li>
        ))}
      </ul>

      <button className="sidebar__new-btn" onClick={onNew}>+ New chat</button>

      <div className="sidebar__footer">
        <span className="sidebar__settings-icon">⚙</span>
        <span>Impostazioni</span>
      </div>
    </aside>
  )
}
