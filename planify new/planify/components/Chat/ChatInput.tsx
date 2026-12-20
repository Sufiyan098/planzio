'use client'

import { useRef, useState } from 'react'
import { Send, Bot, ChevronDown, Sparkles, GraduationCap, FileText, Brain, Search, HelpCircle } from 'lucide-react'

interface Agent {
  id: string
  name: string
  description: string
  color: string
  icon: React.ReactNode
}

interface ChatInputProps {
  onSendMessage: (message: string, agent?: string) => void
  isLoading: boolean
  placeholder?: string
}

const allAgents: Agent[] = [
  { id: 'auto', name: 'Auto Detect', description: 'Let AI choose the best agent', color: 'gradient', icon: <Sparkles size={14} /> },
  { id: 'tutor', name: 'Tutor', description: 'Explain concepts with examples', color: 'cyan', icon: <GraduationCap size={14} /> },
  { id: 'quiz', name: 'Quiz Master', description: 'Create practice quizzes', color: 'orange', icon: <HelpCircle size={14} /> },
  { id: 'flashcard', name: 'Flashcards', description: 'Generate study cards', color: 'purple', icon: <Brain size={14} /> },
  { id: 'summary', name: 'Summarizer', description: 'Summarize documents', color: 'green', icon: <FileText size={14} /> },
  { id: 'research', name: 'Research', description: 'Find information in docs', color: 'blue', icon: <Search size={14} /> },
]

const colorMap: Record<string, string> = {
  cyan: '#22d3ee',
  orange: '#f97316',
  purple: '#a855f7',
  green: '#22c55e',
  blue: '#3b82f6',
  gradient: '#a855f7',
}

const ChatInput = ({
  onSendMessage,
  isLoading,
  placeholder = 'Ask me anything...',
}: ChatInputProps) => {
  const [input, setInput] = useState('')
  const [selectedAgent, setSelectedAgent] = useState<Agent>(allAgents[0])
  const [showAgentDropdown, setShowAgentDropdown] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setInput(value)

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      const newHeight = Math.min(textareaRef.current.scrollHeight, 120)
      textareaRef.current.style.height = `${newHeight}px`
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      const agentId = selectedAgent.id === 'auto' ? undefined : selectedAgent.id
      onSendMessage(input, agentId)
      setInput('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  const selectAgent = (agent: Agent) => {
    setSelectedAgent(agent)
    setShowAgentDropdown(false)
  }

  const getButtonStyle = (agent: Agent, isSelected: boolean) => {
    if (!isSelected) {
      return {
        background: 'rgba(100, 200, 255, 0.05)',
        border: '1px solid rgba(100, 200, 255, 0.15)',
        color: '#9ca3af',
        transition: 'all 0.3s ease',
      }
    }
    if (agent.color === 'gradient') {
      return {
        background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
        border: '1.5px solid rgba(168, 85, 247, 0.4)',
        color: '#ffffff',
        boxShadow: '0 4px 20px rgba(168, 85, 247, 0.4)',
      }
    }
    return {
      background: `linear-gradient(135deg, ${colorMap[agent.color]}20, ${colorMap[agent.color]}10)`,
      border: `1.5px solid ${colorMap[agent.color]}40`,
      color: colorMap[agent.color],
      boxShadow: `0 0 16px ${colorMap[agent.color]}20`,
    }
  }

  return (
    <div className="w-full">
      {/* Agent Selector Row */}
      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center gap-2 text-xs text-gray-400 flex-shrink-0">
          <Bot size={14} />
          <span>Agent:</span>
        </div>

        {/* Agent Pills - Quick Select */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 flex-1">
          {allAgents.map((agent) => (
            <button
              key={agent.id}
              onClick={() => selectAgent(agent)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
                selectedAgent.id === agent.id ? '' : 'hover:opacity-80'
              }`}
              style={getButtonStyle(agent, selectedAgent.id === agent.id)}
            >
              <span style={{ color: agent.color === 'gradient' ? '#fff' : colorMap[agent.color] }}>
                {agent.icon}
              </span>
              <span>{agent.name}</span>
            </button>
          ))}
        </div>

        {/* Dropdown Toggle for Details */}
        <div className="relative flex-shrink-0" ref={dropdownRef}>
          <button
            onClick={() => setShowAgentDropdown(!showAgentDropdown)}
            className="p-1.5 rounded-lg transition-colors"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#9ca3af',
            }}
          >
            <ChevronDown size={14} className={`transition-transform ${showAgentDropdown ? 'rotate-180' : ''}`} />
          </button>

          {/* Agent Dropdown */}
           {showAgentDropdown && (
             <div
               className="absolute bottom-full mb-2 right-0 py-2 rounded-xl shadow-xl z-50 min-w-64 animate-fadeIn"
               style={{
                 background: 'linear-gradient(135deg, rgba(15, 20, 35, 0.98) 0%, rgba(10, 15, 30, 0.98) 100%)',
                 border: '1.5px solid rgba(100, 200, 255, 0.2)',
                 backdropFilter: 'blur(20px)',
                 boxShadow: '0 8px 32px rgba(34, 211, 238, 0.15)',
               }}
             >
              <div className="px-3 py-2 mb-1">
                <span className="text-xs text-gray-500 uppercase tracking-wide">Select Agent</span>
              </div>
              {allAgents.map((agent) => (
                <button
                  key={agent.id}
                  onClick={() => selectAgent(agent)}
                  className={`w-full px-3 py-2 text-left text-sm flex items-center gap-3 transition-colors ${
                    selectedAgent.id === agent.id ? '' : 'hover:bg-white/5'
                  }`}
                  style={{
                    background: selectedAgent.id === agent.id ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
                  }}
                >
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{
                      background: agent.color === 'gradient'
                        ? 'linear-gradient(135deg, #7c3aed, #a855f7)'
                        : `${colorMap[agent.color]}20`,
                      color: agent.color === 'gradient' ? '#fff' : colorMap[agent.color],
                    }}
                  >
                    {agent.icon}
                  </span>
                  <div>
                    <div className="font-medium text-white text-sm">{agent.name}</div>
                    <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                      {agent.description}
                    </div>
                  </div>
                  {selectedAgent.id === agent.id && (
                    <span className="ml-auto text-cyan-400">✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Input Bar */}
      <div
        className="flex items-end gap-3 px-4 py-3 rounded-lg transition-all duration-300"
        style={{
          background: '#40414f',
          border: '1px solid #10a37f',
          borderRadius: '8px',
          backdropFilter: 'none',
          boxShadow: 'none',
        }}
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          rows={1}
          className="flex-1 bg-transparent text-white placeholder-gray-500 text-sm focus:outline-none resize-none max-h-32 leading-relaxed"
          style={{ minHeight: '24px' }}
        />

        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="flex-shrink-0 p-2.5 rounded-md transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-80 active:scale-95"
          style={{
            background: input.trim() && !isLoading ? '#10a37f' : '#555555',
            color: 'white',
            boxShadow: 'none',
            transition: 'all 0.2s ease',
          }}
        >
          <Send size={16} />
        </button>
      </div>

      {/* Helper text */}
      <p className="text-xs mt-2 text-center" style={{ color: 'rgba(255,255,255,0.3)' }}>
        Press <kbd className="px-1.5 py-0.5 rounded text-xs mx-1" style={{ background: 'rgba(255,255,255,0.1)' }}>Enter</kbd> to send
      </p>
    </div>
  )
}

export default ChatInput
