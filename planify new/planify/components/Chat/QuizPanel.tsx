'use client'

import { useState } from 'react'
import { Zap, ChevronDown } from 'lucide-react'

interface QuizPanelProps {
  responseText: string
  onGenerateQuiz: (type: 'mcq' | 'short' | 'long', difficulty: 'easy' | 'medium' | 'hard') => void
  isLoading?: boolean
}

type Difficulty = 'easy' | 'medium' | 'hard'
type QuizType = 'mcq' | 'short' | 'long'

const QuizPanel = ({ onGenerateQuiz, isLoading = false }: QuizPanelProps) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium')
  const [selectedType, setSelectedType] = useState<QuizType>('mcq')

  const handleGenerateQuiz = () => {
    onGenerateQuiz(selectedType, selectedDifficulty)
    setIsExpanded(false)
  }

  return (
    <div className="mt-2">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-xs transition-colors py-1"
        style={{ color: 'rgba(255,255,255,0.45)' }}
      >
        <Zap size={12} className="text-yellow-400" />
        <span>Generate Quiz</span>
        <ChevronDown
          size={12}
          className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
        />
      </button>

      {isExpanded && (
        <div
          className="mt-2 p-3 rounded-lg space-y-3 animate-fadeIn"
          style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          {/* Quiz Type Selection */}
          <div className="flex gap-1.5">
            {([
              { id: 'mcq', label: 'MCQ' },
              { id: 'short', label: 'Short' },
              { id: 'long', label: 'Long' },
            ] as Array<{id: QuizType, label: string}>).map((type) => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedType === type.id ? 'text-white' : 'hover:bg-white/10'
                }`}
                style={
                  selectedType === type.id
                    ? { background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }
                    : { background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)' }
                }
                disabled={isLoading}
              >
                {type.label}
              </button>
            ))}
          </div>

          {/* Difficulty Selection */}
          <div className="flex gap-1.5">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
              <button
                key={level}
                onClick={() => setSelectedDifficulty(level)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                  selectedDifficulty === level ? 'text-white' : 'hover:bg-white/10'
                }`}
                style={
                  selectedDifficulty === level
                    ? { background: 'linear-gradient(135deg, #22d3ee, #0891b2)' }
                    : { background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)' }
                }
                disabled={isLoading}
              >
                {level}
              </button>
            ))}
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerateQuiz}
            disabled={isLoading}
            className="w-full py-2 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 text-white"
            style={{
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
            }}
          >
            <Zap size={12} />
            {isLoading ? 'Generating...' : 'Generate'}
          </button>
        </div>
      )}
    </div>
  )
}

export default QuizPanel
