# Planzio

**Your AI study planner that actually knows your material.**

Planzio is a single AI-powered planning workspace that merges a personalized multi-year study planner with a document-grounded AI tutor chatbot. Instead of juggling a calendar app, a notes app, and a generic chat assistant, Planzio turns your goals into a day-by-day plan, then teaches you through it using *your own* syllabus, notes, slides, and documents.

Built with Next.js, React, MongoDB, and a pluggable LLM layer (Google Gemini, local Ollama, or any OpenAI-compatible API).

---

## The Idea

Most study tools stop at scheduling. Most AI chats stop at generic answers. Planzio connects them:

1. **Plan** - answer a short onboarding questionnaire (or a goal form) and get a complete, structured, multi-year study plan.
2. **Learn** - chat with an AI tutor that retrieves answers from the documents you upload, with source citations.
3. **Practice** - generate quizzes, flashcards, summaries, and research digests from the same material.
4. **Track** - work through daily tasks on a calendar and heatmap, and watch your progress compound.
5. **Never get stuck** - if the LLM or database is unreachable, Planzio falls back gracefully instead of failing.

---

## Core Features

### AI Study Planner
- Personalized plans generated from a 10-question onboarding flow or a goal form
- Multi-year roadmaps (1 / 2 / 3 / 5 / 10 years) built on a 104-week curriculum engine
- 7 daily tracks: Review & Rest, Python Foundations, AI & Machine Learning, Coding Practice, AI Practice, Project Build, Weekly Review
- Per-day generated tasks with a LEARN / DO / BUILD / REVIEW rhythm
- Interactive calendar, progress dashboard, and contribution-style heatmap
- Per-day notes, persisted server-side
- Built-in fallback roadmap so planning still works offline

### AI Tutor Chatbot (RAG)
- Chat and Study modes with a document-grounded assistant
- Retrieval-Augmented Generation over your uploaded documents using TF-IDF ranking
- Source citations with relevance scores and text previews
- Multi-agent endpoints: tutor, quiz, flashcard, summary, research, and general
- Quiz generation and a citation side panel
- Chat history with multiple saved sessions
- Optional web search fallback (DuckDuckGo) when your documents don't have the answer
- 3D animated sphere interface, chat sidebar, and document panel

### Document Ingestion
- Upload PDF, TXT, and PPTX files (up to 10 MB)
- Automatic text extraction, chunking (~1200 chars with overlap), and indexing
- Focus / unfocus documents to steer retrieval
- Delete and reindex at any time
- Zip import and document index storage

### Intelligence Layer
- Provider-agnostic AI: Google Gemini, local Ollama, or any OpenAI-compatible endpoint
- Per-request AI configuration (provider, model, base URL, key)
- Automatic provider fallbacks and offline-safe behavior
- JWT-based accounts (login/signup via an external auth service)
- Security headers, CORS control, and rate limiting

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Framework | Next.js 14 / 16 (App Router), React 18 / 19 |
| Language | TypeScript, JavaScript |
| Styling | Tailwind CSS 4, custom CSS themes (aurora, cyber, dark, forest, light, ocean, royal) |
| Animation & 3D | Framer Motion, Three.js, React Three Fiber |
| State | Zustand |
| Database | MongoDB (with local JSON fallback) |
| AI & RAG | Gemini, Ollama, OpenAI-compatible APIs, LangChain, TF-IDF retrieval |
| Auth & Security | JWT (jsonwebtoken), middleware-based headers, CORS, rate limiting |
| UI Extras | Lucide, Heroicons, Recharts, Sonner, jsPDF, React Hook Form, Zod |
| Deployment | Vercel, Docker, Google Cloud Run / GKE |

---

## Project Structure

```
planzio/
├── README.md
├── .gitignore
├── F1CHATBOT/
│   └── nextjs-f1gpt/        # RAG chatbot: TF-IDF retrieval, Ollama/Gemini,
│                           # document ingestion, chat UI, quiz & citation panels
├── planify new/
│   └── planify/            # AI planner: onboarding, multi-year plans, calendar,
│                           # heatmap, notes, multi-agent tutor endpoints
└── rag-kpn/                # RAG environment configuration
```

**How they fit together:** the planner decides *what* to study and *when*; the chatbot is the tutor that explains *how*, grounded in the same documents. Upload a syllabus once - the planner schedules it, the chatbot teaches it, and quizzes check it.

---

## Getting Started

Each app runs independently. Install and start either one:

```bash
# AI Planner
cd "planify new/planify"
npm install
npm run dev

# RAG Chatbot
cd F1CHATBOT/nextjs-f1gpt
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

Copy `.env.example` to `.env.local` in the app you're running and configure:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string for plans, notes, and documents |
| `MONGODB_DB` | Database name (default: `planify`) |
| `GEMINI_API_KEY` | Google Gemini API key |
| `OLLAMA_API_URL` | Local Ollama endpoint (default: `http://localhost:11434`) |
| `OLLAMA_MODEL` | Ollama model to use |
| `JWT_SECRET` | Secret for verifying account tokens |
| `CORS_ORIGIN` | Allowed origin for API requests |
| `NEXT_PUBLIC_API_URL` | External auth API base URL (`/users/login`, `/users/register`) |
| `CORPUS_PATH` | Custom path to the RAG corpus file |

The chatbot can also be seeded with `npm run seed`, and its TF-IDF index rebuilt with `npm run tfidf`.

---

## API Highlights

| Route | What it does |
|---|---|
| `POST /api/chat` | RAG chat: retrieves document chunks, calls the LLM, returns answers with sources |
| `POST /api/agent/tutor` | Socratic tutoring agent |
| `POST /api/agent/quiz` | Generates quizzes from your material |
| `POST /api/agent/flashcard` | Creates flashcards |
| `POST /api/agent/summary` | Summarizes documents |
| `POST /api/agent/research` | Research agent with web search |
| `GET/POST /api/documents` | List, upload, focus, and delete documents |
| `POST /api/generate-planner` | Builds a personalized study plan |
| `GET/POST /api/fetch-planner` | Loads and saves planner state |
| `GET/POST /api/notes` | Per-day notes |

---

## Design Principles

- **Grounded, not generic** - answers come from your documents first, with citations.
- **Plan meets tutor** - scheduling and learning live in one loop.
- **Resilient by default** - LLM down? Database down? The app still works.
- **Provider freedom** - local, cloud, or self-hosted models, your choice.
- **Your data stays yours** - only you can focus, edit, and delete your material.

---

## Roadmap

- [x] Production-ready web build
- [x] Multi-year AI planner with calendar and heatmap
- [x] RAG chatbot with citations and quiz generation
- [x] Multi-provider AI with fallbacks
- [ ] Unified single-app shell (planner + chatbot in one navigation)
- [ ] Real analytics and error monitoring
- [ ] Android packaging (Capacitor) and Windows desktop (Tauri)

---

## Team

Built by **sin x** - Sufiyan.

> Stop jumping between calendar apps, notes, and chat assistants. Plan it, learn it, track it - with Planzio.
