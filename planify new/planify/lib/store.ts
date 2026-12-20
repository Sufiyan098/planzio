import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, AuthSession, ThemeMode, Document, Message, Conversation } from './types'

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
    provider: 'default' | 'custom' | 'ollama' | 'gemini'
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

      // Theme
      theme: 'dark',
      setTheme: (theme) => set({ theme }),

      // Sidebar
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      collapseSidebar: () => set({ sidebarOpen: false }),
      expandSidebar: () => set({ sidebarOpen: true }),

      // UI
      rightPanelOpen: true,
      setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
      commandPaletteOpen: false,
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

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

      // Active feature
      activeFeature: 'chat',
      setActiveFeature: (feature) => set({ activeFeature: feature }),

      // AI Config
      aiConfig: {
        provider: 'default',
        apiKey: '',
        baseUrl: '',
        model: ''
      },
      setAiConfig: (config) => set((state) => ({ aiConfig: { ...state.aiConfig, ...config } })),

      // Planner
      plannerGenerated: false,
      setPlannerGenerated: (generated) => set({ plannerGenerated: generated }),

      // Loading
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),
      loadingMessage: '',
      setLoadingMessage: (message) => set({ loadingMessage: message }),
    }),
    {
      name: 'ai-academic-store',
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
        plannerGenerated: state.plannerGenerated,
        aiConfig: state.aiConfig,
      }),
    }
  )
)
