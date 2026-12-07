import React from 'react'
import { Bot, Construction } from 'lucide-react'

export default function AIAssistant() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Bot className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold text-gray-900">AI Registration Assistant</h1>
      </div>
      <div className="card text-center py-16">
        <Construction className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 font-medium">AI Agent with Gemini function calling — coming in Phase 6</p>
        <p className="text-sm text-gray-400 mt-1">Context-aware conversations with 9 backend agent tools</p>
      </div>
    </div>
  )
}
