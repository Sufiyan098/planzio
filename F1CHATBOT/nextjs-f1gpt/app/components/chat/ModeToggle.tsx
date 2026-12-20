'use client'

import { BookOpen, MessageCircle } from 'lucide-react'

interface ModeToggleProps {
  mode: 'chat' | 'study'
  onChange: (mode: 'chat' | 'study') => void
}

const ModeToggle = ({ mode, onChange }: ModeToggleProps) => {
  return (
    <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-800 border border-gray-700">
      <button
        onClick={() => onChange('chat')}
        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
          mode === 'chat'
            ? 'bg-cyan-600 text-white'
            : 'text-gray-400 hover:text-gray-100'
        }`}
      >
        <MessageCircle size={16} />
        Chat
      </button>

      <button
        onClick={() => onChange('study')}
        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
          mode === 'study'
            ? 'bg-cyan-600 text-white'
            : 'text-gray-400 hover:text-gray-100'
        }`}
      >
        <BookOpen size={16} />
        Study
      </button>
    </div>
  )
}

export default ModeToggle
