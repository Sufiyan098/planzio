# Software Requirements & Design Document (SRD)

## Planify AI — Smart Study Planner & AI Tutor

| Field | Value |
|---|---|
| Document title | Planify AI — Software Requirements & Design Document |
| Product name(s) | **Planify AI** (package name `planify`; marketing copy also uses **PlanZio**; older docs/scripts say **Panzio**) |
| Version | 1.0 |
| Date | 2026-12-05 |
| Team name | **sin x** |
| Status | Draft — generated from a full read of the source code |
| Repository | https://github.com/Sufiyan098/sufiyan-planner.git (branch `main`) |
| Product version | `0.1.0` (package.json; `"private": true`) |

> **Honesty note.** Everything in this document was verified by reading the actual code in this
> repository. Where a claim comes only from marketing copy or docs and is not backed by code, it is
> marked **[marketing]** or **[docs]**. Where something is unknown, missing, or a known
> limitation, it is said plainly. No features are invented.

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Why This Was Made (Motivation & Problem Statement)](#2-why-this-was-made-motivation--problem-statement)
3. [What It Solves](#3-what-it-solves)
4. [Product Overview](#4-product-overview)
5. [What Was Used (Tech Stack & Tools)](#5-what-was-used-tech-stack--tools)
6. [How It Is Made (Architecture & Implementation)](#6-how-it-is-made-architecture--implementation)
7. [Specific Requirements](#7-specific-requirements)
8. [External Interfaces](#8-external-interfaces)
9. [Data Model](#9-data-model)
10. [Security](#10-security)
11. [Deployment & Operations](#11-deployment--operations)
12. [Testing & Quality](#12-testing--quality)
13. [Known Limitations, Gaps & Risks](#13-known-limitations-gaps--risks)
14. [Appendix](#14-appendix)

---

## 1. Introduction

### 1.1 Purpose

This document is a complete Software Requirements & Design Document (SRD) for **Planify AI**, a
Next.js web application built by team **sin x**. It records *everything* about the project:

- **Why it was made** — the problem it targets and its goals.
- **What it solves** — every user-facing feature and outcome.
- **What was used** — every technology, library, tool, service, and external API.
- **How it is made** — architecture, code organization, data flow, AI/RAG pipeline, security,
  persistence, deployment, and implementation details.
- **Requirements** — functional requirements, non-functional requirements, interfaces, data model.

### 1.2 Product Summary

Planify AI is a **smart study and productivity platform**. In one web app it combines:

1. **AI-generated personalized study plans** — a 10-question onboarding or a goal form produces a
   full **104-week (multi-year) plan** across 7 daily "tracks", with per-day generated tasks
   (LEARN / DO / BUILD / REVIEW), progress tracking, a calendar, and a heatmap.
2. **AI tutoring / chat** — a chat assistant in `chat` or `study` mode, **grounded in your own
   uploaded documents** (RAG), with source citations, optional web search, chat history, quiz
   generation, and a **multi-agent** system.
3. **Document ingestion** — upload **PDF / TXT / PPTX** (≤10 MB); text is extracted, chunked, and
   indexed for retrieval; focus/unfocus documents; delete; reindex.
4. **Per-day notes** — a note attached to each calendar date, persisted server-side.
5. **Optional accounts** — login/signup against a **separate external auth service**; JWT
   verification helpers; security headers, CORS, rate limiting.
6. **AI provider flexibility** — **Google Gemini**, **local Ollama**, or any **OpenAI-compatible**
   API, with automatic fallbacks; per-request AI configuration.
7. **Fallbacks everywhere** — if the LLM is unreachable, planning still works (built-in roadmap);
   if MongoDB is unavailable, local JSON files are used.

### 1.3 Scope

**In scope:** everything in this repository — frontend pages and components, API routes, shared
libraries, persistence, AI integration, security middleware, configuration, deployment assets
(Docker, Vercel, Google Cloud), and bundled docs/data.

**Out of scope (not in this repo):** the separate authentication service (only *consumed* via
`NEXT_PUBLIC_API_URL`); the external LLM providers (Gemini/Ollama/OpenAI-compatible — only
*called*); MongoDB itself; any native Android/Windows packaging (listed only as a roadmap item
**[docs]**).

### 1.4 Definitions, Acronyms & Key Terms

| Term | Meaning |
|---|---|
| **Planify AI / PlanZio / Panzio** | Names used for the product in code/marketing/docs (inconsistent; see §13). Package name is `planify`. |
| **sin x** | The team name requested for this document. |
| **App Router** | Next.js 14 file-system routing under `app/`. |
| **RAG** | Retrieval-Augmented Generation: retrieve relevant document chunks, inject into the LLM prompt. |
| **TF-IDF** | Term Frequency–Inverse Document Frequency ranking used for retrieval (no embeddings/vector DB). |
| **Chunk** | A ≤1200-character slice of extracted document text (200-char overlap). |
| **Track** | One of 7 curriculum columns: Review & Rest, Python Foundations, AI & Machine Learning, Coding Practice, AI Practice, Project Build, Weekly Review. |
| **Week rhythm** | Map of day-of-week `"0".."6"` → track name. |
| **Curriculum** | Map of track name → array of 104 weekly modules. |
| **104 weeks** | Plan length basis (2 years × 52); actual plan duration is user-chosen 1/2/3/5/10 years **[note]**. |
| **LLM** | Large language model (Gemini / Ollama / OpenAI-compatible). |
| **Ollama** | Local LLM runtime; default `http://localhost:11434`, model `granite4.1:3b`. |
| **Gemini** | Google AI model API; default model `gemini-flash-latest`. |
| **OpenAI-compatible** | Any `/chat/completions` API; default base `https://api.openai.com/v1`, model `gpt-4o-mini`. |
| **aiConfig** | Per-request AI settings `{provider, apiKey, baseUrl, model}`; `provider ∈ default|custom|ollama|gemini`. |
| **MCP** | Model Context Protocol — here only **"Simulated MCP Tool Execution"** (GET_TIME / GET_PRODUTIVITY_TIP). |
| **JWT** | JSON Web Token; verified with `jsonwebtoken` using `JWT_SECRET`. |
| **CORS** | Cross-Origin Resource Sharing; `CORS_ORIGIN`. |
| **SRD** | Software Requirements & Design Document. |

### 1.5 References (in-repo)

- `README.md` — product summary, run/deploy, readiness checklist.
- `README_DEPLOY.md` — Vercel + Google Cloud (Cloud Run / GKE) deployment.
- `DEPLOYMENT_GUIDE.md` — Google Cloud deployment guide.
- `Dockerfile`, `app.yaml`, `.gcloudignore`, `next.config.mjs`, `.gitignore`, `.env.example`.
- `documentation/` — auto-style docs per file (app-layout, app-page, app-planner, app-question,
  lib-store, next.config.mjs, package.json, project-summary, …).
- `lib/defaultPlanner.js` — the built-in 2-year roadmap ("Python + AI").

### 1.6 Document Overview

§2 why; §3 what it solves; §4 product; §5 tech; §6 how it's built; §7 requirements; §8 interfaces;
§9 data; §10 security; §11 deployment; §12 testing; §13 limitations; §14 appendix.

---

## 2. Why This Was Made (Motivation & Problem Statement)

### 2.1 The Problem

From `README.md`, the marketing pages (`app/page.jsx`), and the structure of the app:

- Students and professionals are **overwhelmed**; "Stop jumping between calendar apps, notes, and
  chat assistants." **[marketing]**
- People have **learning goals, coursework, projects, responsibilities, and limited time**, but no
  single tool turns those into a **concrete, actionable, day-by-day plan**.
- Generic AI chats **don't know your materials**; answers aren't grounded in *your* syllabus,
  notes, slides, or documents, and aren't tied to *your* plan.
- Progress isn't visible; there's no easy **scheduling + tracking + review** loop.

### 2.2 Goals

1. **Personalized planning:** turn a short questionnaire (or goal form) into a complete, structured,
   multi-year study plan automatically.
2. **AI tutoring grounded in your own documents (RAG):** answer questions using uploaded material
   with source citations, and still work when no LLM is reachable.
3. **One workspace:** planning + calendar + daily tasks + notes + progress + AI chat + documents.
4. **Reliability:** never hard-fail because the LLM or database is down — **fallbacks everywhere**.
5. **AI provider independence:** local Ollama, Google Gemini, or any OpenAI-compatible endpoint.
6. **Self-hostable & deployable:** Vercel, Google Cloud Run / App Engine / Compute Engine, Docker;
   standalone output; local JSON fallback so no database is strictly required.
7. **Privacy-conscious local-first bits:** planner state, task progress, chat history, theme, and
   (optionally) AI keys live in the browser's localStorage; MongoDB is optional.

### 2.3 Target Users

- **Students** (the homepage markets "Empowering Students", free/pro tiers **[marketing]**).
- **Professionals / lifelong learners** building skills, projects, or career prep.
- **Self-hosters** who want to run their own instance and bring their own LLM key or local model.
- The app itself needs **no account** for core use; accounts are optional and rely on an external
  service.

### 2.4 What "Done" Looks Like (Success Criteria)

- A user can go `/` → `/start` → `/question` (or `/Form`) → `/planner` and get a full plan.
- The planner works **even if the LLM is unavailable** (`usedFallback`, built-in roadmap).
- Chat answers questions, cites sources from uploaded docs, and degrades gracefully.
- The app builds (`npm run build`) and runs (`npm start`) on Node ≥18.17; deploys to Vercel/GCP/Docker.
- No secrets are committed; `.env*` is gitignored (except `.env.example`).

---

## 3. What It Solves

### 3.1 Core Problems Solved

| Problem | How Planify solves it |
|---|---|
| "I don't know where to start." | 10-question onboarding (`app/question`) or detailed form (`app/Form`) → auto-generated plan. |
| "My plan doesn't fit my goals." | Plan is personalized from your goals, skill level, focus area, hours/week, strengths, challenges; AI-generated per-track topics merged onto a complete roadmap. |
| "I need a full curriculum." | Built-in 104-week **Python + AI** roadmap; works offline/no-LLM; extendable. |
| "I need daily actionable tasks." | 4 generated tasks/day (LEARN/DO/BUILD/REVIEW), personalized by your form data; complete-all/clear; per-day notes. |
| "I can't see my progress." | Completion %, day progress, **heatmap**, calendar shading, stats. |
| "I need to study from my own materials." | Upload PDF/PPTX/TXT; RAG retrieval; focused documents; citations. |
| "I need an AI tutor." | Chat + study modes; quiz/flashcard/summary/tutor/research/general **agents**; multi-agent supervisor. |
| "I need quizzes/flashcards." | `/api/agent/quiz`, `/api/agent/flashcard`, quiz panel from any answer; mcq/short/long; numQuestions/numCards. |
| "I need a summary." | `/api/agent/summary` (brief/detailed/bullet/outline). |
| "I need research." | `/api/agent/research` + optional DuckDuckGo web search; document + web results. |
| "I need notes." | Per-date notes (`/api/notes`), server-persisted, legacy seed. |
| "I need my data to persist." | MongoDB (optional) **or** local JSON files; browser localStorage for UI state. |
| "I don't want vendor lock-in." | Any LLM provider; any MongoDB; self-host; Docker. |
| "The LLM might be down." | Fallbacks: built-in roadmap; generic reply; MongoDB→local file; Gemini→Ollama; custom→Ollama. |
| "I need accounts." | Optional login/signup UI against an external auth API; JWT verification; security headers; CORS; rate limiting. **[see §13 for limits]** |

### 3.2 Secondary Value

- **Theming:** dark/light/system + 7 planner themes (dark, light, ocean, forest, aurora, royal, cyber).
- **3D UI:** animated Three.js sphere whose scale reflects plan progress.
- **Marketing site:** hero, features, how-it-works, stats, **pricing** **[marketing]**, CTA, footer;
  legal placeholder **privacy** and **terms** pages; **about** page.
- **Developer docs:** `documentation/`, `DEPLOYMENT_GUIDE.md`, `README_DEPLOY.md`.
- **Deployment-ready artifacts:** `Dockerfile`, `app.yaml`, `.gcloudignore`, `next.config.mjs`
  standalone output.

---

## 4. Product Overview

### 4.1 Product Perspective

A **client–server web app**. The browser runs a React SPA shell (Next.js App Router, client
components); the Node.js server runs Next.js **API routes**; data lives in **MongoDB** or **local
JSON**; AI calls go out to **Gemini / Ollama / OpenAI-compatible**; optional auth and web search go
to external services.

### 4.2 Product Functions (Feature List)

**Onboarding & planning**
- `/` marketing home.
- `/start` smart redirect (`plannerGenerated` → `/planner`, else `/question`).
- `/question` 10-step wizard (LEARN/DO/BUILD/FOCUS/BUSINESS/TIMELINE/PERSONAL; validation; progress
  bar; loading overlay; calls `/api/generate-planner` with `aiConfig`; sets `plannerGenerated`).
- `/Form` "Goals & Plan — Quick Form" (validation; interests tags; defaults from `DEFAULT_FORM_DATA`;
  calls `/api/generate-planner`; reset; preview).
- `/api/generate-planner` POST → builds AI prompt; **always returns a complete plan**; saves it.
- `/api/fetch-planner` GET → returns latest saved planner or the default roadmap; `isDefault`.
- `/planner` calendar + daily tasks + notes + sidebar + heatmap + summary + theme + chat view toggle.

**AI chat & agents**
- `/api/chat` POST (rate-limited; `mode chat|study`; `type quiz`; `focusedDocuments`; `aiConfig`;
  returns `reply`, `raw`, `agent`, `webResults`, `results`, `mode`, `timestamp`, `rateLimit`;
  **TF-IDF document RAG**; **DuckDuckGo web search**; **multi-agent orchestration**; humanized reply;
  sources; fallbacks).
- `/api/agents` GET (list agents) + POST (intent detection; routing; fallback; rate-limited).
- `/api/agent/tutor`, `/api/agent/quiz`, `/api/agent/flashcard`, `/api/agent/summary`,
  `/api/agent/research`, `/api/agent/general`.
- **Multi-agent** (`lib/agents.ts`): Supervisor + **Study / Schedule / Creative** agents; simulated
  tools `GET_TIME`, `GET_PRODUTIVITY_TIP`, `NONE`; `needsWebSearch`.
- Client chat UI (`components/Chat/*`): mode toggle; chat sidebar; document manager (upload / delete /
  focus / reindex); **localStorage chat sessions** (max 50); quiz panel; sources; markdown rendering
  (`MessageBubble`); **3D sphere**; `SphereCanvas`.
- **Custom AI provider** settings stored in the app store (`aiConfig`).

**Documents (RAG ingestion)**
- `/api/documents` GET / POST / DELETE / PUT.
- Upload **PDF / TXT / PPTX**, ≤10 MB; text extraction; **chunking 1200/200**; `isFocused`; status;
  `reindex`; `toggle-focus`; `subject` (always `General`); source = filename.
- Hand-rolled PDF text extraction; PPTX XML extraction via `adm-zip`. No OCR. No embeddings.

**Notes**
- `/api/notes` GET (`?date=`) + POST; per-date notes; Mongo `notes` collection; local `notes.json`;
  legacy seed (`data/notes.json`); `Notes` component.

**Auth (optional)**
- `/auth` login + signup (also `/login`, `/signup` redirects to `/auth`); external service
  `POST /users/login`, `POST /users/register`; `NEXT_PUBLIC_API_URL`; `credentials: include`.
- `lib/security.ts` JWT verify (`verifyToken`, `extractToken`, `getRequestAuth`); `JWT_SECRET`.
- `auth_token` cookie + `Authorization: Bearer`. **[see §10/§13]**

**Security & infra**
- `middleware.ts` security headers; CORS preflight; first-pass auth filter; matcher.
- In-memory rate limiting (60 req/min/IP); sanitization; file checks; CSP; Permissions-Policy.
- `GET /api/debug` and `POST /api/test-simple` **only in non-production** (404 in production).

**Planner widgets (components)** — `Calendar`(`Calender.jsx`), `TaskList`, `Heatmap`, `Sidebar`,
`Progress`, `StopWatch`, `TimeTools`, `TimeToolsWidget`, `Notes`, `StudyResources`, `GuideCard`,
`GithubProfileShowcase`, `SphereCanvas`, `ThemeProvider`, `Modal`, `DropDown`, `Button`, `Card`,
`DividerBtn`, etc. (not all are wired into the main `/planner` page; see §13).

### 4.3 User Classes

| Class | Needs |
|---|---|
| **Anonymous student** | Core planning + chat + documents + notes without login. |
| **Registered user** | Optional account; data keyed by `userId` where supported; persistent MongoDB data. |
| **Self-hoster / admin** | Set env vars; choose LLM; run Docker/Vercel/GCP; rely on docs. |
| **Developer** | Extend routes/components; read `documentation/`. |

### 4.4 Operating Environment

- **Runtime:** Node.js **≥18.17.0** (engines); Docker uses `node:18-alpine`; GCP `nodejs18`.
- **Browser:** modern evergreen (uses localStorage, FormData, IntersectionObserver, Three.js/WebGL).
- **OS:** anywhere Node runs (developed on Windows; Docker Linux).
- **Services (optional):** MongoDB ≥ compatible with `mongodb@6`; Ollama; Google Gemini API;
  OpenAI-compatible API; external auth API; internet for web search/fonts (CDN FontAwesome; Manrope
  via next/font).

### 4.5 Design & Implementation Constraints

- Next.js 14 **App Router**; **mixed JS + TS** (`allowJs`, `strict: false`); `@/*` → repo root.
- React 18 runtime with **React 19 type packages** (`@types/react@19`) — a known mismatch.
- **Tailwind CSS v4** + custom CSS; `postcss`.
- `output: 'standalone'` unless `VERCEL`; `reactStrictMode: false`; `compress`; no `X-Powered-By`;
  SWC minify; AVIF/WebP images; webpack splitChunks customization.
- `next.config.mjs` redirects `/login`→`/auth`, `/signup`→`/auth` (permanent).
- `dotenv/config` imported in API routes; `.env*` gitignored (except `.env.example`).
- **No automated test suite, no lint script, no CI** in this repo (see §12).
- `swcMinify` set in config (legacy option in Next 14).
- Request **timeouts** on outbound calls; `force-dynamic` where freshness matters.

### 4.6 Assumptions & Dependencies

- An LLM is reachable for *AI-quality* output; **not required** for baseline operation.
- MongoDB is **optional**; without it, local JSON files are used (ephemeral `/tmp` on Vercel/serverless).
- Auth service is external and implements `/users/login` + `/users/register`.
- `JWT_SECRET` must match whatever signs tokens (external service); **a dev fallback exists in code**
  (see §10, §13).
- `CORS_ORIGIN` must include your deployed origin.
- `NEXT_PUBLIC_API_URL` must point at the auth API if using `/auth`.
- `GEMINI_API_KEY` (Google AI Studio) or a reachable `OLLAMA_API_URL` for AI features.
- The `Dockerfile` expects a **`planify/` subfolder** in the build context (see §11, §13).

---

## 5. What Was Used (Tech Stack & Tools)

### 5.1 Core Runtime & Framework

| Technology | Version (package.json) | Used for |
|---|---|---|
| **Node.js** | ≥18.17.0 (engines); 18-alpine in Docker | Server runtime |
| **Next.js** | `^14.2.5` | Full-stack React framework; App Router; API routes; middleware; standalone output; image optimization; `next/font` |
| **React** | `^18.2.0` | UI; client components |
| **React DOM** | `^18.2.0` | Rendering |
| **JavaScript (JSX)** | — | Much of `app/`, `components/`, `lib/` |
| **TypeScript** | (toolchain via Next; `@types/*`) | `.ts`/`.tsx`; `strict: false`; `target es2017`; `moduleResolution bundler`; `noEmit` |
| **npm** | lockfile v3 (`package-lock.json`) | Package manager |

### 5.2 UI, Styling, Animation, 3D

| Technology | Version | Used for |
|---|---|---|
| **Tailwind CSS** | `^4` | Utility styling |
| **@tailwindcss/postcss** | `^4` | PostCSS integration |
| **PostCSS** | `postcss.config.mjs` | CSS pipeline |
| **Custom CSS** | — | `app/globals.css`, `home.css`, `planner.css`, `question.css`, `styles/Themes/*.css` (7 themes) |
| **Framer Motion** | `^12.23.24` | Animations, page transitions, `AnimatePresence` |
| **Three.js** | `^0.183.2` | `SphereCanvas` 3D sphere; progress visualization |
| **lucide-react** | `^0.294.0` | Icons |
| **react-icons** | `^5.5.0` | Icons (`AiOutlineClose`, FA-style…) |
| **Manrope** | `next/font/google` | Primary font (`--font-manrope`) |
| **Font Awesome** | 6.4.0 CDN | `fas fa-*` icons |
| **next/image**, **next/font**, **next/link**, **next/navigation**, **next/head** | Next.js | Images, fonts, routing |
| `lib/design-system.ts` | — | Design-system **constants**: `COLORS`, `SPACING`, `RADIUS`, `SHADOW`, `BREAKPOINTS`, `Z_INDEX`, `ANIMATION` |

### 5.3 State & Client Libraries

| Technology | Version | Used for |
|---|---|---|
| **Zustand** | `^5.0.12` | Global store (`lib/store.ts`, `useAppStore`); **`persist`** middleware → localStorage key `ai-academic-store`; partialize theme/sidebarOpen/plannerGenerated/aiConfig |
| **localStorage** | browser | Task progress `bmi_5y_planner_state_v1`; chat `f1_chat_sessions`; theme `planner_theme`; app store; etc. (`lib/chatHistoryManager.ts`) |
| **Axios** | `^1.6.0` | HTTP calls (server→LLM; `/api/agents` self-call; web search; debug) |

### 5.4 Backend, Data & Persistence

| Technology | Version | Used for |
|---|---|---|
| **MongoDB** | `mongodb@^6.3.0` | Optional database; collections `planners`, `documents`, `documentChunks`, `notes`; Atlas-compatible; `MONGODB_URI`/`MONGODB_DB` |
| **Node `fs/promises`, `path`, `zlib`** | built-in | Local JSON fallback; PDF inflate; temp `/tmp/planify` on Vercel |
| **JSON files** | `data/*.json` | `notes.json` (seed), `planners.json`, `document_index.json`, `f1_chunks.json`, `f1`… see §13; runtime `data/planners.local.json`, `data/document_index.json`, `data/notes.json` |
| **adm-zip** | `^0.5.16` | PPTX unzip / XML text extraction |
| **jsonwebtoken** | `^9.0.3` (+`@types/jsonwebtoken ^9.0.10`) | JWT verify; `JWT_SECRET` |
| **dotenv** | `^16.0.0` | `.env` loading (`dotenv/config`) |

### 5.5 AI / LLM Integrations

| Provider | How it's called | Defaults |
|---|---|---|
| **Google Gemini** | `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key=…` | model `gemini-flash-latest`; `GEMINI_API_KEY`; temp 0.7; `maxOutputTokens` 4096; `systemInstruction`; 120 s timeout |
| **Ollama** (local) | `POST {base}/api/generate` or `{base}/api/chat`, or `{base}/v1/chat/completions`; `GET {base}/api/tags` | `OLLAMA_API_URL` default `http://localhost:11434`; `OLLAMA_MODEL` `granite4.1:3b`; `OLLAMA_FALLBACK_MODEL` `granite4.1:3b`; temp 0.7; `num_predict` 4096; `num_ctx` 8192; 180 s timeout; **model candidate fallback**; skips `:cloud`/`embed`; optional Bearer |
| **OpenAI-compatible ("custom")** | `POST {base}/chat/completions` | base default `https://api.openai.com/v1`; model `gpt-4o-mini`; Bearer; temp 0.7; 120 s |
| **Provider selection** | `lib/ai.ts` `getAICompletion` | `default`→Ollama; on **Vercel** prefer **Gemini** if key; Gemini→Ollama fallback; custom→Ollama fallback; returns `null` on failure |
| **Input sanitization** | `cleanModel`, `normalizeBaseUrl` | model ids `[a-zA-Z0-9._:/-]`; strip URLs; trailing slashes |

### 5.6 Retrieval & "RAG" (no external vector DB)

- **Text extraction:** TXT (UTF-8); **PDF** (hand-rolled: `stream`/`endstream`, inflate, `Tj`/`TJ`,
  escape decoding, octal, fallbacks; min 40 chars); **PPTX** (`adm-zip`, `ppt/slides/slideN.xml`,
  `<a:t>` regex).
- **Chunking:** `splitIntoChunks`, **1200 chars**, **200 overlap**, whitespace-collapsed.
- **Ranking:** **TF-IDF** `idf = ln(1 + N/df)`, **cosine similarity**, query vector from same idf;
  **keyword-overlap bonus +0.3** (chat only); `score = min(1, …)`; **thresholds**; **top-K**;
  **sources** = filenames; **focused docs or all docs**.
- **No embeddings, no vector database, no external search index.**

### 5.7 Web Search

- **DuckDuckGo Instant Answer API** `GET https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1`
  → `RelatedTopics` (≤5); 10 s timeout; used by `/api/chat` (when agent flags `needsWebSearch`,
  incl. "latest"/"news") and `/api/agent/research` (`useWeb` or no doc results). No API key.

### 5.8 Security Libraries & Patterns

- `jsonwebtoken`, custom `lib/security.ts`, `middleware.ts`, **rate limiting**, **sanitization**,
  **CORS**, **security headers**, **CSP**, **Permissions-Policy**, `.gitignore`, `.gcloudignore`.
- **Auth service (external)**; `credentials: include`; `auth_token` cookie; `Authorization: Bearer`.

### 5.9 Deployment & DevOps Tools

- **Git / GitHub** (repo pushed; `gh` CLI used); **Docker** multi-stage `node:18-alpine`;
  **Vercel**; **Google Cloud** (Cloud Run, App Engine `app.yaml`, GKE, Compute Engine; Artifact
  Registry / GCR); `.gcloudignore`; **`output: 'standalone'`**; `NEXT_TELEMETRY_DISABLED`;
  `PORT`/`HOSTNAME`.
- **No CI/CD config, no test runner, no lint script, no formatter config** in repo.

### 5.10 Every Runtime Dependency (exact, from package.json)

`adm-zip@^0.5.16`, `axios@^1.6.0`, `dotenv@^16.0.0`, `framer-motion@^12.23.24`,
`jsonwebtoken@^9.0.3`, `lucide-react@^0.294.0`, `mongodb@^6.3.0`, `next@^14.2.5`, `react@^18.2.0`,
`react-dom@^18.2.0`, `react-icons@^5.5.0`, `three@^0.183.2`, `zustand@^5.0.12`.

### 5.11 Every Dev Dependency (exact, from package.json)

`@tailwindcss/postcss@^4`, `@types/jsonwebtoken@^9.0.10`, `@types/react@19.2.14`, `tailwindcss@^4`.

### 5.12 npm Scripts

```json
{ "dev": "next dev", "build": "next build", "start": "next start" }
```
No `test`, `lint`, `typecheck`, `format`, `seed`, or `migrate` scripts.

---

## 6. How It Is Made (Architecture & Implementation)

### 6.1 High-Level Architecture

```
Browser (React 18 SPA shell, client components, localStorage, Three.js)
        │  fetch / FormData
        ▼
Next.js 14 App Router server
        ├── pages/layouts (app/**)
        ├── middleware.ts  (headers, CORS, first-pass auth, matcher)
        ├── API routes (app/api/**)  ── Rate limit · sanitize · security headers · CORS
        │       ├── lib/ai.ts        → Gemini | Ollama | OpenAI-compatible (+fallbacks)
        │       ├── lib/agents.ts    → Supervisor + Study/Schedule/Creative (+simulated tools)
        │       ├── RAG (TF-IDF)     → lib/documentStorage.ts + app/api/documents
        │       ├── lib/storage.js   → planners (Mongo | local JSON)
        │       ├── lib/documentStorage.ts → documents/documentChunks (Mongo | local JSON)
        │       ├── lib/mongodb.ts   → shared MongoClient (optional)
        │       └── lib/security.ts  → JWT · rate limit · CORS · headers · sanitize
        ▼
Persistence: MongoDB (optional) | local JSON (data/ | /tmp/planify on serverless)
        ▼
Externals: Gemini API · Ollama · OpenAI-compatible · DuckDuckGo · external auth API · CDN fonts
```

### 6.2 Directory Structure

```
planify/
├── app/                         # Next.js App Router
│   ├── layout.jsx               # root layout, metadata, Manrope, ThemeProvider, FA CDN
│   ├── page.jsx                 # marketing home (hero, features, process, stats, pricing, CTA)
│   ├── globals.css / home.css
│   ├── start/page.jsx           # /start redirect logic
│   ├── (auth)/auth/page.jsx     # login + signup (external auth API)
│   ├── Form/page.jsx            # Goals & Plan quick form
│   ├── question/page.jsx        # 10-step onboarding wizard
│   ├── planner/page.jsx         # main planner + chat view + 7 themes
│   ├── about/page.jsx
│   ├── privacy/page.jsx         # placeholder legal [docs]
│   ├── terms/page.jsx           # placeholder legal [docs]
│   └── api/
│       ├── generate-planner/route.js
│       ├── fetch-planner/route.js
│       ├── chat/route.ts
│       ├── agents/route.ts
│       ├── agent/{tutor,quiz,flashcard,summary,research,general}/route.ts
│       ├── documents/route.ts
│       ├── notes/route.js
│       ├── debug/route.js            # non-production
│       └── test-simple/route.js      # non-production
├── components/
│   ├── Home/     # Navbar Footer Marquee StatsCard
│   ├── Layout/   # Header Sidebar
│   ├── Planner/  # Calender TaskList Heatmap Sidebar Progress StopWatch TimeTools TimeToolsWidget
│   │             # (Notes is components/ui/Notes) StudyResources GuideCard GithubProfileShowcase
│   ├── Chat/     # ChatLayout ChatInput ChatSidebar MessageBubble CitationPanel DocumentPanel
│   │             # ModeToggle QuizPanel Sidebar UploadDropZone
│   ├── 3d/       # SphereCanvas (also components/ui/SphereCanvas)
│   └── ui/       # Button Card Modal DropDown DividerBtn Notes ThemeProvider SettingsModal
│                 # UserProfileModal SphereCanvas
├── lib/                         # ai.ts agents.ts security.ts storage.js documentStorage.ts
│                                # mongodb.ts store.ts types.ts chatHistoryManager.ts
│                                # defaultPlanner.js design-system.ts constants.js (empty) utils.js (empty)
├── data/                        # notes.json planners.json document_index.json f1_chunks.json
├── styles/Themes/               # dark light ocean forest aurora royal cyber .css
├── public/                      # images, evolving_dream.mp3, logo
├── documentation/               # per-file markdown docs
├── Dockerfile, app.yaml, .gcloudignore
├── next.config.mjs, middleware.ts, jsconfig.json, tsconfig.json, postcss.config.mjs
├── .env.example, .gitignore, package.json, package-lock.json
└── README.md, README_DEPLOY.md, DEPLOYMENT_GUIDE.md, SRD.md (this file)
```

### 6.3 Rendering Model

- Next.js 14 **App Router**; server components by default; interactive pages/components marked
  **`"use client"`**.
- **Client components** hold state; **API routes** run on Node server; `force-dynamic` on
  `/api/fetch-planner`, `/api/notes`, `/api/documents`; `/api/chat` uses `NextRequest`/`NextResponse`.
- `middleware.ts` runs at edge on all routes except static/images (matcher).
- `output: 'standalone'` for self-host; `undefined` on Vercel.

### 6.4 The Planner Engine (`lib/defaultPlanner.js` + `app/api/generate-planner`)

**Goal:** always return a *complete, valid* plan.

- **Built-in roadmap:** `ROADMAP` = **104 weeks**; per week `[python, ai/ml, coding practice, ai practice, project]`;
  **8 phases × 13 weeks** (`PHASES`: Python Foundations; Python Intermediate & CS; Data & Tooling;
  ML Foundations; Deep Learning; NLP & LLMs; AI Engineering & MLOps; Capstone & Career);
  `REVIEW_IDEAS` (12) + `REST_IDEAS` (8) generate `Weekly Review` + `Review & Rest` tracks per week;
  `modulo`; `phaseForWeek`.
- **7 tracks:** `Review & Rest`, `Python Foundations`, `AI & Machine Learning`, `Coding Practice`,
  `AI Practice`, `Project Build`, `Weekly Review`.
- **Default week rhythm:** `0` Review & Rest · `1` Python Foundations · `2` AI & Machine Learning ·
  `3` Coding Practice · `4` AI Practice · `5` Project Build · `6` Weekly Review.
- **Default form data:** field=Technology; currentSkill=Beginner; focusArea=Skills; learningGoals=
  "Python programming and AI engineering"; actionPlans=…; buildingProjects=…; productivityGoals=…;
  duration="2"; timeAllocation="15"; interests=[Python, Machine Learning, LLMs]; strengths="";
  weaknesses="".
- **AI prompt** (`createPlannerPrompt`): exact track names; JSON-only; **6 short strings per track**;
  personalized to goals/project/skill/level/hours/duration/strengths/challenges; uses first comma
  item for summary; `duration` default "2".
- **`extractJson`:** regex `\{[\s\S]*\}`; `JSON.parse`; fallback slice first/last braces.
- **`mergeWithDefaultPlanner`:** fuzzy track matching (`findTrack`); accept arrays or split strings
  (`\s{2,}|\n|;\s*`); keep AI items first, **pad to 104** from roadmap (with wrap); replace rhythm if
  all tracks valid; override `summary`.
- **`normalizePlanner`:** validate object shapes; clean strings; require every rhythm track has ≥1
  module; support **legacy** string-joined curricula.
- **`moduleForWeek`:** `modules[weekIndex % len]`.
- **`getDefaultPlanner`:** deep copy; `DEFAULT_PLANNER_SUMMARY`.
- **`getAICompletion`** result `null`/invalid JSON ⇒ **fallback**: `getDefaultPlanner()` + summary
  appended `Tailored for: …`; `usedFallback: true`.
- **Persistence:** `savePlanner(userId, formData, generatedPlan)`; returns `documentId`;
  `userId` from `user-id` header or `anonymous`; **save failure doesn't fail request**.
- **Validation:** required `learningGoals`, `actionPlans`, `buildingProjects` → **400**.
- **Response:** `{success, usedFallback, documentId, weekRhythm, curriculum, summary, formData}`.
- **`GET /api/fetch-planner`:** `fetchLatestPlanner` + `normalizePlanner`; else default; **always
  `success:true`**; `isDefault`; `createdAt`. **Note:** latest *globally*, not per-user (§13).

### 6.5 Daily Task Engine (`components/Planner/TaskList.jsx`)

- **4 generated tasks/day.** `track = WEEK_RHYTHM[date.getDay()]`; `weekIndex = floor((date -
  today)/7d)`; `mA`/`mB` = `moduleForWeek(track, weekIndex)` / `(weekIndex+1)`.
- **LEARN** (`Study: <goal> - …` by `currentSkill` Beginner/Intermediate/Advanced|Expert);
  **DO** (`DO: <actionPlan> - …`); **BUILD** (by `focusArea`); **REVIEW/BUSINESS/PRACTICE/PROJECT/
  GROWTH/LEARN** (by `focusArea` + `productivityGoals`).
- **Stable ids:** FNV-1a `hashId(isoDate + i + text)`.
- **Progress:** per-day `done` map in localStorage `bmi_5y_planner_state_v1`; complete-all; clear;
  `completed`; `percentage = completed / (durationYears*365*4)`; `dayProgress` = x/4; `duration`
  from `formData.duration` (default 1); `end` +YEARS*365 days.
- **Notes** per selected date; **Complete all / Clear**.
- Calendar (`Calender.jsx`) gets `weekRhythm`, `curriculum`, `startDate`, `dayProgress`.
- `Heatmap`, `Sidebar`, `Progress` visualize progress. (`StudyResources` imported but commented out.)

### 6.6 Onboarding & Forms

- **`app/question`:** 10 questions; `learningGoals`, `actionPlans`, `buildingProjects`, `currentSkill`
  (Beginner/Intermediate/Advanced/Expert), `focusArea` (Skills/Knowledge/Projects/Business/Personal
  Growth), `productivityGoals`, `timeAllocation`, `duration` (1/2/3/5/10), `strengths`, `weaknesses`;
  `field`=Technology; `interests`=[]; validation; progress; loading; posts `{...formData, aiConfig}`;
  `setPlannerGenerated(true)`; redirect `/planner`.
- **`app/Form`:** `GoalForm`; `field` (15 options); `duration` (1–5); `focusArea` (Skills/Projects/
  Portfolio/Job Prep/Research); `currentSkill`; `interests` tags (Enter); validation incl. numeric
  `timeAllocation`; `DEFAULT_FORM_DATA`; posts form; redirect `/planner`.
- **`app/start`:** 500 ms hydration wait; `/planner` vs `/question`.
- **`app/(auth)/auth`:** login + signup; external API; error display; `/login`,`/signup`→`/auth`.

### 6.7 AI Layer (`lib/ai.ts`) — precise mechanics

- `AIConfig { provider, apiKey, baseUrl, model }`.
- `getAICompletion(prompt, config?, systemPrompt?) → string|null`.
- **Provider resolution:** `default`/empty ⇒ `ollama`; explicit `gemini`/`custom`/`ollama`; on
  `VERCEL` + `ollama` + Gemini key ⇒ `gemini`; localhost Ollama on Vercel ⇒ skipped.
- **Gemini:** key from `config.apiKey` or `GEMINI_API_KEY`; `cleanModel`; URL; `contents`;
  `systemInstruction`; `generationConfig.temperature=0.7`, `maxOutputTokens=4096`; parse
  `candidates[0].content.parts[].text`; `null` on error; **fallback to Ollama**.
- **Ollama:** `ollamaEndpoint` (`/api/generate|chat`, `/v1`→`chat/completions`); `ollamaRoot`;
  `listInstalledModels` (`/api/tags`, 5 s); `ollamaCandidates` ordered **preferred → fallback env →
  installed local (non-`:cloud`, non-`embed`) → granite4.1:3b**; dedupe; try each; `stream:false`;
  `messages` vs `prompt`; `system`; `options.temperature=0.7,num_predict=4096,num_ctx=8192`;
  optional `Authorization: Bearer`; read `response` / `message.content` / `choices[0].message.content`;
  `REQUEST_TIMEOUT=180000`; `null` if all fail; warn when model differs.
- **Custom OpenAI-compatible:** `/chat/completions`; `normalizeBaseUrl`; default base/model; Bearer;
  `messages`; `temperature=0.7`; `null` on error; **fallback to Ollama**.
- **Top-level try/catch** returns `null`.

### 6.8 Multi-Agent Systems

**(a) `lib/agents.ts` — `orchestrateAgents` (used by `/api/chat`)**
1. **Supervisor** LLM call → `AGENT: [study/schedule/creative]` + `SEARCH: [true/false]`; default
   `study`; `needsWebSearch` = `SEARCH: TRUE` or message contains "latest"/"news".
2. **Selected agent** LLM call with `Context from documents` + system prompt.
3. **"Simulated MCP Tool Execution (Optional)"** LLM picks `GET_TIME` / `GET_PRODUTIVITY_TIP` /
   `NONE`; `GET_TIME`→`new Date().toLocaleString()`; tip→random of 3; `suggestedActions`.
- **Agents:** Study (Academic Expert), Schedule (Productivity Optimizer), Creative (Brainstorming).
- On any error → `{agentName:"System", content:"…Reverting to basic mode.", …}`.
- `/api/chat` re-orchestrates with web context if `needsWebSearch`; falls back to single
  `getAICompletion` with tutor prompt + system prompt.

**(b) `app/api/agents` — HTTP orchestrator (used by chat UI when an agent is chosen)**
- **6 agents:** `tutor`, `quiz`, `flashcard`, `summary`, `research`, `general` (names/descriptions/
  keywords/colors); `GET` lists them.
- **`detectIntent`:** keyword match; `bestScore>=2` shortcut; else **LLM classification**; fallback
  keyword best.
- **Routing:** `axios.post` self-call `{protocol}://{host}{endpoint}` `{message, documents, context,
  aiConfig}` 120 s; `usedFallback`; fallback `handleGeneralChat`; `agent` + `intent` + `rateLimit`.
- Rate-limited; sanitized; secured; CORS.

**(c) Individual agent routes** — see §8.3.

### 6.9 Chat & RAG (`app/api/chat/route.ts`) — precise mechanics

- `POST`; rate limit; `sanitizeString(message,8000)`; `mode` `chat|study`; `focusedDocuments`;
  `type`; `aiConfig`; `message` required → **400**.
- `type === 'quiz'` → quiz-format prompt → `{reply, timestamp}`.
- `getDocumentIndex()`; choose focused ids or **all document ids**; filter chunks.
- **TF-IDF** (`tokenize`, `buildTfIdf`, `dot`, `norm`, `toVector`, `searchCorpus`); **cosine**;
  **keyword bonus 0.3**; `score=min(1,…)`; **threshold 0.05**; **top 4 chunks** for context; `topK=5`
  results; `mode: document-rag|general`; `results` (`score`,`source`,`preview` 150 chars).
- `hasGoodDocMatches` (score ≥0.05); `docContext` `[From: source]\n…`; `\n\n---\n`; `[Web: …]`;
  `WEB SEARCH RESULTS`; `COMBINED`.
- **Tutor prompts** (`buildTutorSystemPrompt` chat/study; `buildTutorPrompt`; doc vs web variants).
- `humanizeReply`: trim; collapse 3+ newlines; optional "Here’s a clear answer…"; **🛠️ Tool
  Output**; **`**[Agent]**`**; **`*Sources: …*`**; empty → fallback message.
- Response `{reply, raw, agent, webResults, results, mode, timestamp, rateLimit}`; **500** JSON.
- Auth check **commented out** (public); security + CORS applied.

### 6.10 Documents & RAG Ingestion (`app/api/documents` + `lib/documentStorage.ts`)

- `GET` list; `POST` multipart `file`; `DELETE {id}`; `PUT {id, action}`.
- **Types:** `pdf|txt|pptx`; **≤10 MB**; sanitized; `dynamic=force-dynamic`.
- **`docId`:** `doc_<ts>_<rand6>`; `subject` `General`; `uploadDate`; `size` label (KB/MB); `isFocused:
  true`; `extractionStatus: completed`; `pageCount` undefined (client may set from `chunkCount`).
- **Extraction min 40 chars** → **422**; unsupported → **400**; too big → **400**; `subject`
  `General`.
- **`splitIntoChunks(1200,200)`**; `StoredChunk{docId,source,chunkIndex,content}`.
- **Storage:** Mongo `documents` + `documentChunks`; on Mongo write error **rollback** + local;
  local `data/document_index.json` (`/tmp/planify` on Vercel); `deleteDocument`; `updateDocument`
  (`toggle-focus`, `reindex`).
- **`reindex`** just sets `extractionStatus: 'completed'`; **does not re-extract text** (§13).
- **PDF extraction** hand-rolled (no `pdf-parse`); **PPTX** regex; **no OCR**; **no image** support.
- Rate-limited; secured; CORS.

### 6.11 Notes (`app/api/notes`)

- `GET ?date=YYYY-MM-DD` → `{note}`; `POST {date, content}` → `{success}`; `date` required.
- Mongo `notes` collection `_id=date`, `$setOnInsert` **seed** from `data/notes.json` on empty;
  `$set content, updatedAt`; local `data/notes.json`; `/tmp` on Vercel; fallback read/write.
- `dynamic=force-dynamic`; **not rate-limited**; **not user-scoped**.

### 6.12 Persistence Layer

**`lib/mongodb.ts`:** `getDatabase()`; `MONGODB_URI` required else throw; reject **placeholder**
creds (`YOUR_NEW_PASSWORD_HERE|your-password`); `serverSelectionTimeoutMS=5000`; **cached promise**
reset on error; `MONGODB_DB` default `planify`. Callers **catch → local file** ("optional MongoDB").

**`lib/storage.js`:** `savePlanner`, `fetchLatestPlanner`, `fetchPlannerById`; collection
`planners`; `createdAt/updatedAt`; `userId`; local `data/planners.local.json`; local id
`local_<ts>`; `ObjectId` handling; `/tmp/planify` on Vercel.

**Local-first browser state:** Zustand `persist` `ai-academic-store`; keys (see §14).

### 6.13 Security Implementation (`middleware.ts` + `lib/security.ts`)

- **Middleware (edge):** `X-Frame-Options: DENY`; `X-Content-Type-Options: nosniff`;
  `X-XSS-Protection: 1; mode=block`; `Referrer-Policy: strict-origin-when-cross-origin`; **CORS
  preflight OPTIONS** (`Access-Control-Allow-*`, `Max-Age 86400`, origin match incl. hostname,
  `*`, `CORS_ORIGIN` comma list; credentials); **first-pass auth** for `PROTECTED_PREFIXES`
  `/api/planner` (token `Bearer` or `auth_token`; **no verification** here; missing token → **401**);
  `PUBLIC_API_PREFIXES` `/api/documents`,`/api/chat`,`/api/agent`,`/api/notes`,`/api/health`;
  **matcher** excludes `_next/static`,`_next/image`,`favicon.ico`, images.
- **`lib/security.ts`:** `verifyToken` (`JWT_SECRET`, **fallback dev secret** w/ warning);
  `extractToken`; `getRequestAuth`; **rate limit** `60 req / 60 s` per IP (`x-forwarded-for`/
  `x-real-ip`/`anonymous`; in-memory `Map`; **429** + `Retry-After` + `X-RateLimit-Reset`);
  **CORS** `getCorsOrigins` (`CORS_ORIGIN` comma; default `localhost:3000/3001`); `addCorsHeaders`;
  **security headers + CSP** (`default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src … cdnjs; font-src …; img-src 'self' data: blob:; connect-src 'self'
  http://localhost:11434 https://api.openai.com https://api.anthropic.com; frame-ancestors 'none'`);
  **Permissions-Policy** `camera=(), microphone=(), geolocation=(), interest-cohort=()`;
  `sanitizeString` (max len; strip control chars); `validateFileType`; `unauthorizedResponse` /
  `forbiddenResponse` / `badRequestResponse`.
- **Applied to:** `/api/chat`, `/api/agents`, `/api/agent/*`, `/api/documents`, `/api/notes`? **notes
  not secured**; `/api/generate-planner` **not secured**; note discrepancies in §13.

### 6.14 Frontend Architecture

- `ThemeProvider`; `useAppStore`; `SphereCanvas` (Three.js; `progress`; scale); `MessageBubble`
  markdown; `ChatHistoryManager`; `formatStudyModeResponse` (**synthetic** study wrapper — §13);
  `handleGenerateQuiz`; document manager; `formatDate`.
- **Themes:** `app/planner` imports all 7 CSS; `planner_theme` localStorage; system/dark/light app
  theme.
- **Styling:** Tailwind v4 + custom; `@/*` alias.

---

## 7. Specific Requirements

### 7.1 Functional Requirements

| ID | Requirement | Implementation |
|---|---|---|
| FR-01 | Present a marketing landing page. | `app/page.jsx` |
| FR-02 | Route `/login`,`/signup` → `/auth`. | `next.config.mjs` |
| FR-03 | Optional login/signup via external auth API. | `app/(auth)/auth/page.jsx`, `NEXT_PUBLIC_API_URL` |
| FR-04 | `/start` routes to `/planner` or `/question`. | `app/start/page.jsx` |
| FR-05 | 10-step onboarding collecting planning inputs. | `app/question/page.jsx` |
| FR-06 | Detailed goal form with validation. | `app/Form/page.jsx` |
| FR-07 | Generate a personalized plan via LLM. | `app/api/generate-planner` + `lib/ai.ts` |
| FR-08 | Guarantee a complete 104-week plan. | `mergeWithDefaultPlanner`, `getDefaultPlanner` |
| FR-09 | Always succeed if LLM unavailable. | `usedFallback`, built-in roadmap |
| FR-10 | Persist generated planner. | `lib/storage.js` (Mongo | local) |
| FR-11 | Fetch latest planner or default. | `app/api/fetch-planner` |
| FR-12 | Calendar with rhythm, curriculum, progress, start date. | `components/Planner/Calender.jsx` |
| FR-13 | 4 tasks/day (LEARN/DO/BUILD/REVIEW), personalized. | `TaskList.jsx` |
| FR-14 | Track completion per day; complete-all; clear. | localStorage `bmi_5y_planner_state_v1` |
| FR-15 | Overall + day progress; heatmap; stats. | `Progress`, `Heatmap`, `Sidebar`, `TaskList` |
| FR-16 | Per-date notes. | `Notes`, `app/api/notes` |
| FR-17 | Chat assistant (chat/study). | `app/api/chat`, `components/Chat/*` |
| FR-18 | Document-grounded answers (RAG) w/ citations. | TF-IDF + chunks + `sources` |
| FR-19 | Upload PDF/TXT/PPTX ≤10 MB. | `app/api/documents` |
| FR-20 | Focus/unfocus, delete, reindex documents. | `PUT`/`DELETE`, `isFocused` |
| FR-21 | Chat history sessions (local). | `lib/chatHistoryManager.ts`, max 50 |
| FR-22 | Quiz generation from content/answers. | `type=quiz`, `/api/agent/quiz`, QuizPanel, `handleGenerateQuiz` |
| FR-23 | Flashcards. | `/api/agent/flashcard` |
| FR-24 | Summaries. | `/api/agent/summary` |
| FR-25 | Research + web search. | `/api/agent/research`, DuckDuckGo |
| FR-26 | Tutoring. | `/api/agent/tutor`, chat study mode |
| FR-27 | Multi-agent routing. | `lib/agents.ts`, `app/api/agents`, `app/api/agent/*` |
| FR-28 | AI provider choice + per-request config. | `aiConfig`, `SettingsModal`-style store, `lib/ai.ts` |
| FR-29 | Local LLM (Ollama) + cloud LLM (Gemini) + OpenAI-compatible. | `lib/ai.ts` |
| FR-30 | LLM fallbacks. | provider + storage fallbacks |
| FR-31 | Theming. | `ThemeProvider`, 7 CSS themes |
| FR-32 | 3D progress sphere. | `SphereCanvas` |
| FR-33 | Legal placeholder pages. | `/privacy`, `/terms` **[docs]** |
| FR-34 | About page. | `/about` |
| FR-35 | Security headers, CORS, rate limiting. | `middleware.ts`, `lib/security.ts` |
| FR-36 | JWT verification helper. | `verifyToken`, `getRequestAuth` |
| FR-37 | Non-production diagnostics. | `/api/debug`, `/api/test-simple` |
| FR-38 | Deployable. | Docker, Vercel, GCP, standalone |

### 7.2 Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Reliability | Works without LLM (fallback roadmap) and without MongoDB (local JSON). |
| NFR-02 | Reliability | Outbound timeouts; retries across Ollama models; no cached rejected promise. |
| NFR-03 | Performance | `compress`; image AVIF/WebP; webpack splitChunks; SWC minify; `reactStrictMode:false`; `standalone`. |
| NFR-04 | Performance | `force-dynamic` only where needed; static assets; localStorage for client state. |
| NFR-05 | Security | Secrets in env; `.env*` gitignored; no `X-Powered-By`; headers; CSP; CORS; rate limit; sanitize; file checks. |
| NFR-06 | Security | JWT verify; external auth; **documented limits** (§13). |
| NFR-07 | Portability | Node ≥18; Docker; Vercel; GCP; any OS. |
| NFR-08 | Maintainability | App Router; `@/*`; TS+JS; per-file `documentation/`; `.env.example`. |
| NFR-09 | Scalability | MongoDB; serverless `/tmp`; **documented in-memory rate-limit limit** (§13). |
| NFR-10 | Usability | Onboarding; defaults; reset; progress; theming; accessible-ish labels; `lang="en"`. |
| NFR-11 | Privacy | Local-first storage options; no built-in analytics **[README checklist: analytics TODO]**. |
| NFR-12 | i18n | UI strings English; `lang="en"`. |
| NFR-13 | Build | `npm run build` produces standalone; `npm start`. |

### 7.3 Explicitly NOT Implemented (honest gaps)

- No automated tests; no lint; no CI/CD; no formatter.
- No real billing/payments; **pricing UI is marketing only** **[marketing]**.
- No per-user isolation for planners/documents/notes in this app (see §13).
- No embeddings/vector DB; no OCR; no streaming responses; no real "reshuffling" engine.
- No real auth server in this repo; no session store; no password handling here.
- No Android/Windows packaging (roadmap **[docs]**); no native apps.
- No analytics/error monitoring (README TODO).
- No persistent server-side chat history (client localStorage only).
- `swcMinify`, `reactStrictMode`, empty `lib/constants.js`/`lib/utils.js`, `f1` naming, etc. (§13).

---

## 8. External Interfaces

### 8.1 UI Routes

| Route | Type | Purpose |
|---|---|---|
| `/` | client page | Marketing home |
| `/start` | client | Redirect to `/planner` or `/question` |
| `/question` | client | 10-step onboarding |
| `/Form` | client | Goal form |
| `/planner` | client | Main planner + chat |
| `/auth` | client | Login/signup (external API) |
| `/login`, `/signup` | redirect | → `/auth` (permanent) |
| `/about` | page | About |
| `/privacy` | page | Privacy placeholder **[docs]** |
| `/terms` | page | Terms placeholder **[docs]** |

### 8.2 Pages/Components Wiring

`/planner` uses `Header`, `Sidebar`, `Calendar`, `TaskList`, `Heatmap`, `ChatLayout`, `StudyResources`
(commented), themes; `ChatLayout` uses `ChatSidebar`, `ChatInput`, `MessageBubble`, `ModeToggle`,
`SphereCanvas`, `ChatHistoryManager`, `useAppStore`.

### 8.3 API Routes (exact)

**`POST /api/generate-planner`**
- Body: `{learningGoals*, actionPlans*, buildingProjects*, currentSkill, focusArea, field, duration,
  timeAllocation, productivityGoals, strengths, weaknesses, interests, aiConfig}`.
- `400` missing required. `200 {success, usedFallback, documentId, weekRhythm, curriculum, summary,
  formData}`. `500`. `user-id` header optional. Not rate-limited/secured.

**`GET /api/fetch-planner`**
- `200 {success, isDefault?, weekRhythm, curriculum, summary, formData, createdAt}`; never throws.
  `force-dynamic`.

**`POST /api/chat`**
- Body `{message*, mode?, focusedDocuments?, type?, aiConfig?}`. `400`. `429`. `500`.
- `200 {reply, raw, agent, webResults, results, mode, timestamp, rateLimit}`. `type=quiz` → `{reply,
  timestamp}`. Secured + CORS. Rate-limited. Auth commented out.

**`GET /api/agents`** → `{agents:[{id,name,description,color}]}`.
**`POST /api/agents`** body `{message*, agent?, documents?, context?, aiConfig?}` → `{…, agent,
intent, rateLimit}`; `400/429/500`. Rate-limited. Secured + CORS.

**`POST /api/agent/tutor`** `{message*, documents?, context?, aiConfig?}` → `{reply, sources?, type,
rateLimit}` + RAG. `400/429/500`.
**`POST /api/agent/quiz`** `{message*, questionType?(mcq|short|long|mixed), numQuestions?(1–20,def 5),
aiConfig?}` → `{reply, sources?, type, questionCount, questionType, rateLimit}`.
**`POST /api/agent/flashcard`** `{message*, numCards?(1–50,def 10), aiConfig?}` → `{reply, sources?,
type, cardCount, rateLimit}`.
**`POST /api/agent/summary`** `{message*, style?(brief|detailed|bullet|outline,def detailed),
aiConfig?}` → `{reply, sources?, type, style, rateLimit}`.
**`POST /api/agent/research`** `{message*, useWeb?, aiConfig?}` → `{reply, sources?, webResults?,
type, rateLimit}`.
**`POST /api/agent/general`** `{message*, context?, aiConfig?}` → `{reply, type, rateLimit}`.

**`GET /api/documents`** → `{documents}`.
**`POST /api/documents`** multipart `file` (pdf|txt|pptx ≤10MB) → `{document, chunkCount}`;
`400/422/429/500`.
**`DELETE /api/documents`** `{id}` → `{ok}`; `400/404/500`.
**`PUT /api/documents`** `{id, action:(toggle-focus|reindex)}` → `{ok, isFocused?}`; `400/404/500`.

**`GET /api/notes?date=…`** → `{note}`; `400`. **`POST /api/notes`** `{date, content}` →
`{success}`; `400/500`.

**`GET /api/debug`** (non-production) → Ollama + Mongo diagnostics; `404` prod.
**`POST /api/test-simple`** (non-production) → Ollama/Mongo/JSON tests; **inserts a test doc**;
`404` prod.

### 8.4 Middleware Behavior

(see §6.13) headers; CORS; auth filter; matcher; `OPTIONS` → `204`.

### 8.5 Environment Variables

| Variable | Required | Default / Notes |
|---|---|---|
| `MONGODB_URI` | No | unset → local JSON; placeholder rejected; `mongodb://localhost:27017` in debug routes |
| `MONGODB_DB` | No | `planify` |
| `GEMINI_API_KEY` | For Gemini | Google AI Studio key; `GEMINI` default model `gemini-flash-latest` |
| `NEXT_PUBLIC_API_URL` | For `/auth` | external auth base (`/users/login`,`/users/register`); **public to browser** |
| `OLLAMA_API_URL` | No | `http://localhost:11434`; public URL on serverless |
| `OLLAMA_MODEL` | No | `granite4.1:3b` |
| `OLLAMA_FALLBACK_MODEL` | No | `granite4.1:3b` |
| `JWT_SECRET` | Recommended | **code fallback exists** `planzio-dev-fallback-secret-do-not-use-in-prod` (§13) |
| `CORS_ORIGIN` | Recommended | `http://localhost:3000` (middleware); `localhost:3000/3001` (security.ts); comma list; `*`; hostname match |
| `NODE_ENV` | Auto | `production` disables debug routes |
| `VERCEL` | Auto | standalone off; `/tmp` storage; Gemini preference; localhost-Ollama skip; ephemeral FS |
| `NEXT_TELEMETRY_DISABLED` | No | `1` in app.yaml/Docker comments |
| `PORT` | No | `3000` |
| `HOSTNAME` | No | container |

**`.env.example`** ships empty secrets + `MONGODB_DB=planify`, `OLLAMA_API_URL=http://localhost:11434`,
`OLLAMA_MODEL=granite4.1:3b`, `OLLAMA_FALLBACK_MODEL=granite4.1:3b`, `CORS_ORIGIN=http://localhost:3000`.

### 8.6 Local Storage Keys (browser)

`ai-academic-store`; `bmi_5y_planner_state_v1`; `f1_chat_sessions`; `planner_theme`. **Note:**
`aiConfig.apiKey` is persisted in `ai-academic-store` (§13).

### 8.7 Styling / Theme Contract

`ThemeMode = light|dark|system`; planner theme `dark|light|ocean|forest|aurora|royal|cyber`;
`@/*` alias; `@/data/*.json` imports.

---

## 9. Data Model

### 9.1 MongoDB Collections

**`planners`**: `{_id, userId(string|"anonymous"), formData(object), generatedPlan{weekRhythm,
curriculum, summary}, createdAt(ISO), updatedAt(ISO)}` (+`_id` string `local_…` locally).
**`documents`**: `{id, name, subject, uploadDate(YYYY-MM-DD), size, isFocused, extractionStatus
(pending|processing|completed|failed), pageCount?}`.
**`documentChunks`**: `{docId, source, chunkIndex, content}`.
**`notes`**: `{_id: date, date, content, updatedAt}`.

### 9.2 TypeScript Types

`lib/types.ts`: `User{id,email?,name?,image?}`, `AuthSession{user,expires}`,
`ThemeMode=light|dark|system`, `Document{id,name,type,content?,createdAt,updatedAt}`,
`Message{id,role,content,createdAt}`, `Conversation{id,title,messages,createdAt,updatedAt}`.
`lib/security.ts`: `AuthUser{id,email,name?}`, `RequestAuth{user,token}`.
`lib/ai.ts`: `AIConfig`.
`lib/documentStorage.ts`: `StoredDocument`, `StoredChunk`, `DocumentIndex`.
`lib/chatHistoryManager.ts`: `ChatSession`.
`lib/agents.ts`: `Agent`, `AgentResponse`.
`app/api/agents`: `Agent`.

### 9.3 Planner Data Shape

```json
{
  "weekRhythm": { "0": "Review & Rest", "1": "Python Foundations", "2": "AI & Machine Learning",
                  "3": "Coding Practice", "4": "AI Practice", "5": "Project Build", "6": "Weekly Review" },
  "curriculum": { "<track>": ["week 1 … week 104"] },
  "summary": "string",
  "formData": { "…": "user answers" }
}
```

### 9.4 Local JSON Files (runtime + seed)

Seed/committed: `data/notes.json`, `data/planners.json`, `data/document_index.json`,
`data/f1_chunks.json`. Runtime fallbacks: `data/planners.local.json`, `data/document_index.json`,
`data/notes.json` (or `/tmp/planify/*` on Vercel/serverless).

### 9.5 Browser State (Zustand `AppStore`)

`session`, `isAuthenticated`, `theme`, `sidebarOpen`, `rightPanelOpen`, `commandPaletteOpen`,
`documents`, `selectedDocumentId`, `currentConversation`, `activeFeature`, `aiConfig`,
`plannerGenerated`, `isLoading`, `loadingMessage` + setters. Persisted subset:
`{theme, sidebarOpen, plannerGenerated, aiConfig}`.

---

## 10. Security

### 10.1 Implemented

- Secrets via **environment variables**; `.env`,`.env.local`,`.env*` **gitignored** (except
  `.env.example`); `.gcloudignore`; **no committed secrets**; `*.pem` ignored.
- **Security headers** everywhere via middleware; **CSP** + **Permissions-Policy** on secured APIs.
- **CORS** allowlist + preflight; credentials.
- **Rate limiting** 60/min/IP on AI/document routes.
- **JWT** verification helper; `auth_token`/Bearer; **first-pass** middleware filter.
- **Input sanitization**; length caps; **file type/size** checks; control-char strip; model/URL
  sanitization for LLM config; **placeholder Mongo credential** rejection.
- **No `X-Powered-By`**; production **disables** `/api/debug`,`/api/test-simple`; JWT fallback
  **warning**.
- Optional **external auth**; `JWT_SECRET`.

### 10.2 Known Security Caveats (see §13)

- In-memory rate limiter; no shared store.
- `/api/chat`, `/api/agent/*`, `/api/agents` are **public**; auth check commented out.
- `/api/generate-planner`, `/api/fetch-planner`, `/api/notes`, `/api/documents` **not** rate-limited
  in same way / not fully secured; `/api/documents` public by design.
- **No per-user data isolation** in app code.
- `PROTECTED_PREFIXES=['/api/planner']` — **no `/api/planner` route exists**; token **presence**,
  not verification, in middleware.
- `PUBLIC_API_PREFIXES` lists `/api/health` — **no `/api/health` route exists**.
- **JWT dev fallback secret** hard-coded; `JWT_SECRET` must be set in production.
- `aiConfig.apiKey` persisted in **browser localStorage**; sent to server per request; used for
  outbound LLM calls; `NEXT_PUBLIC_API_URL` public.
- **Gemini API key sent as URL query param** (`…:generateContent?key=…`); may appear in server logs.
- CSP includes `'unsafe-inline'`,`'unsafe-eval'`; connect-src limited list (Gemini host **not**
  included in CSP connect-src! see §13).
- `CORS_ORIGIN` hostname matching; `*` allowed; no origin → allowed.
- Hand-rolled PDF/PPTX parsing; zip bombs not addressed; no file virus scanning; no OCR sandbox.
- No CSRF token (relies on SameSite etc. external); no `__Host-` cookies; cookie flags external.
- `app/api/test-simple` inserts test data (dev only).

---

## 11. Deployment & Operations

### 11.1 Local Development

```bash
# 1) install (Node >= 18.17)
npm install                 # or: npm ci
# 2) configure
cp .env.example .env.local  # set MONGODB_URI, GEMINI_API_KEY, NEXT_PUBLIC_API_URL, JWT_SECRET, …
# 3) optional local AI
#    install Ollama; `ollama pull granite4.1:3b`; OLLAMA_API_URL=http://localhost:11434
# 4) run
npm run dev                 # http://localhost:3000
# 5) production
npm run build
npm start
```
**No DB required** (local JSON fallback). **No LLM required** for baseline planning.

### 11.2 GitHub

Repository pushed to **https://github.com/Sufiyan098/sufiyan-planner.git**, branch **`main`**,
initial commit **"Initial commit"**; 140 files; **`.env*`, `node_modules`, `.next`, `*.tsbuildinfo`,
`next-env.d.ts` excluded**; `.env.example` included; team **sin x**.

### 11.3 Vercel **[docs]**

- Import repo; **Root Directory** = folder with `package.json`; `npm ci` + `npm run build`; Next.js preset.
- Env: `GEMINI_API_KEY` (recommended; **local Ollama unreachable**), or public `OLLAMA_API_URL` +
  `OLLAMA_MODEL`, `MONGODB_URI`, `MONGODB_DB=planify`, `JWT_SECRET`, `CORS_ORIGIN` (your domain),
  `NEXT_PUBLIC_API_URL`; `NEXT_PUBLIC_API_URL` rebuild needed.
- `output` standalone disabled on `VERCEL`; storage → **`/tmp/planify` ephemeral** unless MongoDB;
  **use MongoDB for persistence**. No `test` script. `.env` **not** deployed.

### 11.4 Google Cloud **[docs]**

**Container image:** multi-stage `Dockerfile`; `node:18-alpine`; `npm ci`; `npm run build`;
non-root `nextjs`; `EXPOSE 3000`; `PORT=3000`; `CMD node server.js` (Next standalone);
`NODE_ENV=production`; `.gcloudignore`.
**Important layout caveat:** Dockerfile `COPY planify/package.json …` + `COPY planify .` expects a
**`planify/` subfolder in build context**; **this repo has `package.json` at root** (§13). Build from
parent dir or adjust paths.
- **Cloud Run (recommended):** `gcloud auth login`; `gcloud auth configure-docker`; build/tag/push
  to **Artifact Registry** (`us-central1-docker.pkg.dev/…`) or **GCR** (`gcr.io/…`); `gcloud run
  deploy … --platform managed --region us-central1 --allow-unauthenticated --port 3000
  --set-env-vars MONGODB_URI=…,GEMINI_API_KEY=…,JWT_SECRET=…,CORS_ORIGIN=…`; min 1 instance in
  `app.yaml`.
- **App Engine:** `app.yaml` `runtime: nodejs18`, `env: standard`, `entrypoint: npm start`,
  `automatic_scaling min1/max10`, `NODE_ENV=production`, `NEXT_TELEMETRY_DISABLED=1`; `gcloud app
  deploy`. **Caveat:** no `gcp-build`; ensure `.next` build runs before start (§13).
- **GKE/Compute Engine:** same image; k8s deployment; manual VM. Custom domains; logs; quotas;
  `gcloud run domain-mappings`. Cost notes **[docs]**.

### 11.5 Environment & Secrets

Set secrets in platform env (never commit `.env`); `CORS_ORIGIN` to deployed origin; `JWT_SECRET`
strong random; `NEXT_TELEMETRY_DISABLED=1`; `PORT`. Prisma? **No.** Migrations? **No.**

---

## 12. Testing & Quality

### 12.1 Current State (honest)

- **No automated tests** in repo (no `test` script; no Jest/Vitest/Playwright; no `__tests__`; no
  Cypress).
- **No lint script**; no ESLint config; no Prettier; no `typecheck` script. `strict:false`.
- **No CI/CD**; no `.github/workflows`.
- **Build** is the main check: `npm run build`. `tsc` isn't a project script.
- **Manual debug endpoints (non-production):** `/api/debug` (Ollama+Mongo diagnostics);
  `/api/test-simple` (Ollama/Mongo/JSON; inserts test doc).
- **Runtime fallbacks** are the resilience mechanism.
- **README production checklist** **[docs]**: done — production build; metadata/copy; legal pages;
  todo — analytics/error monitoring; app-store packaging.
- **Quality notes:** `reactStrictMode=false`; `swcMinify`; React18+React19-types mismatch; mixed
  JS/TS; `force-dynamic`; `try/catch` everywhere.

### 12.2 Suggested Verification

`npm ci && npm run build && npm start`; smoke `/`, `/start`, `/question`, `/planner`, `/api/fetch-planner`,
`/api/documents`, upload a PDF, `POST /api/chat`, `POST /api/agents`, `/api/agent/*`; test with and
without `GEMINI_API_KEY`, without `MONGODB_URI`, without Ollama; `CORS_ORIGIN`; `JWT_SECRET`.

---

## 13. Known Limitations, Gaps & Risks

1. **Naming inconsistency:** product called **Planify AI** (`app/layout`, README), **PlanZio**
   (`app/page.jsx`, `components/*`, CSS, `metadataBase https://planify.example.com`, `panzio`…),
   package `planify`, `README_DEPLOY`/`DEPLOYMENT_GUIDE` **Panzio/panzio-ai/panzio-repo**,
   `planzio-dev-fallback-secret…`, `ai-academic-store`, `f1_*`, `bmi_5y_planner_state_v1`. Team name
   for this doc: **sin x**.
2. **No per-user isolation:** `savePlanner(userId,…)` stores `userId`, but `fetchLatestPlanner`
   returns the **latest planner globally**; `documents`/`documentChunks`/`notes` are **not scoped**
   per user. Since auth isn't enforced on these routes, anyone can read/modify data.
3. **Auth is partial:** no auth server here; `/api/planner` protected prefix has **no route**; token
   **presence** not verification in middleware; `/api/chat`,`/api/agent/*`,`/api/agents` public
   (auth commented); `/api/generate-planner`,`/api/fetch-planner`,`/api/notes`,`/api/documents`
   not JWT-protected; `/api/health` listed but not implemented.
4. **JWT fallback secret** hard-coded `planzio-dev-fallback-secret-do-not-use-in-prod`; set
   `JWT_SECRET`.
5. **Rate limiting in-memory** per instance; resets; not shared (use Redis per code comment).
6. **Ephemeral storage:** local JSON not durable; Vercel `/tmp`; serverless multi-instance →
   **use MongoDB**. On serverless, `/api/agents` self-calls rely on `host`/`x-forwarded-proto`.
7. **LLM dependence & quality:** AI output may be malformed; JSON extraction heuristics; fallback
   roadmap is **always the 2-year Python + AI roadmap** regardless of chosen field/duration; small
   local models may produce weak results; `usedFallback` indicates; no streaming; no embeddings.
8. **"Study mode" is synthetic:** `formatStudyModeResponse` pads the real answer with placeholder
   `## Key Points • Point 1 • Point 2`, `## Examples See above content`, etc. — not actual
   structured analysis. **[implementation detail]**
9. **Study-mode / quiz extras:** quiz `difficulty` passed by UI is **ignored** by `/api/chat`;
   `quizType` ignored; `type='quiz'` output format is LLM-dependent; `mixed` default; `numQuestions`
   1–20 / `numCards` 1–50. `questionType=mcq|short|long|mixed` handling as coded.
10. **`reindex` is a no-op re-extraction:** only sets `extractionStatus=completed`.
11. **"Reindex" / `extractionStatus` / `pageCount`:** `pageCount` undefined server-side; client may
    set `chunkCount` or random; statuses partly cosmetic.
12. **Document scoping & content:** `subject` always `General`; no per-user docs; focused docs
    filtering relies on `docId`; retrieval not semantic; no OCR; PDF/PPTX parsing heuristic; min 40
    chars; 10 MB; no virus scan; `f1_chunks.json`/`f1_chat_sessions` legacy names; `data/f1_chunks.json`
    not wired into `documentStorage`.
13. **Chat history:** client-side only; `localStorage`; max 50; **first message not persisted**
    (`currentSessionId` used before it's set; `addMessageToSession` called only when
    `currentSessionId` truthy); `saveSession`…; no server sync. Also `addMessage` in Zustand
    store exists but chat uses local state.
14. **CSP** `connect-src` doesn't include `https://generativelanguage.googleapis.com` or arbitrary
    custom LLM bases; `script-src`/`style-src` `'unsafe-inline'`,`script-src 'unsafe-eval'`; CSP
    applied only on secured APIs, not in middleware (comment says no CSP in edge).
15. **CORS** `isOriginAllowed` can throw on invalid `allowed` URL (not fully guarded in
    `lib/security.ts`); middleware version guards; `*` allowed; no-origin allowed.
16. **Marketing ≠ implementation:** **pricing tiers** (Free $0 / Pro $12 / Academic $29) **no
    billing**; **stats** (1M+, 25K+, 500K+, 1M+, 2,500+) **not backed**; **"GPT-4o Powered Tutor"**
    badge while default is **Gemini/Ollama**; **"GPT-4o/Claude"** in pro pricing while custom is
    generic; **"cloud sync"/"data encryption"** claims vs actual; **"dynamic reshuffling by
    priority/deadlines"** — tasks are generated from curriculum, not rescheduled; **"context-aware
    tutoring… knows what you're working on in planner"** — chat gets `progress` for sphere; planner
    context not injected into chat prompts; **"Android/Windows packaging"** roadmap; **"command
    palette"** state exists, UI unclear; **`mode` study formatting**; `GithubProfileShowcase`,
    `StudyResources`, `CitationPanel`, `DocumentPanel`, `SettingsModal`, `UserProfileModal`, etc.
    **exist but may not be rendered**. **[marketing]**
17. **Placeholder content:** `metadataBase https://planify.example.com`, `https://planify.example.com`
    OG URL, privacy/terms placeholder **[docs]**, "Contact us", `@/data` etc.; `app/layout.jsx`
    trailing comment link; `app/api/test-simple` mojibake strings; `NEXT_PUBLIC_*` public.
18. **Auth page hard-depends** on `NEXT_PUBLIC_API_URL`; no fallback; `credentials:include`.
19. **Generate-planner required fields** mismatch between UIs (`/Form` requires more; API requires 3);
    `focusArea`/`currentSkill` value sets differ between `/Form` and `/question`.
20. **Duration vs 104-week roadmap:** UI allows 1/3/5/10 years (and `/Form` 1–5); curriculum always
    **104 entries**; progress total uses `duration*365*4`; `/planner` shows `duration` years; default
    fallback summary says 2-year.
21. **Track generation details:** `weekIndex` uses **today** as start for task generation;
    `startDate` for calendar uses `createdAt`; `START_DATE=today` in progress; not plan `createdAt`.
22. **React 18 runtime + React 19 types**; `@types/react@19.2.14`; `allowJs`, `strict:false`; TS
    errors may surface in editors.
23. **`Dockerfile` path assumption:** `COPY planify/...` + `COPY planify .` expects `planify/`
    subfolder; **this repo's `package.json` is at root**; `node:18-alpine` vs `>=18.17`.
24. **App Engine `app.yaml`** minimal; no `gcp-build`; `entrypoint npm start` assumes `.next` exists;
    `app.yaml` says `npm start` (`next start`, not standalone `node server.js`).
25. **GCP doc drift:** README_DEPLOY uses **Panzio** names; `README_DEPLOY` says no-Mongo → `/tmp`
    resets; `JWT_SECRET` etc.; `docker build -t panzio-ai`; Cloud Run service `panzio-ai`.
26. **`output standalone` + `npm start`:** `npm start` runs `next start`; Docker uses `node
    server.js`. `next.config.mjs` comment matches.
27. **No `app/api/planner`**, **no `app/api/health`** routes.
28. **`/api/test-simple`** dev-only but inserts data; **`/api/debug`** dev-only; `NODE_ENV`.
29. **Notes seeding:** `seedLegacyNotes` only when collection empty; local seed `data/notes.json`;
    `readLocalNotes` fallback `{...legacyNotes}`.
30. **Fetch-planner `normalizePlanner`** may reject legacy; returns default; `formData` default.
31. **`GET /api/documents`** returns all docs; no pagination; no search.
32. **`sanitizeString`** strips control chars but not HTML; React escapes output; LLM prompts
    **prompt-injection** risk from uploaded docs/messages not mitigated.
33. **`aiConfig` persisted** in localStorage incl. `apiKey`; `GET /api/agents`…; `NEXT_PUBLIC_API_URL`.
34. **No DB migrations; no indexes; no TTL; no backups.**
35. **`lib/constants.js` and `lib/utils.js` are empty.**
36. **No internationalization; no a11y audit; `X-XSS-Protection` legacy header.**
37. **No `LICENSE`.** (No license file present.)
38. **`skills-lock.json`, `.agents/skills/*`, `.gcloudignore`, `app.yaml`, `documentation/`** are
    committed; `.next`, `node_modules`, `tsconfig.tsbuildinfo`, `next-env.d.ts` ignored.
39. **`PORT`/`HOSTNAME`, `NEXT_TELEMETRY_DISABLED`, `VERCEL`** handled by platform; `dotenv` in APIs.
40. **Honest note on this document:** generated by reading source; **not a live security audit**;
    run your own tests before production.

---

## 14. Appendix

### 14.1 Complete File Inventory (committed, 140 files)

**Config/root:** `package.json`, `package-lock.json`, `next.config.mjs`, `middleware.ts`,
`jsconfig.json`, `tsconfig.json`, `tsconfig.tsbuildinfo`(ignored), `postcss.config.mjs`,
`.gitignore`, `.env`,`.env.local`,`.env.example` (`.env*` ignored except `.env.example`),
`.gcloudignore`, `app.yaml`, `Dockerfile`, `README.md`, `README_DEPLOY.md`, `DEPLOYMENT_GUIDE.md`,
`next-env.d.ts`(ignored), `skills-lock.json`, `SRD.md`.

**app/**: `layout.jsx`, `page.jsx`, `globals.css`, `home.css`, `start`, `(auth)/auth`, `Form`,
`question`, `planner`, `about`, `privacy`, `terms`, `api/*` (routes in §8.3).

**components/**: see §6.2.

**lib/**: `ai.ts`, `agents.ts`, `security.ts`, `storage.js`, `documentStorage.ts`, `mongodb.ts`,
`store.ts`, `types.ts`, `chatHistoryManager.ts`, `defaultPlanner.js`, `design-system.ts`,
`constants.js`(empty), `utils.js`(empty).

**data/**: `notes.json`, `planners.json`, `document_index.json`, `f1_chunks.json`.

**styles/Themes/**: `dark.css`,`light.css`,`ocean.css`,`forest.css`,`aurora.css`,`royal.css`,
`cyber.css`.

**public/**: `evolving_dream.mp3`, `images/*` (logos, icons, `hero-bg-shape.png`, `logo-dark.png`).

**documentation/**: `app-layout.md`, `app-page.md`, `app-planner.md`, `app-question.md`,
`lib-store.md`, `next.config.mjs.md`, `package.json.md`, `project-summary.md`, …

**.agents/skills/**: bundled agent skills (design, etc.).

### 14.2 localStorage / Session Summary

| Key | Content |
|---|---|
| `ai-academic-store` | Zustand persisted `{theme, sidebarOpen, plannerGenerated, aiConfig{provider,apiKey,baseUrl,model}}` |
| `bmi_5y_planner_state_v1` | `{done: {YYYY-MM-DD: {taskId: bool}}}` |
| `f1_chat_sessions` | `ChatSession[]` max 50 |
| `planner_theme` | one of 7 planner themes |

### 14.3 MongoDB Collections Summary

`planners`, `documents`, `documentChunks`, `notes`.

### 14.4 Default Roadmap Summary

`DEFAULT_PLANNER_SUMMARY`: "A complete 2-year Python + AI roadmap: Python foundations, computer
science, data tooling, machine learning, deep learning, NLP and LLMs, AI engineering, then a
capstone and career prep. Every week combines study, practice and a project milestone."

### 14.5 Quick Start Recap

```bash
npm ci
cp .env.example .env.local   # fill MONGODB_URI / GEMINI_API_KEY / NEXT_PUBLIC_API_URL / JWT_SECRET
npm run dev                  # dev
npm run build && npm start   # prod
```

### 14.6 Attribution

Product: **Planify AI** (a.k.a. PlanZio). Team: **sin x**. Built with Next.js, React, TypeScript,
Tailwind CSS, Framer Motion, Three.js, Zustand, MongoDB, Axios, jsonwebtoken, Gemini, Ollama,
OpenAI-compatible APIs, DuckDuckGo. Repository: `Sufiyan098/sufiyan-planner`.
Course/marketing scaffolding references a template link in `app/layout.jsx` **[note]**; no LICENSE.

---

*End of SRD — Planify AI — team **sin x**.*
