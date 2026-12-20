'use client'

import { useState } from 'react'
import { Plus, Search, ChevronDown, History, Trash2, Upload, FileText, X } from 'lucide-react'
import { ChatHistoryManager, ChatSession } from '@/lib/chatHistoryManager'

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

interface ChatSidebarProps {
  isOpen: boolean
  isCollapsed?: boolean
  onToggle: () => void
  onToggleCollapse?: () => void
  onNewChat: () => void
  documents?: Document[]
  onUploadDocument?: (files: File[]) => Promise<void>
  onDeleteDocument?: (docId: string) => void
  onReindexDocument?: (docId: string) => void
  onToggleFocusMode?: (docId: string) => void
  onLoadSession?: (session: ChatSession) => void
  currentSessionId?: string
}

const ChatSidebar = ({
  isOpen,
  isCollapsed = false,
  onToggle,
  onToggleCollapse,
  onNewChat,
  documents = [],
  onUploadDocument,
  onDeleteDocument,
  onReindexDocument,
  onToggleFocusMode,
  onLoadSession,
  currentSessionId,
}: ChatSidebarProps) => {
  const [sessions, setSessions] = useState<ChatSession[]>(() => ChatHistoryManager.getRecentSessions(15))
  const [expandedSections, setExpandedSections] = useState({
    documents: true,
    history: true,
  })
  const [isDragging, setIsDragging] = useState(false)

  const toggleSection = (section: 'documents' | 'history') => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    ChatHistoryManager.deleteSession(sessionId)
    const allSessions = ChatHistoryManager.getRecentSessions(15)
    setSessions(allSessions)
  }

  const handleFileUpload = (files: FileList | null) => {
    if (files && files.length > 0 && onUploadDocument) {
      onUploadDocument(Array.from(files))
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files)
    }
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col transition-all duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'w-20' : 'w-72'}`}
        style={{
          background: 'rgba(6, 6, 6, 0.85)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(255,255,255,0.08)'
        }}
      >
        {/* Header */}
        <div className="p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <div className="flex items-center justify-between gap-2">
            {!isCollapsed && (
              <h2 className="text-sm font-semibold text-gray-300">Chat</h2>
            )}
            <button
              onClick={onNewChat}
              className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                isCollapsed ? 'w-10 h-10 p-0' : ''
              }`}
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                color: 'white'
              }}
              title="New chat"
            >
              <Plus size={18} />
              {!isCollapsed && 'New'}
            </button>

            {!isCollapsed && (
              <button
                onClick={onToggleCollapse}
                className="p-2 rounded-lg text-gray-400 hover:text-white transition-colors"
                style={{ background: 'rgba(255,255,255,0.05)' }}
                title="Collapse sidebar"
              >
                <ChevronDown size={18} className="rotate-90" />
              </button>
            )}
          </div>
        </div>

        {/* Collapsed View */}
        {isCollapsed ? (
          <div className="flex-1 overflow-y-auto px-2 py-4 space-y-4">
            <button
              onClick={onToggleCollapse}
              className="w-full p-2 rounded-lg text-gray-400 hover:text-white transition-colors"
              style={{ background: 'rgba(255,255,255,0.05)' }}
              title="Expand sidebar"
            >
              <ChevronDown size={18} className="-rotate-90 mx-auto" />
            </button>

            {sessions.length > 0 && (
              <button
                className="w-full p-2 rounded-lg text-gray-400 hover:text-white transition-colors"
                style={{ background: 'rgba(255,255,255,0.05)' }}
                title="Chat history"
              >
                <History size={18} className="mx-auto" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
            {/* Search */}
            <button
              className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm transition-all"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)'
              }}
            >
              <Search size={16} className="text-gray-400" />
              <span className="text-gray-400">Search conversations...</span>
            </button>

            {/* Documents Section */}
            <div>
              <button
                onClick={() => toggleSection('documents')}
                className="flex items-center gap-2 px-2 py-2 text-xs font-semibold uppercase tracking-wider w-full"
                style={{ color: 'rgba(255,255,255,0.5)' }}
              >
                <ChevronDown
                  size={14}
                  className={`transition-transform ${expandedSections.documents ? '' : '-rotate-90'}`}
                />
                Documents ({documents.length})
              </button>

              {expandedSections.documents && (
                <div className="mt-2 space-y-2">
                  {/* Upload area */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`p-4 rounded-xl border-2 border-dashed transition-all text-center cursor-pointer ${
                      isDragging ? 'border-cyan-400 bg-cyan-400/10' : ''
                    }`}
                    style={{ borderColor: isDragging ? '#22d3ee' : 'rgba(255,255,255,0.15)' }}
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    <Upload size={20} className="mx-auto mb-2 text-gray-400" />
                    <p className="text-xs text-gray-400">
                      {isDragging ? 'Drop files here' : 'Upload PDF, TXT'}
                    </p>
                    <input
                      id="file-upload"
                      type="file"
                      className="hidden"
                      accept=".pdf,.txt,.pptx"
                      multiple
                      onChange={(e) => handleFileUpload(e.target.files)}
                    />
                  </div>

                  {/* Document list */}
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 rounded-xl transition-all group"
                      style={{
                        background: doc.isFocused ? 'rgba(34, 211, 238, 0.1)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${doc.isFocused ? 'rgba(34, 211, 238, 0.3)' : 'rgba(255,255,255,0.08)'}`
                      }}
                    >
                      <div className="flex items-start gap-2">
                        <FileText size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{doc.name}</p>
                          <p className="text-xs text-gray-500">{doc.size}</p>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => onToggleFocusMode?.(doc.id)}
                            className="p-1 rounded text-gray-400 hover:text-cyan-400"
                            title={doc.isFocused ? 'Unfocus' : 'Focus'}
                          >
                            <FileText size={12} />
                          </button>
                          <button
                            onClick={() => onDeleteDocument?.(doc.id)}
                            className="p-1 rounded text-gray-400 hover:text-red-400"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                      {doc.extractionStatus === 'processing' && (
                        <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                          <div className="h-full bg-cyan-400 animate-pulse" style={{ width: '60%' }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Chat History Section */}
            {sessions.length > 0 && (
              <div>
                <button
                  onClick={() => toggleSection('history')}
                  className="flex items-center gap-2 px-2 py-2 text-xs font-semibold uppercase tracking-wider w-full"
                  style={{ color: 'rgba(255,255,255,0.5)' }}
                >
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${expandedSections.history ? '' : '-rotate-90'}`}
                  />
                  <History size={14} />
                  History ({sessions.length})
                </button>

                {expandedSections.history && (
                  <div className="space-y-1 mt-2">
                    {sessions.map((session) => (
                      <div
                        key={session.id}
                        onClick={() => onLoadSession?.(session)}
                        className={`w-full text-left p-3 rounded-xl transition-all group relative cursor-pointer ${
                          currentSessionId === session.id
                            ? 'bg-cyan-400/20 border border-cyan-400/30'
                            : 'hover:bg-white/5 border border-transparent'
                        }`}
                      >
                        <div className="text-sm font-medium truncate pr-6">{session.title}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                          {ChatHistoryManager.formatDate(session.updatedAt)}
                        </div>
                        <button
                          onClick={(e) => handleDeleteSession(session.id, e)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-400"
                          title="Delete session"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        {!isCollapsed && (
          <div className="p-3 border-t space-y-2" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
            <button className="w-full text-left px-4 py-2 rounded-xl text-sm transition-all hover:bg-white/5" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Settings
            </button>
            <button className="w-full text-left px-4 py-2 rounded-xl text-sm transition-all hover:bg-white/5" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Help & Feedback
            </button>
          </div>
        )}
      </div>
    </>
  )
}

export default ChatSidebar
