'use client'

import { useRef, useState } from 'react'
import { Send } from 'lucide-react'

interface ChatInputProps {
  onSendMessage: (message: string) => void
  isLoading: boolean
  placeholder?: string
}

const ChatInput = ({
  onSendMessage,
  isLoading,
  placeholder = 'Ask anything...',
}: ChatInputProps) => {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setInput(value)

    // Auto-resize textarea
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
      onSendMessage(input)
      setInput('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  return (
    <div className="border-t border-gray-700 bg-gray-900 px-4 py-6">
      <div className="max-w-4xl mx-auto">
        {/* Message input - Pill shaped */}
        <div className="flex gap-3 items-end bg-gray-800 rounded-full px-4 py-3 focus-within:ring-2 focus-within:ring-gray-600 transition-all">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isLoading}
            rows={1}
            className="flex-1 bg-transparent text-gray-100 placeholder-gray-500 text-sm focus:outline-none resize-none max-h-32"
          />

          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="flex-shrink-0 p-2 rounded-full text-gray-400 hover:text-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors hover:bg-gray-700"
            title="Send message (Enter to send, Shift+Enter for new line)"
          >
            <Send size={18} />
          </button>
        </div>

        {/* Helper text */}
        <p className="text-xs text-gray-500 mt-3 text-center">
          Press <kbd className="px-2 py-0.5 rounded bg-gray-800 text-gray-400 text-xs mx-1">Enter</kbd> to send
        </p>
      </div>
    </div>
  )
}

export default ChatInput
