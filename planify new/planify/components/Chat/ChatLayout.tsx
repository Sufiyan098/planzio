'use client'

import { useState, useRef, useEffect } from 'react'
import SphereCanvas from '@/components/3d/SphereCanvas'
import MessageBubble from '@/components/Chat/MessageBubble'
import ChatInput from '@/components/Chat/ChatInput'
import ModeToggle from '@/components/Chat/ModeToggle'
import ChatSidebar from '@/components/Chat/ChatSidebar'
import { ChatHistoryManager, ChatSession } from '@/lib/chatHistoryManager'
import { useAppStore } from '@/lib/store'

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

const ChatLayout = ({ progress = 0 }: { progress?: number }) => {
  const { aiConfig } = useAppStore()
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

  const handleSendMessage = async (text: string, agent?: string) => {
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
      // Build the request based on mode and agent
      const requestBody = {
        message: text,
        mode: mode,
        agent: agent, // Include agent for routing
        focusedDocuments: documents.filter((d) => d.isFocused).map((d) => d.id),
        aiConfig,
      }

      // Use the new agents API endpoint
      const endpoint = agent ? '/api/agents' : '/api/chat'
      const response = await fetch(endpoint, {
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
          aiConfig,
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
    <div className="flex h-screen w-full text-white overflow-hidden bg-[#0a0a0a]">
      {/* Sidebar - Hidden on mobile, visible on lg */}
      <ChatSidebar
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

      {/* Main chat container - Pure black background like ChatGPT */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[#000000]">
        {/* Header - Minimal, clean */}
        <header className="px-6 py-4 flex items-center justify-between flex-shrink-0 border-b border-[#ffffff]/5 bg-[#0a0a0a]">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <h1 className="text-lg font-semibold text-white">Planify AI</h1>
            </div>
            <ModeToggle mode={mode} onChange={setMode} />
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 rounded-lg transition-colors hover:bg-[#ffffff]/10"
          >
            ☰
          </button>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto scroll-smooth">
          {/* Welcome Screen with 3D Ball - Centered */}
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center gap-12 px-4 py-8">
              {/* 3D Sphere Showcase - Central Feature */}
              <div
                className={`w-full max-w-sm transition-all duration-700 ease-out flex-shrink-0 ${
                  ballScale === 0 ? 'opacity-0 scale-0' : 'opacity-100 scale-100'
                }`}
              >
                <div className="relative">
                  <SphereCanvas scale={ballScale} progress={progress} />
                </div>
              </div>

              {/* Welcome Text - Below the ball */}
              <div className="flex flex-col items-center text-center max-w-2xl">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                  Welcome to Planify AI
                </h2>
                <p className="text-lg text-[#ababab] mb-8 leading-relaxed">
                  Your intelligent study assistant powered by advanced AI. Upload your study materials and ask anything to learn better.
                </p>

                {/* Quick Actions - Modern chips */}
                <div className="flex flex-wrap justify-center gap-3 mb-6">
                  {[
                    { icon: '📚', title: 'Explain Concepts' },
                    { icon: '❓', title: 'Q&A' },
                    { icon: '📝', title: 'Summarize' },
                    { icon: '🎯', title: 'Exam Prep' },
                  ].map((action, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(action.title)}
                      className="px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 hover:bg-[#ffffff]/10 active:scale-95 group relative overflow-hidden"
                      style={{
                        background: 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        color: '#e2e8f0',
                      }}
                    >
                      <span className="relative z-10 flex items-center gap-2">
                        <span>{action.icon}</span>
                        <span>{action.title}</span>
                      </span>
                    </button>
                  ))}
                </div>

                {/* Info text */}
                <p className="text-xs text-[#888888]">
                  Tip: Upload documents to get more accurate, focused answers from your materials
                </p>
              </div>
            </div>
          )}

          {/* Chat Messages */}
          {messages.length > 0 && (
            <div className="flex flex-col max-w-2xl mx-auto px-4 py-8 space-y-6">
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

              {/* Loading indicator - Refined */}
              {isLoading && (
                <div className="flex justify-start animate-fadeIn">
                  <div
                    className="max-w-sm px-4 py-3 rounded-2xl flex items-center gap-3"
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map((item) => (
                        <span
                          key={item}
                          className="h-2 w-2 rounded-full bg-[#888888] animate-bounce"
                          style={{
                            animationDelay: `${item * 0.15}s`,
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-[#ababab]">Thinking...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Chat Input Area - Bottom fixed */}
        <div className="flex-shrink-0 px-4 py-6 bg-[#000000] border-t border-[#ffffff]/5">
          <div className="max-w-2xl mx-auto">
            <ChatInput
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              placeholder={
                mode === 'study'
                  ? 'Ask a question about your studies...'
                  : 'Ask Planify AI anything...'
              }
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default ChatLayout
