# TRIE-WORD

A retro-arcade Wordle clone built to showcase a **generic `Trie<T>` data structure** implemented in both C++ and TypeScript.

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![C++17](https://img.shields.io/badge/C++-17-blue)
![React](https://img.shields.io/badge/React-19-blue)
![Vite](https://img.shields.io/badge/Vite-6-purple)

---

## Project overview

| Layer | Tech | Purpose |
|---|---|---|
| **Core algorithm** | `Trie<T>` (C++ & TypeScript) | Dictionary lookup and prefix search |
| **C++ backend** | cpp-httplib, C++17 | REST API server for server-side validation |
| **Frontend** | React 19, TanStack Router, Vite, shadcn/ui | Playable game UI with Cloudflare Workers deployment |

The same feedback algorithm (`evaluateGuess`) and Trie logic are implemented in **both** languages — the C++ version powers the REST backend, and the TypeScript port runs entirely in the browser so the frontend can be deployed as a static/edge app with no server dependency.

---

## Repository layout

```
trieword/
├── README.md
├── .gitignore
│
├── cpp-backend/          # C++17 REST server
│   ├── Trie.h            # Generic Trie<T> template
│   ├── WordManager.{h,cpp}   # Dictionary loading, answer selection, validation
│   ├── GameLogic.{h,cpp}     # Green/yellow/gray feedback algorithm
│   ├── Server.cpp        # REST API: GET /start, POST /guess
│   ├── Makefile
│   ├── answers.txt       # Curated answer word list
│   ├── valid_guesses.txt # Full valid-guess dictionary
│   └── README.md         # C++ backend-specific docs
│
└── frontend/             # React + TanStack Router SPA
    ├── src/
    │   ├── game/
    │   │   ├── trie.ts       # TypeScript port of Trie<T>
    │   │   ├── logic.ts      # TypeScript port of GameLogic
    │   │   ├── manager.ts    # WordManager — picks answers, validates guesses
    │   │   └── words.ts      # Bundled word lists (generated)
    │   ├── components/
    │   │   ├── game/         # Board, Tile, Keyboard
    │   │   └── ui/           # shadcn/ui component library
    │   ├── routes/           # TanStack Router file-based routes
    │   ├── hooks/
    │   └── lib/
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    └── wrangler.jsonc    # Cloudflare Workers deployment config
```

---

## Getting started

### Frontend (browser game)

```bash
cd frontend
npm install        # or: bun install
npm run dev        # starts Vite dev server at http://localhost:5173
npm run build      # production build → dist/
```

**Deploy to Cloudflare Workers:**
```bash
npx wrangler deploy
```

### C++ backend (optional REST server)

Requires C++17 and [cpp-httplib](https://github.com/yhirose/cpp-httplib) (single header).

```bash
cd cpp-backend
# Download httplib.h and place it alongside the sources, then:
make
./trieword-server answers.txt valid_guesses.txt
```

**API endpoints:**

| Method | Path | Description |
|---|---|---|
| `GET` | `/start` | Start a new game → `{ gameId, length }` |
| `POST` | `/guess` | Submit a guess → `{ valid, won, feedback[] }` |

---

## Key design decisions

- **`Trie<T>` is generic** — templated on element type in C++, generic class in TypeScript. Both support `insert`, `search`, and `startsWith`.
- **Algorithm parity** — `evaluateGuess` uses an identical two-pass approach in both languages: pass 1 marks exact matches, pass 2 handles misplaced letters while correctly accounting for duplicate letters.
- **Frontend-first** — the TypeScript game logic is fully self-contained so the app works without the C++ server running. The backend exists as a separate, deployable service.

---

## License

MIT
