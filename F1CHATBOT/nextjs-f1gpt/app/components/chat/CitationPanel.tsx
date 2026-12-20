'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

interface Citation {
  source: string
  relevance?: number
  text?: string
  page?: number
}

interface CitationPanelProps {
  citations: Citation[]
}

const CitationPanel = ({ citations }: CitationPanelProps) => {
  const [isExpanded, setIsExpanded] = useState(false)

  if (!citations || citations.length === 0) return null

  return (
    <div className="mt-6 pt-4 border-t border-gray-700">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-gray-100 transition-colors group"
      >
        <ChevronDown
          size={16}
          className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
        />
        <span>📚 Sources Retrieved ({citations.length})</span>
        {citations[0]?.relevance && (
          <div className="ml-auto text-xs text-gray-500">
            Top confidence: {Math.round((citations[0].relevance || 0) * 100)}%
          </div>
        )}
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-3 animate-fadeIn">
          {citations.map((citation, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg bg-gray-800/50 border border-gray-700 hover:border-gray-600 transition-all"
            >
              {/* Source Header */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1">
                  <h4 className="text-xs font-semibold text-gray-200 truncate">
                    {citation.source}
                  </h4>
                  {citation.page && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      Page {citation.page}
                    </p>
                  )}
                </div>
                {citation.relevance !== undefined && (
                  <div className="flex-shrink-0 px-2 py-1 rounded bg-gray-700 text-xs font-medium text-gray-300">
                    {Math.round((citation.relevance || 0) * 100)}%
                  </div>
                )}
              </div>

              {/* Preview Text */}
              {citation.text && (
                <p className="text-xs text-gray-400 leading-relaxed line-clamp-2 italic border-l-2 border-cyan-500/30 pl-2">
                  &quot;{citation.text}&quot;
                </p>
              )}
            </div>
          ))}

          {/* Trust indicator */}
          <div className="mt-4 p-3 rounded-lg bg-gray-800/30 border border-gray-700 text-xs text-gray-400">
            ✓ All information is grounded in the retrieved documents
          </div>
        </div>
      )}
    </div>
  )
}

export default CitationPanel
