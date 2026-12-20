'use client'

import { ReactNode } from 'react'
import CitationPanel from './CitationPanel'
import QuizPanel from './QuizPanel'

interface Citation {
  source: string
  relevance?: number
  text?: string
  page?: number
}

interface MessageBubbleProps {
  role: 'user' | 'assistant'
  content: string | ReactNode
  sources?: Array<{ source: string; relevance?: number; text?: string; page?: number }>
  citations?: Citation[]
  timestamp?: Date
  isStudyMode?: boolean
  onGenerateQuiz?: (type: 'mcq' | 'short' | 'long', difficulty: 'easy' | 'medium' | 'hard') => void
  quizLoading?: boolean
}

const MessageBubble = ({
  role,
  content,
  sources,
  citations,
  timestamp,
  isStudyMode = false,
  onGenerateQuiz,
  quizLoading = false,
}: MessageBubbleProps) => {
  const isUser = role === 'user'
  const citationList = citations || sources || []

  // Parse structured study mode content
  const parseStructuredContent = (text: string) => {
    const sections: Record<string, string> = {}
    const lines = text.split('\n')
    let currentSection = 'intro'
    let currentContent = ''

    for (const line of lines) {
      if (line.match(/^##\s+/)) {
        if (currentContent.trim()) {
          sections[currentSection] = currentContent.trim()
        }
        currentSection = line.replace(/^##\s+/, '').toLowerCase().replace(/\s+/g, '_')
        currentContent = ''
      } else {
        currentContent += line + '\n'
      }
    }

    if (currentContent.trim()) {
      sections[currentSection] = currentContent.trim()
    }

    return sections
  }

  const renderStructuredContent = () => {
    if (typeof content !== 'string') return content

    const sections = parseStructuredContent(content as string)
    const sectionTitles: Record<string, string> = {
      definition: 'Definition',
      key_points: 'Key Points',
      explanation: 'Explanation',
      examples: 'Examples',
      practice_questions: 'Practice',
    }

    return (
      <div className="space-y-3">
        {Object.entries(sections).map(([key, value]) => (
          <div key={key} className="space-y-1">
            {key !== 'intro' && (
              <h4 className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">
                {sectionTitles[key] || key.replace(/_/g, ' ')}
              </h4>
            )}
            <div className="text-sm whitespace-pre-wrap break-words leading-relaxed text-gray-200">
              {value}
            </div>
          </div>
        ))}
      </div>
    )
  }

  const looksStructured = typeof content === 'string' && /(^|\n)##\s+/m.test(content)

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} w-full animate-fadeIn`}>
      <div
        className={`max-w-[85%] sm:max-w-[70%] ${isUser ? 'pr-2' : 'pl-2'}`}
      >
        {/* Message content */}
        <div
          className={`px-6 py-3.5 rounded-2xl transition-all duration-300 ${isUser ? 'rounded-tr-lg' : 'rounded-tl-lg'}`}
          style={{
            background: isUser
              ? '#10a37f'
              : '#444654',
            color: isUser ? '#ffffff' : '#ececec',
            boxShadow: 'none',
            border: 'none',
          }}
        >
          {/* Content */}
          {typeof content === 'string' ? (
            isStudyMode || looksStructured ? (
              renderStructuredContent()
            ) : (
              <div className="whitespace-pre-wrap break-words leading-relaxed text-sm">
                {content}
              </div>
            )
          ) : (
            content
          )}
        </div>

        {/* Citations Panel - Below message for AI */}
        {!isUser && citationList && citationList.length > 0 && (
          <div className="mt-1 ml-1">
            <CitationPanel citations={citationList} />
          </div>
        )}

        {/* Quiz Generator - Below message for AI */}
        {!isUser && onGenerateQuiz && (
          <div className="mt-1 ml-1">
            <QuizPanel
              responseText={typeof content === 'string' ? content : ''}
              onGenerateQuiz={onGenerateQuiz}
              isLoading={quizLoading}
            />
          </div>
        )}

        {/* Timestamp */}
        {timestamp && (
          <div className="mt-1 text-xs px-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
      </div>
    </div>
  )
}

export default MessageBubble
