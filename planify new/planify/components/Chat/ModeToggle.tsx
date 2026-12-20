'use client'

import { BookOpen, MessageCircle } from 'lucide-react'

interface ModeToggleProps {
  mode: 'chat' | 'study'
  onChange: (mode: 'chat' | 'study') => void
}

const ModeToggle = ({ mode, onChange }: ModeToggleProps) => {
  return (
    <div
      className="flex items-center gap-1 p-1 rounded-full"
      style={{
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)'
      }}
    >
      <button
        onClick={() => onChange('chat')}
        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
          mode === 'chat' ? 'text-white' : 'text-gray-400 hover:text-white'
        }`}
        style={mode === 'chat' ? {
          background: 'linear-gradient(135deg, #22d3ee, #15399A)',
          boxShadow: '0 0 20px rgba(34, 211, 238, 0.3)'
        } : {}}
      >
        <MessageCircle size={16} />
        Chat
      </button>

      <button
        onClick={() => onChange('study')}
        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
          mode === 'study' ? 'text-white' : 'text-gray-400 hover:text-white'
        }`}
        style={mode === 'study' ? {
          background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
          boxShadow: '0 0 20px rgba(124, 58, 237, 0.3)'
        } : {}}
      >
        <BookOpen size={16} />
        Study
      </button>
    </div>
  )
}

export default ModeToggle
