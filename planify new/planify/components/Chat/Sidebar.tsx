'use client'

import { useState } from 'react'
import {
  Menu,
  Plus,
  Search,
  ChevronDown,
  History,
  Trash2,
} from 'lucide-react'
import DocumentPanel from './DocumentPanel'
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

interface SidebarProps {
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

const Sidebar = ({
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
}: SidebarProps) => {
  const [sessions, setSessions] = useState<ChatSession[]>(() => ChatHistoryManager.getRecentSessions(15))
  const [expandedSections, setExpandedSections] = useState({
    documents: true,
    history: true,
  })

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

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={onToggle}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md hover:bg-gray-800 text-gray-400 transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Sidebar overlay (mobile) */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:static inset-y-0 left-0 flex flex-col transition-all duration-300 z-40 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'w-20' : 'w-64'}`}
        style={{
          background: '#0d0d0d',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        {/* Header */}
        <div className="p-3 border-b border-gray-700">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={onNewChat}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-100 transition-colors font-medium text-sm ${
                isCollapsed ? 'px-0' : ''
              }`}
              title="New chat"
            >
              <Plus size={18} />
              {!isCollapsed && 'New'}
            </button>

            {/* Collapse button */}
            {!isCollapsed && (
              <button
                onClick={onToggleCollapse}
                className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-100 transition-colors"
                title="Collapse sidebar"
              >
                <Menu size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Collapsed View */}
        {isCollapsed ? (
          <div className="flex-1 overflow-y-auto px-2 py-4 space-y-4">
            {/* Expand button */}
            <button
              onClick={onToggleCollapse}
              className="w-full p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-100 transition-colors"
              title="Expand sidebar"
            >
              <Menu size={18} />
            </button>

            {/* History icon */}
            {sessions.length > 0 && (
              <button
                className="w-full p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-100 transition-colors"
                title="Chat history"
              >
                <History size={18} />
              </button>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
            {/* Search */}
            <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-800 text-gray-300 hover:text-gray-100 text-sm transition-colors">
              <Search size={16} />
              Search
            </button>

            {/* Documents Section */}
            <div>
              <DocumentPanel
                documents={documents}
                onUpload={onUploadDocument}
                onDelete={onDeleteDocument}
                onReindex={onReindexDocument}
                onToggleFocus={onToggleFocusMode}
                isExpanded={expandedSections.documents}
                onToggleExpand={() => toggleSection('documents')}
              />
            </div>

            {/* Chat History Section */}
            {sessions.length > 0 && (
              <div>
                <button
                  onClick={() => toggleSection('history')}
                  className="flex items-center gap-2 px-2 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-300 transition-colors mb-2"
                >
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${
                      expandedSections.history ? 'rotate-180' : ''
                    }`}
                  />
                  <History size={14} />
                  History ({sessions.length})
                </button>

                {expandedSections.history && (
                  <div className="space-y-1 animate-fadeIn">
                    {sessions.map((session) => (
                      <div
                        key={session.id}
                        onClick={() => onLoadSession?.(session)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-all group relative cursor-pointer ${
                          currentSessionId === session.id
                            ? 'bg-cyan-600/30 border border-cyan-600/50'
                            : 'hover:bg-gray-800 border border-transparent'
                        }`}
                      >
                        <div className="text-sm text-gray-200 truncate font-medium">
                          {session.title}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {ChatHistoryManager.formatDate(session.updatedAt)}
                        </div>

                        {/* Delete button on hover */}
                        <button
                          onClick={(e) => handleDeleteSession(session.id, e)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-3 top-2 p-1 rounded hover:bg-red-900/30 text-red-400"
                          title="Delete session"
                        >
                          <Trash2 size={14} />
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
          <div className="p-3 border-t border-gray-700 space-y-2">
            <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-800 text-gray-300 hover:text-gray-100 text-sm transition-colors">
              Settings
            </button>
            <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-800 text-gray-300 hover:text-gray-100 text-sm transition-colors">
              Help & Feedback
            </button>
          </div>
        )}
      </div>
    </>
  )
}

export default Sidebar
