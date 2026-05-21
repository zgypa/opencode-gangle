# Gangle AIC

A creative AI chat interface with an emotionally expressive avatar. Gangle connects to a locally running [OpenCode](https://opencode.ai) server and wraps it in a WhatsApp-style web UI where the Gangle mascot changes color and expression in real time based on what the AI is doing.

## Concept

Gangle was designed by Edoardo Boccetti and is specialized in creative tasks — video, images, audio, and coding. Its personality is expressed visually: the avatar reacts to context, task type, and user tone without any text-based emotional signaling.

## Avatar States

| Color         | Trigger                                  |
| ------------- | ---------------------------------------- |
| Green         | Idle / writing a response                |
| Yellow        | Unclear request — asks for clarification |
| Purple        | Working on audio or music                |
| White + Black | Browsing the web                         |
| Multicolor    | Creating video or image                  |
| Brown         | Coding or building a site                |
| Blue          | Sad — user was unkind                    |
| Orange        | Celebrating a completed big task         |
| Red           | Angry — user was rude                    |

## UI Layout

WhatsApp-style, dark green theme:

- **Left sidebar** — session list, per-session icons, settings
- **Chat area** — AI messages left (dark green bubbles + avatar), user messages right (light green bubbles)
- **Inline code blocks** with syntax highlighting
- **Bottom bar** — attachment, text input, code mode toggle, send

## Architecture

```
gangle/
├── src/
│   ├── components/
│   │   ├── Avatar/        # Gangle SVG avatar with state-driven color/expression
│   │   ├── Chat/          # Message list, bubbles, code blocks
│   │   ├── Sidebar/       # Session list
│   │   └── Composer/      # Input bar
│   ├── lib/
│   │   ├── opencode.ts    # OpenCode HTTP API client (localhost:4096)
│   │   └── emotion.ts     # SSE event → avatar state mapping
│   ├── App.tsx
│   └── main.tsx
├── public/
└── index.html
```

## Prerequisites

- [OpenCode](https://opencode.ai) installed and running: `opencode serve`
- Node.js 20+

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server (requires opencode serve running on :4096)
npm run dev
```

## Tech Stack

- **React + Vite** — frontend
- **TypeScript** — type safety
- **OpenCode HTTP API** — backend (localhost:4096, OpenAPI 3.1)
- **SVG** — avatar rendered in-browser, state-driven via CSS/JS

## License

MIT — free to use, fork, and distribute.
