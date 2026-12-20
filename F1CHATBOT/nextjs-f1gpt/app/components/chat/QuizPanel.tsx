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
    <div className="mt-6 pt-4 border-t border-gray-700">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-gray-100 transition-colors"
      >
        <ChevronDown
          size={16}
          className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
        />
        <Zap size={16} className="text-yellow-500" />
        <span>Generate Practice Questions</span>
      </button>

      {isExpanded && (
        <div className="mt-4 p-4 rounded-lg bg-gray-800/50 border border-gray-700 space-y-4 animate-fadeIn">
          {/* Quiz Type Selection */}
          <div>
            <label className="text-xs font-semibold text-gray-300 block mb-2 uppercase tracking-wider">
              Question Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'mcq', label: 'Multiple Choice', shortLabel: 'MCQ' },
                { id: 'short', label: 'Short Answer', shortLabel: 'Short' },
                { id: 'long', label: 'Long Form', shortLabel: 'Long' },
              ] as Array<{id: QuizType, label: string, shortLabel: string}>).map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`py-2 px-3 rounded-md text-xs font-medium transition-all ${
                    selectedType === type.id
                      ? 'bg-cyan-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                  disabled={isLoading}
                >
                  {type.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Selection */}
          <div>
            <label className="text-xs font-semibold text-gray-300 block mb-2 uppercase tracking-wider">
              Difficulty Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
                <button
                  key={level}
                  onClick={() => setSelectedDifficulty(level)}
                  className={`py-2 px-3 rounded-md text-xs font-medium transition-all capitalize ${
                    selectedDifficulty === level
                      ? 'bg-cyan-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                  disabled={isLoading}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerateQuiz}
            disabled={isLoading}
            className="w-full py-2 px-4 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-medium hover:from-cyan-500 hover:to-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Zap size={16} />
            {isLoading ? 'Generating...' : 'Generate Questions'}
          </button>

          {/* Info message */}
          <p className="text-xs text-gray-400 text-center">
            Questions will be generated based on the AI response above
          </p>
        </div>
      )}
    </div>
  )
}

export default QuizPanel
