# PLANZIO AI - Project Summary

## What is PlanZio?

**PlanZio AI** is an AI-powered academic planning and learning platform that transforms goals, routines, and ambitions into actionable, personalized study plans. It leverages advanced RAG (Retrieval-Augmented Generation) technology, multi-agent AI architecture, and a modern web interface to provide students with an intelligent study companion.

---

## Core Features

### 1. AI-Powered Smart Planner
- **Dynamic Schedule Generation**: AI creates personalized weekly rhythms based on user goals, skill level, and focus areas
- **Task Management**: Daily tasks auto-generated from curriculum topics
- **Progress Tracking**: Visual heatmaps and progress bars show completion over 1-5 year plans
- **Adaptive Planning**: When life happens, the planner reshuffles tasks based on priority

### 2. Document-Grounded AI (RAG)
- **Upload Support**: PDF, TXT, PPTX files
- **Text Extraction**: Automated extraction from documents
- **TF-IDF Search**: Document chunks indexed and searched using TF-IDF vector similarity
- **Context-Aware Responses**: AI answers questions based on user's uploaded materials with citations

### 3. Multi-Agent AI System
- **Orchestrator Agent**: Routes requests to specialist agents
- **Tutor Agent**: Explains concepts with examples and analogies
- **Quiz Master**: Generates practice questions (MCQ, short answer, long-form)
- **Flashcard Creator**: Generates study cards for spaced repetition
- **Summarizer**: Creates document summaries in multiple styles
- **Research Assistant**: Finds information from documents and web search

### 4. Interactive Chat Interface
- **Dual Modes**: Chat mode (conversational) and Study mode (structured explanations)
- **3D Animated Sphere**: Visual element powered by Three.js
- **Session Persistence**: Chat history saved to localStorage
- **Agent Selection**: Users can manually select or use auto-detect

### 5. Question Flow Onboarding
- **10-Step Questionnaire**: Collects user goals, skill level, focus area, etc.
- **AI Plan Generation**: Ollama API generates personalized curriculum
- **Fallback System**: If AI fails, creates personalized fallback plan

---

## Technology Stack

### Frontend
- **Next.js 14** (React framework with App Router)
- **React 18** (UI library)
- **Tailwind CSS 4** (Styling)
- **Framer Motion** (Animations)
- **Zustand** (State management)
- **Three.js** (3D graphics for the animated sphere)
- **Lucide React** & **React Icons** (Icon libraries)

### Backend APIs
- **Next.js API Routes** (Serverless functions)
- **Ollama API** (Local LLM inference - gemma4:31b-cloud default)
- **Custom AI Integration** (OpenAI-compatible endpoint support)

### Data Storage
- **localStorage** (Client-side persistence for tasks, sessions, preferences)
- **JSON Files** (Server-side storage for planners, documents, notes)

---

## Project Structure

```
planify/
├── app/                        # Next.js App Router
│   ├── (auth)/auth/           # Authentication pages
│   ├── Form/                  # Quick goal form
│   ├── about/                 # About page
│   ├── api/                   # API routes
│   │   ├── agent/             # Multi-agent endpoints
│   │   ├── chat/              # Main chat API
│   │   ├── documents/         # Document upload API
│   │   ├── fetch-planner/     # Get saved planner
│   │   ├── generate-planner/   # Create new planner
│   │   └── notes/             # Notes API
│   ├── planner/               # Main planner page
│   ├── question/              # Onboarding flow
│   ├── start/                 # Redirect logic
│   ├── globals.css            # Global styles
│   ├── home.css               # Home page styles
│   ├── layout.jsx             # Root layout
│   └── page.jsx               # Landing page
│
├── components/                # React components
│   ├── 3d/                    # Three.js components
│   ├── Chat/                  # Chat interface components
│   ├── Home/                  # Home page components
│   ├── Layout/                # Layout components
│   ├── Planner/               # Planner components
│   └── ui/                    # Reusable UI components
│
├── lib/                       # Utilities and logic
│   ├── ai.ts                  # AI completion wrapper
│   ├── chatHistoryManager.ts  # Session persistence
│   ├── constants.js           # App constants
│   ├── design-system.ts      # Design tokens
│   ├── storage.js            # File-based storage
│   ├── store.ts             # Zustand store
│   ├── types.ts             # TypeScript interfaces
│   └── utils.js             # Utility functions
│
└── public/                    # Static assets
    ├── images/               # PNG/SVG images
    └── evolving_dream.mp3    # Audio file
```

---

## How the Planner Works

### 1. Onboarding (Question Flow)
User completes a 10-question form covering:
- Learning goals
- Action plans
- Building projects
- Current skill level
- Focus area
- Productivity goals
- Time allocation
- Plan duration
- Strengths & weaknesses

### 2. AI Plan Generation
The `/api/generate-planner` endpoint:
1. Creates a prompt with user profile data
2. Calls Ollama API with the prompt
3. Receives JSON with `weekRhythm` and `curriculum`
4. Validates response structure
5. Falls back to template-based personalization if AI fails
6. Saves to `data/planners.json`

### 3. Week Rhythm Structure
```json
{
  "0": "Review & Plan",
  "1": "Python Study",
  "2": "Python Practice",
  "3": "Python Study",
  "4": "Python Practice",
  "5": "Web App Work",
  "6": "Weekly Review"
}
```

### 4. Curriculum Topics
Each track (day type) has 12 weekly topics that cycle:
```json
{
  "Python Study": [
    "Learn Python - basics",
    "Understand Python concepts",
    "Study Python advanced topics",
    ...
  ]
}
```

### 5. Daily Task Generation
Tasks are dynamically generated based on:
- Selected date
- Day of week (determines track)
- Week index (determines curriculum topic)
- User's form data (personalization)

4 tasks per day: LEARN, DO, BUILD, REVIEW

---

## Multi-Agent Architecture

### Orchestrator Flow
```
User Message → /api/agents
                    ↓
            Intent Detection
            (Keyword + LLM)
                    ↓
         ┌─────────┼─────────┐
         ↓         ↓         ↓
      Tutor    Quiz    Flashcard
         ↓         ↓         ↓
      /api/agent/tutor    /api/agent/quiz
         ↓         ↓         ↓
      Document Search (TF-IDF)
                    ↓
            AI Completion (Ollama)
                    ↓
         Formatted Response + Sources
```

### Agent Specialization

| Agent | Purpose | Endpoint | Key Features |
|-------|---------|----------|--------------|
| **Tutor** | Teaching | `/api/agent/tutor` | Definitions, examples, practice questions |
| **Quiz Master** | Testing | `/api/agent/quiz` | MCQ, short, long-form questions |
| **Flashcard** | Memorization | `/api/agent/flashcard` | Q&A format, spaced repetition |
| **Summarizer** | Overview | `/api/agent/summary` | Brief, detailed, bullet, outline styles |
| **Research** | Discovery | `/api/agent/research` | Document + web search |
| **General** | Fallback | `/api/agent/general` | Conversational responses |

### Intent Detection
- **Keyword Matching**: Fast classification using agent-specific keywords
- **LLM Classification**: When keyword score < 2, uses AI to determine intent
- **Keyword Examples**:
  - `tutor`: "explain", "what is", "teach"
  - `quiz`: "quiz", "question", "test"
  - `flashcard`: "flashcard", "memory", "memorize"

---

## RAG (Retrieval-Augmented Generation) Pipeline

### Document Upload Flow
```
User uploads PDF/TXT/PPTX
        ↓
  /api/documents (POST)
        ↓
  Extract text based on file type
  ├── PDF: Stream extraction + zlib decompression
  ├── TXT: Direct read
  └── PPTX: ZIP + XML parsing
        ↓
  Split into chunks (1200 chars, 200 overlap)
        ↓
  Save to document_index.json
  {
    documents: [{ id, name, subject, size, ... }],
    chunks: [{ docId, source, chunkIndex, content }]
  }
```

### Query Flow
```
User asks question
        ↓
  /api/chat (POST)
        ↓
  Read document_index.json
        ↓
  Build TF-IDF vectors from chunks
        ↓
  Search corpus (TF-IDF similarity + keyword overlap)
        ↓
  Combine top 4 relevant chunks as context
        ↓
  Build prompt with context
        ↓
  Ollama API completion
        ↓
  Humanize response + attach sources
        ↓
  Return { reply, sources, mode }
```

### TF-IDF Algorithm
1. **Tokenize**: Lowercase, remove special chars, split by whitespace
2. **TF (Term Frequency)**: Count occurrences per document
3. **DF (Document Frequency)**: How many docs contain each term
4. **IDF**: `log(1 + N/df)` - rare terms weighted higher
5. **Vector**: `tf * idf` for each term
6. **Cosine Similarity**: `dot(q, d) / (norm(q) * norm(d))`

---

## State Management (Zustand)

### Store Structure
```typescript
interface AppStore {
  // Auth
  session: AuthSession | null
  isAuthenticated: boolean
  
  // Theme
  theme: 'light' | 'dark' | 'system'
  
  // UI
  sidebarOpen: boolean
  rightPanelOpen: boolean
  
  // Documents
  documents: Document[]
  selectedDocumentId: string | null
  
  // Chat
  currentConversation: Conversation | null
  
  // AI Config
  aiConfig: {
    provider: 'default' | 'custom' | 'ollama'
    apiKey: string
    baseUrl: string
    model: string
  }
  
  // Planner
  plannerGenerated: boolean
}
```

### Persistence
- Zustand with `persist` middleware
- Stored in localStorage as `ai-academic-store`
- Persisted: theme, sidebarOpen, plannerGenerated, aiConfig

---

## Chat History Persistence

### ChatHistoryManager
- Saves to localStorage as `f1_chat_sessions`
- Max 50 sessions (auto-trimmed)
- Session structure:
  ```typescript
  {
    id: string
    title: string (first 50 chars of first message)
    createdAt: ISO string
    updatedAt: ISO string
    mode: 'chat' | 'study'
    messages: Array<{
      id: string
      content: string
      role: 'user' | 'assistant'
      sources?: Array<{ source, relevance, text }>
      timestamp: string
    }>
  }
  ```

---

## API Endpoints Summary

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/generate-planner` | POST | Create personalized study plan |
| `/api/fetch-planner` | GET | Retrieve latest saved planner |
| `/api/chat` | POST | Main chat endpoint with RAG |
| `/api/agents` | POST/GET | Orchestrator + agent list |
| `/api/documents` | GET/POST/DELETE/PUT | Document management |
| `/api/notes` | GET/POST | Daily notes storage |
| `/api/agent/tutor` | POST | Tutor explanations |
| `/api/agent/quiz` | POST | Quiz generation |
| `/api/agent/flashcard` | POST | Flashcard creation |
| `/api/agent/summary` | POST | Document summarization |
| `/api/agent/research` | POST | Research assistance |
| `/api/agent/general` | POST | General chat |

---

## Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `OLLAMA_API_URL` | `http://localhost:11434` | Ollama server address |
| `OLLAMA_MODEL` | `gemma4:31b-cloud` | Default Ollama model |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` | Backend API URL |

---

## Design System

### Color Palette
- **Primary**: `#A93E17` (Orange-brown)
- **Secondary**: `#15399A` (Deep blue)
- **Accent**: `#22d3ee` (Cyan)
- **Background**: `#060606` (Near black)
- **Success**: `#10b981` (Green)
- **Warning**: `#f59e0b` (Amber)
- **Error**: `#ef4444` (Red)

### Typography
- **Font**: Manrope (Google Fonts)
- **Fallback**: sans-serif

### Glass Effects
```css
.glass-card {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.37);
}
```

---

## Key Mechanisms Explained

### 1. How AI Plan Generation Works
1. User submits form data (10 fields)
2. System builds a detailed prompt with user profile
3. Prompt instructs AI to return JSON with specific structure
4. AI returns JSON (or system falls back to template)
5. Plan is saved to `data/planners.json`
6. User is redirected to `/planner` with their data

### 2. How Task Generation Works
1. User selects a date on the calendar
2. System calculates day of week (0-6)
3. Week rhythm maps day → track (e.g., "Python Study")
4. System calculates week index from start date
5. Curriculum topic = modules[weekIndex % 12]
6. 4 tasks are generated: LEARN, DO, BUILD, REVIEW
7. Tasks are personalized based on user's form data

### 3. How RAG Document Search Works
1. User uploads document → chunks stored with source
2. User asks question → query tokenized
3. TF-IDF vectors built for all chunks
4. Query vector compared to chunk vectors
5. Top 4 chunks combined as context
6. AI receives context + question
7. Response generated with citations

### 4. How Multi-Agent Routing Works
1. User message received
2. Keyword matching scores each agent
3. If score ≥ 2, top agent selected
4. Otherwise, LLM classifies the intent
5. Request routed to specialist endpoint
6. Fallback to general if agent fails
7. Response returned with agent info

---

## Future Enhancements (Hypothetical)

1. **Cloud Sync**: MongoDB integration for cross-device sync
2. **Real-time Collaboration**: Multiplayer study sessions
3. **Advanced RAG**: Vector embeddings (OpenAI embeddings)
4. **More Agents**: Writing assistant, code reviewer
5. **Analytics Dashboard**: Learning insights and recommendations
6. **Mobile App**: React Native for iOS/Android
7. **Social Features**: Study groups, leaderboards

---

## Credits

- **Founder & Lead Engineer**: Sufiyan
- **AI Collaboration**: AI Assistant
- **Framework**: Next.js, React, Tailwind CSS
- **AI Provider**: Ollama (Local LLM)
- **3D Graphics**: Three.js

---

*This document was auto-generated for codebase documentation purposes.*
