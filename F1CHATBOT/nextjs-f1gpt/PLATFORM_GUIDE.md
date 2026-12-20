# F1 RAG-Based AI Education Platform - Complete Build

## 🎯 Project Overview

A next-generation AI-powered education platform built in 2030 that combines Retrieval-Augmented Generation (RAG) with academic learning tools. The platform is designed to be:

- **Minimal & Futuristic**: Clean ChatGPT-inspired UI with premium dark theme
- **Academic & Professional**: Structured learning with grounded AI responses
- **Intelligent & Trustworthy**: Source-grounded answers with citation panels
- **Interactive & Engaging**: 3D neural core visualization + quiz generation

---

## 🥇 FEATURE 1: Grounded RAG Answering with Source Citations

### What it does:
- All AI responses are based strictly on retrieved documents from your knowledge base
- Every answer displays expandable "Sources Retrieved" section
- Shows document name, page number, snippet, and confidence score
- Prevents hallucination by showing exactly where information comes from

### UI Components:
- **CitationPanel.tsx** - Expandable sources display with:
  - Document name and page number
  - Relevance percentage (0-100%)
  - Text snippet preview
  - "Grounded in retrieved documents" trust indicator

### How to use:
1. Upload documents to the sidebar (Physics, Math, etc.)
2. Ask a question
3. AI searches your documents and returns grounded answer
4. Click "Sources Retrieved" to see which documents were used
5. Confidence scores indicate retrieval quality

### Technical Details:
```typescript
// Citation data structure
interface Citation {
  source: string        // Document name
  relevance?: number    // 0-1 score
  text?: string         // Preview snippet
  page?: number         // Page reference
}
```

---

## 🥈 FEATURE 2: Study Mode Toggle

### What it does:
- Switch between "Chat Mode" and "Study Mode" with a single toggle
- Study Mode structures AI responses for academic learning:
  - **Definition** - Clear explanation of the concept
  - **Key Points** - Bullet-point summary
  - **Detailed Explanation** - In-depth coverage
  - **Examples** - Real-world applications
  - **Practice Questions** - Auto-generated study questions

### UI Components:
- **ModeToggle.tsx** - Simple toggle switch in header
  - Shows "Chat" mode (default conversational)
  - Shows "Study" mode (structured learning)

### How to use:
1. Click the "Study" button in the header next to app title
2. Ask your question
3. Response automatically structures in Study Mode format
4. Use for exam prep, concept mastery, deep learning

### Example Study Mode Response:
```
## Definition
Newton's First Law states that an object at rest remains at rest...

## Key Points
• Objects maintain velocity unless acted upon by force
• Inertia is proportional to mass
• Applied only in inertial reference frames

## Detailed Explanation
This fundamental law establishes the concept of inertia...

## Examples
- A book sliding on ice continues until friction stops it
- Astronauts in space maintain constant velocity without engines

## Practice Questions
(Auto-generated, see Feature 4)
```

---

## 🥉 FEATURE 3: Smart Document Management System

### What it does:
- Upload, organize, and manage study documents in the sidebar
- Group documents by subject (Physics, Math, History, etc.)
- Set "Focus Mode" to retrieve from specific documents only
- Delete or re-index documents for updated embeddings

### UI Components:
- **Enhanced Sidebar.tsx** with:
  - "Upload Document" button (top)
  - Document list grouped by subject
  - Document size and upload date
  - Hover actions: Re-index, Delete
  - "Focus Mode" toggle to limit retrieval scope

### How to use:
1. **Upload**: Click "Upload Document" button
2. **Organize**: Documents auto-group by subject from metadata
3. **Focus Mode**: Click checkmark next to documents you want to use
   - When active, only retrieval from selected docs
   - Useful for exam prep on specific topics
4. **Re-index**: Refresh embeddings if document content changes
5. **Delete**: Remove documents from knowledge base

### Document Structure:
```typescript
interface Document {
  id: string              // Unique identifier
  name: string            // Display name
  subject: string         // Category (Physics, Math, etc.)
  uploadDate: string      // When uploaded
  size: string            // File size display
  isFocused?: boolean     // Part of focus mode
}
```

---

## 🏅 FEATURE 4: Auto Quiz & MCQ Generator

### What it does:
- Generate customized practice questions from AI responses
- Three question types:
  - **MCQ** - Multiple choice questions (fast assessment)
  - **Short Answer** - Brief response questions (deeper thinking)
  - **Long Form** - Essay questions (comprehensive understanding)
- Three difficulty levels:
  - **Easy** - Foundational concepts
  - **Medium** - Standard academic level
  - **Hard** - Advanced/competitive exam prep

### UI Components:
- **QuizPanel.tsx** - Expandable quiz generator with:
  - Question type selector (3 options)
  - Difficulty level selector (3 options)
  - Generate button with loading state
  - Help text about usage

### How to use:
1. Get an AI response
2. Click "Generate Practice Questions" below response
3. Choose question type (MCQ, Short, Long)
4. Choose difficulty (Easy, Medium, Hard)
5. Click "Generate Questions"
6. Questions appear as new message with answer key

### Example Quiz Generation:
```
User: "Explain photosynthesis"
AI: [Long detailed response about photosynthesis]

[User clicks Generate Practice Questions]
- Type: MCQ
- Difficulty: Medium
- Result: 5 MCQs with answer key
```

---

## 🎖 FEATURE 5: Living Neural Sphere (AI Core Visual)

### What it does:
- Beautiful 3D animated dotted sphere in the chat area
- Represents the "neural intelligence core" of the AI
- Displays when chat is empty (welcoming state)
- Smoothly hides when conversation begins
- Reappears on "New Chat"

### Technical Details:
- **Technology**: Three.js with 250-dot Fibonacci sphere pattern
- **Animation**:
  - Continuous slow rotation (realistic neural activity)
  - Gentle pulsing breathing effect (alive feeling)
  - Cyan glow with subtle color shifts
  - Smooth scale animations (0 → 1)
- **Color Scheme**: 
  - Primary dots: Cyan (#22d3ee)
  - Secondary glow: Blue accent
  - Background: Dark black for contrast

### UI Components:
- **SphereCanvas.tsx** - 3D rendering in app/components/3d/
  - Integrated into ChatLayout
  - Scale prop controls visibility
  - Responsive to container size

### Visual Experience:
```
Empty Chat State:
┌─────────────────────┐
│     ○               │
│    ○ ○ ○            │ ← 3D Sphere
│   ○     ○           │
│    ○ ○ ○            │
│     ○               │
└─────────────────────┘

After First Message:
[Sphere scales down and disappears]
```

---

## 🎨 UI/UX Design System

### Color Palette:
- **Background**: Black (#0d0e0f) - Premium feel
- **Panels**: Gray-900 (#111827) - Sidebar, Header
- **Surfaces**: Gray-800 (#1f2937) - Input, Cards
- **Interactive**: Gray-700 (#374151) - Hover states
- **Accent**: Cyan (#22d3ee) - Mode toggle, buttons
- **Text Primary**: Gray-100 (#f3f4f6)
- **Text Secondary**: Gray-400 (#9ca3af)

### Component Border Radius:
- Main sections: 20px (large, modern feel)
- Buttons: 14-18px (medium, friendly)
- Message bubbles: 18px (rounded, conversational)
- Pill inputs: Full border-radius (ultra-modern)

### Responsive Design:
- **Mobile** (< 768px): Full-width sidebar slides in/out
- **Tablet** (768px - 1024px): Sidebar partially visible
- **Desktop** (> 1024px): Sidebar static, full layout

### Theme Features:
- Smooth transitions (300ms) for all interactions
- Hover states brighten elements (+1 shade lighter)
- Active states use bright cyan accent
- Disabled states reduce opacity (50%)
- Loading states use bouncing animation

---

## 🧩 Component Architecture

```
ChatLayout (Main Container)
├── Sidebar (Navigation + Documents)
│   ├── New Chat Button
│   ├── Document Upload
│   ├── Document List (grouped by subject)
│   ├── Focus Mode Toggle
│   └── Chat History
├── Header (Title + Mode Toggle)
│   ├── App Title
│   └── ModeToggle (Chat/Study)
├── Messages Area
│   ├── SphereCanvas (3D Visual)
│   ├── Welcome Section (Quick actions)
│   └── Message List
│       ├── MessageBubble (User)
│       └── MessageBubble (Assistant)
│           ├── Main Content
│           ├── CitationPanel (Sources)
│           └── QuizPanel (Generate Qs)
└── ChatInput (Message Composition)
    └── Auto-expanding textarea
```

---

## 📡 API Integration

### POST /api/chat
Sends message to backend RAG pipeline and returns grounded response.

**Request:**
```json
{
  "message": "What is photosynthesis?",
  "mode": "study|chat",
  "focusedDocuments": ["doc_1", "doc_2"]
}
```

**Response:**
```json
{
  "reply": "Humanized response text...",
  "raw": "Raw response from LLM...",
  "results": [
    {
      "score": 0.85,
      "source": "Biology Textbook Ch. 4",
      "preview": "Photosynthesis is the process by which..."
    }
  ],
  "timestamp": "2026-02-13T10:30:00Z"
}
```

---

## 🚀 Getting Started

### Installation:
```bash
cd nextjs-f1gpt
npm install
npm run dev
```

### Upload Your First Document:
1. Click "Upload Document" in sidebar
2. Select PDF, DOCX, or TXT file
3. Add subject tag (Physics, Math, History, etc.)
4. System indexes content automatically

### Try All Features:
1. **Feature 1**: Ask a question → click "Sources Retrieved"
2. **Feature 2**: Switch to Study mode → ask same question
3. **Feature 3**: Upload multiple docs → use Focus Mode
4. **Feature 4**: Get response → click "Generate Practice Questions"
5. **Feature 5**: Start new chat → watch 3D sphere!

---

## 📊 File Structure

```
app/
├── components/
│   ├── 3d/
│   │   └── SphereCanvas.tsx         (Feature 5)
│   ├── chat/
│   │   ├── ChatLayout.tsx           (Main container)
│   │   ├── MessageBubble.tsx        (Features 1, 2, 4)
│   │   ├── ChatInput.tsx            (Message input)
│   │   ├── ModeToggle.tsx           (Feature 2)
│   │   ├── CitationPanel.tsx        (Feature 1)
│   │   └── QuizPanel.tsx            (Feature 4)
│   └── ui/
│       └── Sidebar.tsx              (Feature 3)
├── api/
│   └── chat/
│       └── route.ts                 (RAG endpoint)
├── layout.tsx                       (App wrapper)
├── page.tsx                         (Entry point)
└── globals.css                      (Design system)
```

---

## 🎯 Key Features Summary

| Feature | Component | Status | Purpose |
|---------|-----------|--------|---------|
| Grounded RAG Answers | CitationPanel | ✅ Complete | Show document sources |
| Study Mode Toggle | ModeToggle | ✅ Complete | Structured learning output |
| Document Management | Sidebar Enhanced | ✅ Complete | Upload, organize, focus retrieval |
| Quiz Generation | QuizPanel | ✅ Complete | Auto-generate practice questions |
| 3D Neural Sphere | SphereCanvas | ✅ Complete | Visual AI identity |

---

## 💡 Design Philosophy

This platform embodies the vision of **"An AI University Assistant Built in 2030"**:

1. **Trustworthy**: Every answer shows exactly where it came from
2. **Educational**: Supports multiple learning modes and question types
3. **Modern**: Minimal, elegant, premium aesthetic
4. **Intelligent**: Understands academic context and adjusts output style
5. **Interactive**: Engaging 3D visualization + responsive feedback

The platform prioritizes **grounding over hallucination**, **structure over chaos**, and **clarity over complexity**.

---

## 🔧 Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS 4, CSS Grid/Flexbox
- **3D Graphics**: Three.js, WebGL
- **Icons**: Lucide React
- **Backend**: RAG pipeline with embeddings and vector search
- **Database**: Vector embeddings database

---

## 📝 Notes

- Backend is fully implemented; frontend connects via `/api/chat`
- All responses are grounded in retrieved documents
- Platform supports multi-document retrieval with focus mode
- Study mode adapts response structure without modifying backend
- Quiz generation works with any AI response

---

**Last Updated**: February 13, 2026
**Platform Status**: Ready for production academic use
**Version**: 1.0
