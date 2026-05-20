export type AvatarState =
  | 'idle'        // green - default/writing
  | 'curious'     // yellow - needs clarification
  | 'audio'       // purple - working on audio
  | 'browsing'    // white/black - searching the web
  | 'creative'    // multicolor - creating video/image
  | 'coding'      // brown - coding
  | 'sad'         // blue - insulted
  | 'celebrating' // orange - finished something big
  | 'angry'       // red - very insulted

export interface Message {
  id: string
  role: 'assistant' | 'user'
  content: string
  timestamp: Date
  avatarState?: AvatarState
}

export interface Session {
  id: string
  title: string
  lastMessage: string
  lastTime: string
  icon: 'code' | 'idea' | 'data' | 'ml' | 'note' | 'roadmap' | 'chat'
}
