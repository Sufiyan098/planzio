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
      definition: '📖 Definition',
      key_points: '✨ Key Points',
      explanation: '📚 Detailed Explanation',
      examples: '🔍 Examples',
      practice_questions: '🎯 Practice Questions',
    }

    return (
      <div className="space-y-4">
        {Object.entries(sections).map(([key, value]) => (
          <div key={key} className="space-y-2">
            {key !== 'intro' && (
              <h4 className="text-sm font-semibold text-cyan-400">
                {sectionTitles[key] || key.replace(/_/g, ' ')}
              </h4>
            )}
            <div className="text-sm text-gray-100 whitespace-pre-wrap break-words leading-relaxed">
              {value}
            </div>
          </div>
        ))}
      </div>
    )
  }

  const looksStructured = typeof content === 'string' && /(^|\n)##\s+/m.test(content)

  return (
    <div className={`flex animate-fadeIn gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-2xl ${
          isUser
            ? 'px-4 py-3 rounded-lg bg-gray-700 text-gray-100'
            : 'px-0 py-0 text-gray-100'
        }`}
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

        {/* Citations Panel (Feature 1) */}
        {!isUser && citationList && citationList.length > 0 && (
                      <CitationPanel
                        citations={citationList}
                      />        )}

        {/* Quiz Generator (Feature 4) */}
        {!isUser && onGenerateQuiz && (
          <QuizPanel
            responseText={typeof content === 'string' ? content : ''}
            onGenerateQuiz={onGenerateQuiz}
            isLoading={quizLoading}
          />
        )}

        {/* Timestamp */}
        {timestamp && (
          <div className="mt-2 text-xs text-gray-500">
            {timestamp.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default MessageBubble
