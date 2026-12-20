# lib/store.ts - Zustand Store Analysis

## Overview
The Zustand store manages global application state including authentication, theming, documents, chat, and AI configuration. It persists selected state to localStorage.

---

## Imports

```typescript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, AuthSession, ThemeMode, Document, Message, Conversation } from './types'
```

| Import | Source | Purpose |
|--------|--------|---------|
| **create** | zustand | Store factory |
| **persist** | zustand/middleware | localStorage persistence |
| **Types** | ./types | TypeScript interfaces |

---

## Store Interface

```typescript
interface AppStore {
  // Auth State
  session: AuthSession | null
  isAuthenticated: boolean
  setSession: (session: AuthSession | null) => void
  logout: () => void

  // Theme State
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void

  // Sidebar State
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  collapseSidebar: () => void
  expandSidebar: () => void

  // UI State
  rightPanelOpen: boolean
  setRightPanelOpen: (open: boolean) => void
  commandPaletteOpen: boolean
  setCommandPaletteOpen: (open: boolean) => void

  // Document State
  documents: Document[]
  selectedDocumentId: string | null
  setDocuments: (documents: Document[]) => void
  addDocument: (document: Document) => void
  removeDocument: (documentId: string) => void
  selectDocument: (documentId: string) => void

  // Chat State
  currentConversation: Conversation | null
  setCurrentConversation: (conversation: Conversation | null) => void
  addMessage: (message: Message) => void
  updateMessage: (messageId: string, updates: Partial<Message>) => void

  // Active feature (client-side navigation)
  activeFeature: string
  setActiveFeature: (feature: string) => void

  // AI Configuration State
  aiConfig: {
    provider: 'default' | 'custom' | 'ollama'
    apiKey: string
    baseUrl: string
    model: string
  }
  setAiConfig: (config: Partial<AppStore['aiConfig']>) => void

  // Planner State
  plannerGenerated: boolean
  setPlannerGenerated: (generated: boolean) => void

  // Loading States
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
  loadingMessage: string
  setLoadingMessage: (message: string) => void
}
```

---

## Store Implementation

```typescript
export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({

      // Auth
      session: null,
      isAuthenticated: false,
      setSession: (session) =>
        set({ session, isAuthenticated: !!session }),
      logout: () =>
        set({ session: null, isAuthenticated: false }),
```

### Auth State

| State | Initial | Type |
|-------|---------|------|
| **session** | `null` | `AuthSession \| null` |
| **isAuthenticated** | `false` | `boolean` |

**setSession**: Updates session and derived `isAuthenticated` boolean.

**logout**: Clears session and authentication status.

---

## Theme State

```typescript
      // Theme
      theme: 'dark',
      setTheme: (theme) => set({ theme }),
```

| State | Initial | Type | Values |
|-------|---------|------|--------|
| **theme** | `'dark'` | `'light' \| 'dark' \| 'system'` | 3 theme modes |

---

## Sidebar State

```typescript
      // Sidebar
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      collapseSidebar: () => set({ sidebarOpen: false }),
      expandSidebar: () => set({ sidebarOpen: true }),
```

| State | Initial | Type |
|-------|---------|------|
| **sidebarOpen** | `true` | `boolean` |

### Sidebar Methods

| Method | Action |
|--------|--------|
| **setSidebarOpen** | Toggle with boolean |
| **collapseSidebar** | Force close |
| **expandSidebar** | Force open |

---

## UI State

```typescript
      // UI
      rightPanelOpen: true,
      setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
      commandPaletteOpen: false,
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
```

| State | Initial | Purpose |
|-------|---------|---------|
| **rightPanelOpen** | `true` | Chat sidebar visibility |
| **commandPaletteOpen** | `false` | Command palette modal |

---

## Document State

```typescript
      // Documents
      documents: [],
      selectedDocumentId: null,
      setDocuments: (documents) => set({ documents }),
      addDocument: (document) =>
        set((state) => ({ documents: [...state.documents, document] })),
      removeDocument: (documentId) =>
        set((state) => ({
          documents: state.documents.filter((d) => d.id !== documentId),
        })),
      selectDocument: (documentId) => set({ selectedDocumentId: documentId }),
```

### Document State

| State | Initial | Type |
|-------|---------|------|
| **documents** | `[]` | `Document[]` |
| **selectedDocumentId** | `null` | `string \| null` |

### Document Methods

| Method | Parameters | Action |
|--------|------------|--------|
| **setDocuments** | `Document[]` | Replace all documents |
| **addDocument** | `Document` | Append to list |
| **removeDocument** | `documentId` | Filter out by ID |
| **selectDocument** | `documentId` | Set selected ID |

---

## Chat State

```typescript
      // Chat
      currentConversation: null,
      setCurrentConversation: (conversation) => set({ currentConversation: conversation }),
      addMessage: (message) =>
        set((state) => ({
          currentConversation: state.currentConversation
            ? {
                ...state.currentConversation,
                messages: [...state.currentConversation.messages, message],
              }
            : null,
        })),
      updateMessage: (messageId, updates) =>
        set((state) => ({
          currentConversation: state.currentConversation
            ? {
                ...state.currentConversation,
                messages: state.currentConversation.messages.map((m) =>
                  m.id === messageId ? { ...m, ...updates } : m
                ),
              }
            : null,
        })),
```

### Chat State

| State | Initial | Type |
|-------|---------|------|
| **currentConversation** | `null` | `Conversation \| null` |

### Chat Methods

| Method | Parameters | Action |
|--------|------------|--------|
| **setCurrentConversation** | `Conversation` | Replace conversation |
| **addMessage** | `Message` | Append to messages array |
| **updateMessage** | `messageId, Partial<Message>` | Merge updates to message |

---

## Active Feature

```typescript
      // Active feature
      activeFeature: 'chat',
      setActiveFeature: (feature) => set({ activeFeature: feature }),
```

**Purpose**: Track which feature/tab is currently active.

---

## AI Configuration

```typescript
      // AI Config
      aiConfig: {
        provider: 'default',
        apiKey: '',
        baseUrl: '',
        model: ''
      },
      setAiConfig: (config) => set((state) => ({ aiConfig: { ...state.aiConfig, ...config } })),
```

### AI Config Structure

```typescript
aiConfig: {
  provider: 'default' | 'custom' | 'ollama',
  apiKey: string,
  baseUrl: string,
  model: string
}
```

| Provider | API Type | Model Default |
|----------|---------|---------------|
| **default** | Ollama | gemma4:31b-cloud |
| **custom** | OpenAI-compatible | gpt-4o |
| **ollama** | Ollama | gemma4:31b-cloud |

---

## Planner State

```typescript
      // Planner
      plannerGenerated: false,
      setPlannerGenerated: (generated) => set({ plannerGenerated: generated }),
```

| State | Initial | Purpose |
|-------|---------|---------|
| **plannerGenerated** | `false` | Has user completed onboarding? |

---

## Loading States

```typescript
      // Loading
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),
      loadingMessage: '',
      setLoadingMessage: (message) => set({ loadingMessage: message }),
```

| State | Initial | Purpose |
|-------|---------|---------|
| **isLoading** | `false` | Global loading indicator |
| **loadingMessage** | `''` | Loading status text |

---

## Persistence Configuration

```typescript
    {
      name: 'ai-academic-store',
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        plannerGenerated: state.plannerGenerated,
        aiConfig: state.aiConfig,
      }),
    }
```

### Persistence Settings

| Key | Value | Persisted Data |
|-----|-------|----------------|
| **storage key** | `'ai-academic-store'` | localStorage key |
| **persisted fields** | `theme, sidebarOpen, plannerGenerated, aiConfig` | Only these fields |

### Why Only These Fields?

1. **theme**: User preference
2. **sidebarOpen**: UI state
3. **plannerGenerated**: Onboarding status
4. **aiConfig**: AI settings

**Excluded** (not persisted):
- `session`: Sensitive auth data
- `documents`: Large array, managed separately
- `currentConversation`: Chat state managed by ChatHistoryManager

---

## Usage Example

```typescript
import { useAppStore } from '@/lib/store'

function MyComponent() {
  const { theme, setTheme, aiConfig, setAiConfig } = useAppStore()
  
  // Use theme
  console.log(theme) // 'dark'
  
  // Update config
  setAiConfig({ provider: 'ollama', model: 'llama2' })
  
  // ...
}
```

---

## Summary

The Zustand store provides centralized state management with:

1. **Modular sections**: Auth, Theme, UI, Documents, Chat, AI Config, Planner
2. **Persistence**: Selected state saved to localStorage
3. **TypeScript**: Full type safety
4. **Immutability**: State updates always create new objects
5. **Middleware**: Zustand persist middleware for localStorage

### Key Design Patterns

| Pattern | Example |
|---------|---------|
| **Derived state** | `isAuthenticated: !!session` |
| **Batch updates** | `setAiConfig({ ... })` |
| **Functional updates** | `set(state => ({ ... }))` |
| **Partial updates** | `setAiConfig({ model: 'new' })` |

---

*This store is the single source of truth for client-side application state.*
