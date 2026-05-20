import type { AvatarState } from '../types'

// Keywords that suggest insults/rudeness (multilingual, common cases)
const RUDE_KEYWORDS = [
  'stupid', 'idiot', 'dumb', 'useless', 'hate', 'terrible', 'awful',
  'stupido', 'idiota', 'inutile', 'odio', 'schifo', 'imbecille', 'cretino',
]

const VERY_RUDE_KEYWORDS = [
  'fuck', 'shit', 'asshole', 'bastard', 'vaffanculo', 'cazzo', 'stronzo',
]

// Tool call names that map to avatar states
const TOOL_STATE_MAP: Record<string, AvatarState> = {
  bash: 'coding',
  edit: 'coding',
  write: 'coding',
  read: 'browsing',
  websearch: 'browsing',
  webfetch: 'browsing',
  notebookedit: 'coding',
}

export function inferStateFromUserMessage(text: string): AvatarState | null {
  const lower = text.toLowerCase()

  if (VERY_RUDE_KEYWORDS.some((w) => lower.includes(w))) return 'angry'
  if (RUDE_KEYWORDS.some((w) => lower.includes(w))) return 'sad'

  if (/\b(music|audio|song|sound|canzone|audio|musica|mp3|wav)\b/.test(lower)) return 'audio'
  if (/\b(image|photo|video|picture|immagine|foto|video|render|draw)\b/.test(lower)) return 'creative'
  if (/\b(code|coding|script|function|class|api|html|css|javascript|python|typescript|sito|programma)\b/.test(lower)) return 'coding'
  if (/\b(search|find|look up|browse|google|wikipedia|cerca|trovare)\b/.test(lower)) return 'browsing'

  // Vague/unclear requests tend to be short questions
  if (text.trim().endsWith('?') && text.split(' ').length < 5) return 'curious'

  return null
}

export function inferStateFromToolCall(toolName: string): AvatarState | null {
  return TOOL_STATE_MAP[toolName.toLowerCase()] ?? null
}

export function inferStateFromAssistantMessage(text: string): AvatarState {
  const lower = text.toLowerCase()
  if (/\b(done|completed|finished|ho finito|completato|ecco fatto)\b/.test(lower)) return 'celebrating'
  return 'idle'
}
