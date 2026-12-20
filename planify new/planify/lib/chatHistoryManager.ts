// Chat History Manager - Persistent storage for conversations
// Stores complete conversation state in localStorage

export interface ChatSession {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  mode: 'chat' | 'study'
  messages: {
    id: string
    content: string
    role: 'user' | 'assistant'
    sources?: Array<{
      source: string
      relevance?: number
      text?: string
      page?: number
    }>
    timestamp: string
  }[]
}

const STORAGE_KEY = 'f1_chat_sessions'
const MAX_SESSIONS = 50

export class ChatHistoryManager {
  /**
   * Get all chat sessions
   */
  static getAllSessions(): ChatSession[] {
    try {
      if (typeof window === 'undefined') return []
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Failed to load sessions:', error)
      return []
    }
  }

  /**
   * Get a specific session by ID
   */
  static getSession(id: string): ChatSession | null {
    try {
      const sessions = this.getAllSessions()
      return sessions.find((s) => s.id === id) || null
    } catch (error) {
      console.error('Failed to get session:', error)
      return null
    }
  }

  /**
   * Create a new chat session
   */
  static createSession(
    firstUserMessage: string,
    mode: 'chat' | 'study' = 'chat'
  ): ChatSession {
    const now = new Date().toISOString()
    const sessions = this.getAllSessions()

    // Generate title from first message (first 50 chars)
    const title =
      firstUserMessage.substring(0, 50) +
      (firstUserMessage.length > 50 ? '...' : '')

    const newSession: ChatSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      createdAt: now,
      updatedAt: now,
      mode,
      messages: [],
    }

    // Add new session and keep only last MAX_SESSIONS
    const updatedSessions = [newSession, ...sessions].slice(0, MAX_SESSIONS)
    this.saveSessions(updatedSessions)

    return newSession
  }

  /**
   * Save or update a session
   */
  static saveSession(session: ChatSession): void {
    try {
      const sessions = this.getAllSessions()
      const existingIndex = sessions.findIndex((s) => s.id === session.id)

      const updatedSession = {
        ...session,
        updatedAt: new Date().toISOString(),
      }

      if (existingIndex >= 0) {
        sessions[existingIndex] = updatedSession
      } else {
        sessions.unshift(updatedSession)
      }

      // Keep only last MAX_SESSIONS
      const trimmedSessions = sessions.slice(0, MAX_SESSIONS)
      this.saveSessions(trimmedSessions)
    } catch (error) {
      console.error('Failed to save session:', error)
    }
  }

  /**
   * Delete a session
   */
  static deleteSession(id: string): void {
    try {
      const sessions = this.getAllSessions()
      const filtered = sessions.filter((s) => s.id !== id)
      this.saveSessions(filtered)
    } catch (error) {
      console.error('Failed to delete session:', error)
    }
  }

  /**
   * Add a message to a session
   */
  static addMessageToSession(
    sessionId: string,
    message: {
      id: string
      content: string
      role: 'user' | 'assistant'
      sources?: Array<{
        source: string
        relevance?: number
        text?: string
        page?: number
      }>
      timestamp: Date
    }
  ): void {
    try {
      const session = this.getSession(sessionId)
      if (!session) return

      session.messages.push({
        ...message,
        timestamp: message.timestamp.toISOString(),
      })

      this.saveSession(session)
    } catch (error) {
      console.error('Failed to add message:', error)
    }
  }

  /**
   * Get recent sessions (ordered by updatedAt)
   */
  static getRecentSessions(limit: number = 10): ChatSession[] {
    try {
      return this.getAllSessions()
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
        .slice(0, limit)
    } catch (error) {
      console.error('Failed to get recent sessions:', error)
      return []
    }
  }

  /**
   * Format date for display
   */
  static formatDate(dateString: string): string {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    if (diffDays < 30) return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
  }

  /**
   * Clear all sessions (careful!)
   */
  static clearAll(): void {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch (error) {
      console.error('Failed to clear sessions:', error)
    }
  }

  /**
   * Private: Save sessions to localStorage
   */
  private static saveSessions(sessions: ChatSession[]): void {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
      }
    } catch (error) {
      console.error('Failed to save sessions:', error)
    }
  }
}
