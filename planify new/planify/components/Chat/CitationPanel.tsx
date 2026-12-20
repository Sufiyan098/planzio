'use client'

import { useState } from 'react'
import { ChevronDown, BookOpen } from 'lucide-react'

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
    <div className="mt-2 animate-fadeIn">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-xs transition-all duration-300 py-1 hover:text-cyan-300"
        style={{ 
          color: 'rgba(34, 211, 238, 0.6)',
          transition: 'all 0.3s ease',
        }}
      >
        <BookOpen size={12} />
        <span>Sources ({citations.length})</span>
        <ChevronDown
          size={12}
          className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
        />
        {citations[0]?.relevance && (
          <span className="text-xs ml-1" style={{ color: '#22d3ee' }}>
            {Math.round((citations[0].relevance || 0) * 100)}% match
          </span>
        )}
      </button>

      {isExpanded && (
        <div className="mt-2 space-y-2 animate-fadeIn">
          {citations.map((citation, idx) => (
            <div
              key={idx}
              className="p-3 rounded-lg transition-all duration-300 hover:shadow-lg hover:border-cyan-400/30"
              style={{
                background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.08) 0%, rgba(34, 211, 238, 0.04) 100%)',
                border: '1px solid rgba(34, 211, 238, 0.2)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-cyan-400 truncate">{citation.source}</span>
                {citation.relevance !== undefined && (
                  <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    {Math.round((citation.relevance || 0) * 100)}%
                  </span>
                )}
              </div>
              {citation.text && (
                <p className="text-xs mt-1 leading-relaxed italic line-clamp-2" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  &quot;{citation.text}&quot;
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CitationPanel
