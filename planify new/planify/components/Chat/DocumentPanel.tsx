'use client'

import { useState } from 'react'
import { FileText, Trash2, RefreshCw, ChevronDown, Book } from 'lucide-react'
import UploadDropZone from './UploadDropZone'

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

interface DocumentPanelProps {
  documents: Document[]
  onUpload?: (files: File[]) => Promise<void>
  onDelete?: (docId: string) => void
  onReindex?: (docId: string) => void
  onToggleFocus?: (docId: string) => void
  isExpanded?: boolean
  onToggleExpand?: () => void
}

const DocumentPanel = ({
  documents,
  onUpload,
  onDelete,
  onReindex,
  onToggleFocus,
  isExpanded = true,
  onToggleExpand,
}: DocumentPanelProps) => {
  const [showUploadZone, setShowUploadZone] = useState(false)

  // Group documents by subject
  const groupedDocs = documents.reduce((acc, doc) => {
    if (!acc[doc.subject]) acc[doc.subject] = []
    acc[doc.subject].push(doc)
    return acc
  }, {} as Record<string, Document[]>)

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'processing':
        return <div className="w-3 h-3 rounded-full border-2 border-yellow-500 border-t-transparent animate-spin" />
      case 'completed':
        return <div className="w-3 h-3 rounded-full bg-green-500" />
      case 'failed':
        return <div className="w-3 h-3 rounded-full bg-red-500" />
      default:
        return <div className="w-3 h-3 rounded-full bg-gray-600" />
    }
  }

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'processing':
        return 'Indexing...'
      case 'completed':
        return 'Ready'
      case 'failed':
        return 'Failed'
      default:
        return 'Pending'
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <button
        onClick={onToggleExpand}
        className="flex items-center gap-2 px-2 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-300 transition-colors"
      >
        <ChevronDown
          size={14}
          className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
        />
        <Book size={14} />
        Knowledge Sources ({documents.length})
      </button>

      {/* Content */}
      {isExpanded && (
        <div className="space-y-3 animate-fadeIn">
          {/* Upload Zone */}
          {!showUploadZone ? (
            <button
              onClick={() => setShowUploadZone(true)}
              className="w-full py-2 px-3 rounded-lg bg-cyan-900/20 border border-cyan-600/30 text-cyan-400 hover:bg-cyan-900/30 transition-colors text-sm font-medium flex items-center justify-center gap-2"
            >
              + Add Documents
            </button>
          ) : (
            <div className="p-3 bg-gray-800/50 rounded-lg">
              <UploadDropZone
                onFilesSelected={async (files) => {
                  if (onUpload) {
                    await onUpload(files)
                    setShowUploadZone(false)
                  }
                }}
              />
            </div>
          )}

          {/* Documents List */}
          {documents.length > 0 && (
            <div className="space-y-2">
              {Object.entries(groupedDocs).map(([subject, docs]) => (
                <div key={subject}>
                  <h4 className="text-xs font-semibold text-gray-400 px-2 py-1 mb-1">
                    {subject}
                  </h4>
                  <div className="space-y-1">
                    {docs.map((doc) => (
                      <div
                        key={doc.id}
                        className="group p-2 rounded-lg hover:bg-gray-800 transition-all border border-transparent hover:border-gray-700"
                      >
                        {/* Main Content */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start gap-2">
                              <FileText
                                size={14}
                                className="text-cyan-400 mt-0.5 flex-shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs text-gray-200 truncate font-medium">
                                  {doc.name}
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-2">
                                  <span>{doc.size}</span>
                                  {doc.pageCount && <span>• {doc.pageCount} pages</span>}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Status Indicator */}
                          <div className="flex items-center gap-1 px-2 py-1 rounded bg-gray-700/50">
                            {getStatusIcon(doc.extractionStatus)}
                            <span className="text-xs text-gray-400">
                              {getStatusText(doc.extractionStatus)}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons - Show on Hover */}
                        <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {onToggleFocus && (
                            <button
                              onClick={() => onToggleFocus(doc.id)}
                              className={`flex-1 text-xs px-2 py-1 rounded transition-colors ${
                                doc.isFocused
                                  ? 'bg-cyan-600/30 text-cyan-400 border border-cyan-600/50'
                                  : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                              }`}
                              title={doc.isFocused ? 'In focus mode' : 'Not focused'}
                            >
                              {doc.isFocused ? '✓ Focused' : 'Focus'}
                            </button>
                          )}
                          {onReindex && (
                            <button
                              onClick={() => onReindex(doc.id)}
                              className="flex-1 text-xs px-2 py-1 rounded bg-yellow-900/30 hover:bg-yellow-900/50 text-yellow-400 flex items-center justify-center gap-1 transition-colors"
                              title="Re-index document"
                            >
                              <RefreshCw size={12} />
                              Re-index
                            </button>
                          )}
                          {onDelete && (
                            <button
                              onClick={() => onDelete(doc.id)}
                              className="flex-1 text-xs px-2 py-1 rounded bg-red-900/30 hover:bg-red-900/50 text-red-400 flex items-center justify-center gap-1 transition-colors"
                              title="Delete document"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {documents.length === 0 && !showUploadZone && (
            <p className="text-xs text-gray-500 text-center py-4">
              No documents yet. Upload to get started!
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default DocumentPanel
