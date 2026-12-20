'use client'

import { useState, useRef, useEffect } from 'react'
import SphereCanvas from '@/app/components/3d/SphereCanvas'
import MessageBubble from '@/app/components/chat/MessageBubble'
import ChatInput from '@/app/components/chat/ChatInput'
import ModeToggle from '@/app/components/chat/ModeToggle'
import Sidebar from '@/app/components/ui/Sidebar'
import { ChatHistoryManager, ChatSession } from '@/lib/chatHistoryManager'

interface SearchResult {
  score: number;
  source: string;
  preview?: string;
  text?: string;
}

interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  sources?: Array<{ source: string; relevance?: number; text?: string; page?: number }>
  timestamp: Date
}

interface Document {
  id: string
  name: string
  subject: string
  uploadDate: string
  size: string
  isFocused?: boolean
  extractionStatus?: 'pending' | 'processing' | 'completed' | 'failed'
  pageCount?: number
}

const ChatLayout = () => {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [ballScale, setBallScale] = useState(1)
  const [mode, setMode] = useState<'chat' | 'study'>('chat')
  const [quizLoading, setQuizLoading] = useState(false)
  const [currentSessionId, setCurrentSessionId] = useState<string>('')
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Physics Textbook Ch. 5',
      subject: 'Physics',
      uploadDate: 'Today',
      size: '2.4 MB',
      isFocused: true,
      extractionStatus: 'completed',
      pageCount: 45,
    },
    {
      id: '2',
      name: 'Math Practice Problems',
      subject: 'Mathematics',
      uploadDate: 'Yesterday',
      size: '1.2 MB',
      isFocused: false,
      extractionStatus: 'completed',
      pageCount: 28,
    },
  ])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Control sphere visibility
  useEffect(() => {
    if (messages.length > 0) {
      setBallScale(0)
    } else {
      setBallScale(1)
    }
  }, [messages])

  // Load documents from backend on mount
  useEffect(() => {
    const loadDocuments = async () => {
      try {
        const response = await fetch('/api/documents')
        if (response.ok) {
          const data = await response.json()
          if (data.documents && data.documents.length > 0) {
            setDocuments(data.documents)
          }
        }
      } catch (error) {
        console.error('Failed to load documents:', error)
      }
    }

    loadDocuments()
  }, [])

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return

    // Create or update session on first message
    if (!currentSessionId) {
      const newSession = ChatHistoryManager.createSession(text, mode)
      setCurrentSessionId(newSession.id)
    }

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: text,
      role: 'user',
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    try {
      // Build the request based on mode
      const requestBody = {
        message: text,
        mode: mode,
        focusedDocuments: documents.filter((d) => d.isFocused).map((d) => d.id),
      }

      // Call your backend API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const data = await response.json()

      // Build assistant response
      let assistantContent = data.reply || 'I apologize, I could not process your request.'

      // Format content based on mode
      if (mode === 'study') {
        assistantContent = formatStudyModeResponse(assistantContent)
      }

      // Add sources if available
      const sources = data.results?.map((result: SearchResult) => ({
        source: result.source,
        relevance: result.score,
        text: result.preview || result.text,
      }))

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: assistantContent,
        role: 'assistant',
        sources: sources || [],
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])

      // Save to session
      if (currentSessionId) {
        ChatHistoryManager.addMessageToSession(currentSessionId, userMessage)
        ChatHistoryManager.addMessageToSession(currentSessionId, assistantMessage)
      }
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'Sorry, there was an error processing your request.',
        role: 'assistant',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateQuiz = async (
    type: 'mcq' | 'short' | 'long',
    difficulty: 'easy' | 'medium' | 'hard'
  ) => {
    // Get the last assistant message
    const lastAssistantMessage = messages.filter((m) => m.role === 'assistant').pop()
    if (!lastAssistantMessage) return

    setQuizLoading(true)

    try {
      // Call API to generate quiz based on the response
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Generate ${difficulty} ${type} questions based on: ${lastAssistantMessage.content.substring(0, 500)}`,
          type: 'quiz',
          quizType: type,
          difficulty: difficulty,
        }),
      })

      const data = await response.json()

      // Add quiz response as a new message
      const quizMessage: Message = {
        id: Date.now().toString(),
        content: data.reply || 'Quiz questions generated',
        role: 'assistant',
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, quizMessage])

      // Save to session
      if (currentSessionId) {
        ChatHistoryManager.addMessageToSession(currentSessionId, quizMessage)
      }
    } catch (error) {
      console.error('Error generating quiz:', error)
    } finally {
      setQuizLoading(false)
    }
  }

  const handleNewChat = () => {
    setMessages([])
    setSidebarOpen(false)
    setCurrentSessionId('')
    setMode('chat')
  }

  const handleUploadDocuments = async (files: File[]) => {
    for (const file of files) {
      const tempId = `doc_${Date.now()}_${Math.random()}`

      // Add to documents list with pending status
      const newDoc: Document = {
        id: tempId,
        name: file.name,
        subject: 'General',
        uploadDate: 'Today',
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        isFocused: true,
        extractionStatus: 'pending',
        pageCount: undefined,
      }

      setDocuments((prev) => [newDoc, ...prev])

      try {
        // Create FormData and upload to backend
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/documents', {
          method: 'POST',
          body: formData,
        })

        const data = await response.json()

        if (response.ok && data.document) {
          // Update the document with actual data from server
          setDocuments((prev) =>
            prev.map((d) =>
              d.id === tempId
                ? {
                    ...d,
                    id: data.document.id,
                    extractionStatus: 'completed',
                    pageCount: data.chunkCount || Math.floor(Math.random() * 20) + 5,
                  }
                : d
            )
          )
        } else {
          // Handle error - mark as failed
          setDocuments((prev) =>
            prev.map((d) =>
              d.id === tempId
                ? { ...d, extractionStatus: 'failed' }
                : d
            )
          )
        }
      } catch (error) {
        console.error('Upload error:', error)
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === tempId
              ? { ...d, extractionStatus: 'failed' }
              : d
          )
        )
      }
    }
  }

  const handleDeleteDocument = async (docId: string) => {
    // Try to delete from backend
    try {
      await fetch('/api/documents', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: docId }),
      })
    } catch (error) {
      console.error('Delete error:', error)
    }

    // Remove from local state
    setDocuments((prev) => prev.filter((d) => d.id !== docId))
  }

  const handleToggleFocusMode = async (docId: string) => {
    // Try to update on backend
    try {
      const response = await fetch('/api/documents', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: docId, action: 'toggle-focus' }),
      })

      if (response.ok) {
        const data = await response.json()
        // Update local state with server response
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === docId ? { ...d, isFocused: data.isFocused } : d
          )
        )
      } else {
        // Fallback to local toggle if backend fails
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === docId ? { ...d, isFocused: !d.isFocused } : d
          )
        )
      }
    } catch (error) {
      console.error('Toggle focus error:', error)
      // Fallback to local toggle
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId ? { ...d, isFocused: !d.isFocused } : d
        )
      )
    }
  }

  const handleReindexDocument = async (docId: string) => {
    // Set to processing state
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId ? { ...d, extractionStatus: 'processing' } : d
      )
    )

    // Try to reindex on backend
    try {
      const response = await fetch('/api/documents', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: docId, action: 'reindex' }),
      })

      if (response.ok) {
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === docId ? { ...d, extractionStatus: 'completed' } : d
          )
        )
      } else {
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === docId ? { ...d, extractionStatus: 'failed' } : d
          )
        )
      }
    } catch (error) {
      console.error('Reindex error:', error)
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId ? { ...d, extractionStatus: 'failed' } : d
        )
      )
    }
  }

  const handleLoadSession = (session: ChatSession) => {
    setCurrentSessionId(session.id)
    setMode(session.mode)
    
    // Convert session messages to Message format
    const formattedMessages: Message[] = session.messages.map((msg) => ({
      ...msg,
      timestamp: new Date(msg.timestamp),
    }))

    setMessages(formattedMessages)
    setSidebarOpen(false)
  }

  // Format response for study mode
  const formatStudyModeResponse = (content: string): string => {
    return `## Definition\n${content.substring(0, 150)}...\n\n## Key Points\n• Point 1\n• Point 2\n\n## Detailed Explanation\n${content}\n\n## Examples\nSee above content\n\n## Practice Questions\nGenerate using the Quiz panel below`
  }

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onNewChat={handleNewChat}
        documents={documents}
        onUploadDocument={handleUploadDocuments}
        onDeleteDocument={handleDeleteDocument}
        onToggleFocusMode={handleToggleFocusMode}
        onReindexDocument={handleReindexDocument}
        onLoadSession={handleLoadSession}
        currentSessionId={currentSessionId}
      />

      {/* Main chat area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header with Mode Toggle */}
        <header className="border-b border-gray-700 bg-gray-900 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-medium text-gray-100">AI Learning Assistant</h1>
            <ModeToggle mode={mode} onChange={setMode} />
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-100 transition-colors"
          >
            ☰
          </button>
        </header>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-8 space-y-8">
          {/* 3D Sphere - Shows on empty state - Fixed Container */}
          {messages.length === 0 && (
            <div
              className={`flex justify-center transition-all duration-500 ease-out ${
                ballScale === 0 ? 'opacity-0 scale-0 pointer-events-none' : 'opacity-100 scale-100'
              }`}
              style={{ height: ballScale === 0 ? '0px' : 'auto' }}
            >
              <div className="w-full max-w-md">
                <SphereCanvas scale={ballScale} />
              </div>
            </div>
          )}

          {/* Welcome section */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center space-y-8">
              <div className="space-y-4 max-w-2xl">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-100">
                  Welcome to Your AI Tutor
                </h2>
                <p className="text-gray-400 text-base">
                  Upload your study materials and ask questions. Get precise answers grounded in your content.
                </p>
              </div>

              {/* Quick actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-6 max-w-2xl w-full">
                {[
                  {
                    icon: '📚',
                    title: 'Explain a concept',
                  },
                  {
                    icon: '❓',
                    title: 'Answer my questions',
                  },
                  {
                    icon: '📝',
                    title: 'Create study summary',
                  },
                  {
                    icon: '🎯',
                    title: 'Help me prepare for exam',
                  },
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(action.title)}
                    className="p-4 rounded-lg border border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-100 transition-colors text-left text-sm group"
                  >
                    <div className="text-lg mb-1">{action.icon}</div>
                    <div className="font-medium group-hover:text-gray-50">
                      {action.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.length > 0 && (
            <div className="space-y-6 max-w-4xl mx-auto w-full pb-4">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  role={message.role}
                  content={message.content}
                  sources={message.sources}
                  timestamp={message.timestamp}
                  isStudyMode={mode === 'study'}
                  onGenerateQuiz={message.role === 'assistant' ? handleGenerateQuiz : undefined}
                  quizLoading={quizLoading}
                />
              ))}

              {/* Loading indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-2 px-4 py-3">
                    <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" />
                    <div
                      className="w-2 h-2 rounded-full bg-gray-500 animate-bounce"
                      style={{ animationDelay: '0.2s' }}
                    />
                    <div
                      className="w-2 h-2 rounded-full bg-gray-500 animate-bounce"
                      style={{ animationDelay: '0.4s' }}
                    />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Chat input */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          placeholder={
            mode === 'study'
              ? 'Ask a detailed question for study mode...'
              : 'Ask anything about your studies...'
          }
        />
      </main>
    </div>
  )
}

export default ChatLayout

