# package.json - Detailed Analysis

## Overview
This file defines the project dependencies, scripts, and metadata for the PlanZio Next.js application.

---

## Field-by-Field Breakdown

```json
{
  "name": "planify",
  "version": "0.1.0",
  "private": true,
```

### Project Identity
- **name**: "planify" - The project identifier
- **version**: "0.1.0" - Semantic versioning (initial release)
- **private**: true - Prevents accidental publishing to npm

---

## Scripts Section

```json
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
```

### Available Commands

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `next dev` | Start development server with hot reload |
| `build` | `next build` | Create production build |
| `start` | `next start` | Start production server |

---

## Dependencies Section

```json
  "dependencies": {
    "adm-zip": "^0.5.16",
    "axios": "^1.6.0",
    "dotenv": "^16.0.0",
    "framer-motion": "^12.23.24",
    "lucide-react": "^0.294.0",
    "mongodb": "^6.3.0",
    "next": "^14.2.5",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-icons": "^5.5.0",
    "three": "^0.183.2",
    "zustand": "^5.0.12"
  },
```

### Dependency Explanations

#### Core Framework
| Package | Version | Purpose |
|---------|---------|---------|
| **next** | ^14.2.5 | React framework with App Router, server components |
| **react** | ^18.2.0 | UI library |
| **react-dom** | ^18.2.0 | DOM-specific React methods |

#### AI & APIs
| Package | Version | Purpose |
|---------|---------|---------|
| **axios** | ^1.6.0 | HTTP client for Ollama/OpenAI API calls |
| **dotenv** | ^16.0.0 | Environment variable loading |
| **mongodb** | ^6.3.0 | MongoDB driver (for future cloud sync) |

#### UI & Animations
| Package | Version | Purpose |
|---------|---------|---------|
| **framer-motion** | ^12.23.24 | Animation library for React |
| **lucide-react** | ^0.294.0 | Icon library |
| **react-icons** | ^5.5.0 | Additional icon sets (FontAwesome, etc.) |
| **three** | ^0.183.2 | 3D graphics for the animated sphere |
| **zustand** | ^5.0.12 | Lightweight state management |

#### File Processing
| Package | Version | Purpose |
|---------|---------|---------|
| **adm-zip** | ^0.5.16 | ZIP file handling for PPTX extraction |

---

## Dev Dependencies Section

```json
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/react": "19.2.14",
    "tailwindcss": "^4"
  }
}
```

### Dev Dependency Explanations

| Package | Version | Purpose |
|---------|---------|---------|
| **tailwindcss** | ^4 | Utility-first CSS framework |
| **@tailwindcss/postcss** | ^4 | PostCSS plugin for Tailwind |
| **@types/react** | 19.2.14 | TypeScript type definitions for React |

---

## Key Architecture Decisions

### 1. Why Next.js 14?
- **App Router**: Modern React Server Components
- **API Routes**: Backend logic without separate server
- **Optimized Build**: SWC minification
- **Image Optimization**: Built-in image handling

### 2. Why Zustand over Redux?
- **Simplicity**: Less boilerplate than Redux
- **Performance**:atomic state updates
- **Persistence**: Easy middleware integration for localStorage
- **Size**: Lighter than Redux Toolkit

### 3. Why Three.js for Sphere?
- **WebGL**: Hardware-accelerated 3D
- **Lightweight**: Smaller than other 3D libraries
- **React Integration**: Easy to use with useRef hooks

### 4. Why Tailwind CSS 4?
- **Latest Version**: Hot module replacement for CSS
- **Performance**: Zero runtime overhead
- **Consistency**: Design system tokens

---

## Dependency Installation Notes

When running `npm install`, all dependencies from both `dependencies` and `devDependencies` (for development) are installed.

The `node_modules` directory contains all resolved packages with their own dependencies in a nested structure.

---

## Version Compatibility Notes

### React 18.2.0
- Concurrent features enabled
- Strict Mode supported
- Server Components compatible

### Next.js 14.2.5
- Partial Prerendering (PPR) stable
- Server Actions optimized
- Turbopack in beta

### Zustand 5.0.12
- Middleware improvements
- TypeScript-first design
- React 18+ support

---

## Future Dependency Considerations

Potential additions:
- **@langchain/community**: RAG chain utilities
- **langchain**: Advanced LLM orchestration
- **@pinecone-nodejs**: Vector database for embeddings
- **next-auth**: Authentication
- **prisma**: Database ORM

---

*This file is crucial for understanding the project's technical foundation and dependencies.*
