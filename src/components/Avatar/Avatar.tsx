import type { AvatarState } from '../../types'
import './Avatar.css'

interface Props {
  state: AvatarState
  size?: number
  square?: boolean
}

const STATE_CONFIG: Record<AvatarState, {
  bodyFill: string
  bodyFill2: string
  label: string
}> = {
  idle:        { bodyFill: '#4cff50', bodyFill2: '#28cc2c', label: 'idle' },
  curious:     { bodyFill: '#ffd600', bodyFill2: '#e6b800', label: 'curious' },
  audio:       { bodyFill: '#c84bff', bodyFill2: '#9b24d4', label: 'audio' },
  browsing:    { bodyFill: '#e0e0e0', bodyFill2: '#1a1a1a', label: 'browsing' },
  creative:    { bodyFill: '#4fc3f7', bodyFill2: '#e53935', label: 'creative' },
  coding:      { bodyFill: '#8d5524', bodyFill2: '#5d3610', label: 'coding' },
  sad:         { bodyFill: '#42a5f5', bodyFill2: '#1565c0', label: 'sad' },
  celebrating: { bodyFill: '#ffa726', bodyFill2: '#e65100', label: 'celebrating' },
  angry:       { bodyFill: '#ef5350', bodyFill2: '#b71c1c', label: 'angry' },
}

export function Avatar({ state, size = 56, square = false }: Props) {
  const cfg = STATE_CONFIG[state]

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`gangle-avatar gangle-avatar--${state}`}
      aria-label={`Gangle is ${cfg.label}`}
    >
      {/* Body */}
      {square ? (
        <rect x="5" y="5" width="90" height="90" rx="16" fill={cfg.bodyFill} stroke="#111" strokeWidth="3" />
      ) : (
        <circle cx="50" cy="50" r="45" fill={cfg.bodyFill} stroke="#111" strokeWidth="3" />
      )}

      {/* Shading gradient blob */}
      <ellipse cx="62" cy="68" rx="24" ry="18" fill={cfg.bodyFill2} opacity="0.45" />

      {/* State-specific accessories */}
      {state === 'audio' && <AudioAccessory />}
      {state === 'browsing' && <BrowsingAccessory />}
      {state === 'creative' && <CreativeAccessory bodyFill={cfg.bodyFill} />}
      {state === 'coding' && <CodingAccessory />}
      {state === 'celebrating' && <CelebratingAccessory />}

      {/* Eyes */}
      <Eyes state={state} />

      {/* Mouth */}
      <Mouth state={state} />

      {/* Tongue (idle, audio, browsing, creative) */}
      {['idle', 'audio', 'browsing', 'creative'].includes(state) && <Tongue />}

      {/* Tears (sad) */}
      {state === 'sad' && <Tears />}

      {/* Angry brows */}
      {state === 'angry' && <AngryBrows />}

      {/* Curious markers */}
      {state === 'curious' && <CuriousMarker />}
    </svg>
  )
}

function Eyes({ state }: { state: AvatarState }) {
  if (state === 'browsing') {
    return (
      <>
        <circle cx="36" cy="44" r="13" fill="#b3d9f7" stroke="#111" strokeWidth="2" />
        <circle cx="64" cy="44" r="13" fill="#b3d9f7" stroke="#111" strokeWidth="2" />
        <circle cx="36" cy="44" r="6" fill="#111" />
        <circle cx="64" cy="44" r="6" fill="#111" />
      </>
    )
  }
  if (state === 'angry') {
    return (
      <>
        <circle cx="36" cy="48" r="5" fill="#111" />
        <circle cx="64" cy="48" r="5" fill="#111" />
      </>
    )
  }
  return (
    <>
      <circle cx="36" cy="42" r="5.5" fill="#111" />
      <circle cx="64" cy="42" r="5.5" fill="#111" />
    </>
  )
}

function Mouth({ state }: { state: AvatarState }) {
  if (state === 'sad' || state === 'angry') {
    return <path d="M35 68 Q50 60 65 68" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
  }
  if (state === 'curious') {
    return <ellipse cx="50" cy="65" rx="10" ry="13" fill="#f5cba7" stroke="#111" strokeWidth="2" />
  }
  if (state === 'celebrating') {
    return <path d="M32 62 Q50 76 68 62" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
  }
  return <path d="M32 62 Q50 74 68 62" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
}

function Tongue() {
  return (
    <g>
      <rect x="44" y="65" width="14" height="12" rx="5" fill="#ff9800" stroke="#111" strokeWidth="1.5" />
      <line x1="51" y1="65" x2="51" y2="77" stroke="#111" strokeWidth="1.5" />
    </g>
  )
}

function Tears() {
  return (
    <>
      <ellipse cx="32" cy="54" rx="3" ry="4.5" fill="#4fc3f7" />
      <ellipse cx="68" cy="54" rx="3" ry="4.5" fill="#4fc3f7" />
    </>
  )
}

function AngryBrows() {
  return (
    <>
      <rect x="22" y="30" width="22" height="7" rx="3" fill="#e53935" transform="rotate(20 22 30)" />
      <rect x="56" y="30" width="22" height="7" rx="3" fill="#e53935" transform="rotate(-20 78 30)" />
      {/* Steam lines */}
      <path d="M68 18 Q72 13 68 8" stroke="#ff5722" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M75 22 Q80 16 76 11" stroke="#ff5722" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  )
}

function AudioAccessory() {
  return (
    <>
      {/* Headband */}
      <path d="M18 50 Q18 10 50 10 Q82 10 82 50" stroke="#ff9800" strokeWidth="10" fill="none" strokeLinecap="round" />
      {/* Ear cups */}
      <ellipse cx="18" cy="52" rx="10" ry="13" fill="#ff9800" stroke="#111" strokeWidth="2" />
      <ellipse cx="82" cy="52" rx="10" ry="13" fill="#ff9800" stroke="#111" strokeWidth="2" />
    </>
  )
}

function BrowsingAccessory() {
  return (
    <>
      {/* Tiny laptop on head */}
      <rect x="36" y="4" width="22" height="14" rx="2" fill="#333" />
      <rect x="38" y="6" width="18" height="10" rx="1" fill="#555" />
      {/* Antenna dot */}
      <circle cx="68" cy="8" r="4" fill="#ffd600" />
      <line x1="58" y1="4" x2="68" y2="8" stroke="#888" strokeWidth="1.5" />
    </>
  )
}

function CreativeAccessory({ bodyFill }: { bodyFill: string }) {
  return (
    <>
      {/* Beret */}
      <ellipse cx="50" cy="14" rx="28" ry="10" fill="#7c4dff" stroke="#111" strokeWidth="2" />
      <circle cx="62" cy="8" r="5" fill="#7c4dff" stroke="#111" strokeWidth="1.5" />
      {/* Multicolor patches */}
      <ellipse cx="28" cy="58" rx="10" ry="12" fill="#e53935" opacity="0.85" />
      <ellipse cx="72" cy="62" rx="9" ry="10" fill="#fdd835" opacity="0.85" />
      <ellipse cx="50" cy="72" rx="10" ry="9" fill={bodyFill} opacity="0.6" />
    </>
  )
}

function CodingAccessory() {
  return (
    <>
      {/* Spinning disc overlay representing "loading" */}
      <circle cx="66" cy="38" r="22" fill="white" stroke="#111" strokeWidth="2.5" opacity="0.92" />
      <text x="66" y="34" textAnchor="middle" fontSize="7" fill="#333" fontFamily="monospace">Coding</text>
      <text x="66" y="44" textAnchor="middle" fontSize="7" fill="#333" fontFamily="monospace">loading</text>
      <line x1="56" y1="24" x2="76" y2="24" stroke="#333" strokeWidth="2" />
    </>
  )
}

function CelebratingAccessory() {
  return (
    <>
      {/* Straw hat */}
      <ellipse cx="50" cy="12" rx="36" ry="8" fill="#ffe082" stroke="#e53935" strokeWidth="3" />
      <rect x="30" y="5" width="40" height="12" rx="6" fill="#ffd54f" stroke="#e53935" strokeWidth="2" />
      {/* Sunglasses */}
      <rect x="20" y="44" width="26" height="14" rx="7" fill="#111" />
      <rect x="54" y="44" width="26" height="14" rx="7" fill="#111" />
      <line x1="46" y1="51" x2="54" y2="51" stroke="#111" strokeWidth="3" />
      <rect x="21" y="45" width="8" height="5" rx="2" fill="#fff" opacity="0.3" />
    </>
  )
}

function CuriousMarker() {
  return (
    <>
      {/* Question mark above head */}
      <text x="28" y="22" fontSize="22" fill="#42a5f5" fontWeight="bold" fontFamily="sans-serif">?</text>
    </>
  )
}
