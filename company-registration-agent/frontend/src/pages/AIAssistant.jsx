import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { aiAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  Bot, Send, Trash2, Loader2, User,
  Sparkles, AlertCircle, ChevronDown, Building2
} from 'lucide-react'

// ─── Suggested starter questions ─────────────────────────────────────────────

const SUGGESTIONS = [
  'What business structure suits 2 founders planning to raise funding?',
  'What documents do I need for a Private Limited Company?',
  'What is the difference between an LLP and a Pvt Ltd?',
  'Check what information is missing from my profile.',
  'What is my current application status?',
  'How long does company registration take in India?',
  'What is the minimum investment required to start a Pvt Ltd?',
  'Which structure is best for a solo IT consultant?',
]

// ─── Markdown-lite renderer (bold, bullets, links) ───────────────────────────

function renderMessage(text) {
  if (!text) return null

  // Convert **bold** → <strong>
  // Convert bullet lines starting with - or *
  // Convert numbered lists
  const lines = text.split('\n')
  const elements = []
  let   key     = 0

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) { elements.push(<br key={key++} />); continue }

    // Bold: **text**
    const parts = trimmed.split(/(\*\*[^*]+\*\*)/)
    const rendered = parts.map((p, i) =>
      p.startsWith('**') && p.endsWith('**')
        ? <strong key={i}>{p.slice(2, -2)}</strong>
        : p
    )

    if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      elements.push(
        <div key={key++} className="flex items-start gap-2 my-0.5">
          <span className="text-primary mt-1 text-xs flex-shrink-0">•</span>
          <span>{rendered.map((r, i) => <React.Fragment key={i}>{r}</React.Fragment>)}</span>
        </div>
      )
    } else if (/^\d+\./.test(trimmed)) {
      elements.push(
        <div key={key++} className="flex items-start gap-2 my-0.5">
          <span className="text-primary font-semibold text-xs flex-shrink-0 mt-0.5">{trimmed.match(/^\d+/)[0]}.</span>
          <span>{rendered.map((r, i) => <React.Fragment key={i}>{r}</React.Fragment>)}</span>
        </div>
      )
    } else if (trimmed.startsWith('###') || trimmed.startsWith('##')) {
      const heading = trimmed.replace(/^#+\s*/, '')
      elements.push(
        <p key={key++} className="font-semibold text-gray-800 mt-3 mb-1 text-sm">{heading}</p>
      )
    } else {
      elements.push(
        <p key={key++} className="my-0.5 leading-relaxed">
          {rendered.map((r, i) => <React.Fragment key={i}>{r}</React.Fragment>)}
        </p>
      )
    }
  }
  return elements
}

// ─── Message bubble ───────────────────────────────────────────────────────────

function MessageBubble({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mb-1">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}

      {/* Bubble */}
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
        isUser
          ? 'bg-primary text-white rounded-br-sm'
          : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm'
      }`}>
        {isUser
          ? <p className="whitespace-pre-wrap">{msg.content}</p>
          : <div className="space-y-0.5">{renderMessage(msg.content)}</div>
        }
        <p className={`text-xs mt-1.5 ${isUser ? 'text-blue-200' : 'text-gray-400'} text-right`}>
          {new Date(msg.timestamp || Date.now()).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>

      {isUser && (
        <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0 mb-1">
          <User className="w-4 h-4 text-gray-500" />
        </div>
      )}
    </div>
  )
}

// ─── Typing indicator ─────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 justify-start">
      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-primary/40 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AIAssistant() {
  const { user } = useAuth()

  const [messages,     setMessages]     = useState([])
  const [input,        setInput]        = useState('')
  const [loading,      setLoading]      = useState(false)
  const [fetching,     setFetching]     = useState(true)
  const [error,        setError]        = useState('')
  const [showSuggests, setShowSuggests] = useState(true)
  const [toolsUsed,    setToolsUsed]    = useState([])

  const bottomRef  = useRef(null)
  const inputRef   = useRef(null)

  // Load existing conversation on mount
  useEffect(() => {
    const load = async () => {
      try {
        const res = await aiAPI.getConversation()
        if (res.data.messages?.length) {
          setMessages(res.data.messages)
          setShowSuggests(false)
        }
      } catch {}
      finally { setFetching(false) }
    }
    load()
  }, [])

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return

    setInput('')
    setError('')
    setShowSuggests(false)
    setToolsUsed([])

    // Optimistic update
    setMessages((prev) => [...prev, {
      role:      'user',
      content:   msg,
      timestamp: new Date().toISOString(),
    }])
    setLoading(true)

    try {
      const res = await aiAPI.chat({ message: msg })
      setMessages((prev) => [...prev, {
        role:      'assistant',
        content:   res.data.reply,
        timestamp: new Date().toISOString(),
      }])
      if (res.data.toolsUsed?.length) setToolsUsed(res.data.toolsUsed)
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to get a response. Please try again.'
      setError(errMsg)
      // Remove optimistic message on failure
      setMessages((prev) => prev.slice(0, -1))
    } finally {
      setLoading(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = async () => {
    if (!window.confirm('Clear conversation history?')) return
    try {
      await aiAPI.clearConversation()
      setMessages([])
      setShowSuggests(true)
      setToolsUsed([])
    } catch {}
  }

  return (
    <div className="flex flex-col h-screen max-h-screen bg-gray-50">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900">AI Registration Assistant</h1>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
              <span className="text-xs text-gray-500">Powered by Gemini · Context-aware</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {toolsUsed.length > 0 && (
            <div className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full">
              <Sparkles className="w-3 h-3" />
              {toolsUsed.length} tool{toolsUsed.length > 1 ? 's' : ''} used
            </div>
          )}
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1 text-gray-500"
              title="Clear conversation"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">

        {fetching ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Welcome message */}
            {messages.length === 0 && (
              <div className="flex items-end gap-2 justify-start">
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mb-1">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm max-w-[80%]">
                  <p className="text-sm font-semibold text-gray-900 mb-1">Hello, {user?.name?.split(' ')[0]}! 👋</p>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    I'm your AI registration assistant. I can help you understand which business structure suits you,
                    what documents you need, and guide you through the registration process.
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    I use verified MCA and government rules — I never invent legal requirements.
                  </p>
                </div>
              </div>
            )}

            {/* Messages */}
            {messages.map((msg, i) => (
              <MessageBubble key={i} msg={msg} />
            ))}

            {/* Typing indicator */}
            {loading && <TypingIndicator />}

            {/* Error */}
            {error && (
              <div className="alert-error flex items-center gap-2 text-sm mx-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}
          </>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {showSuggests && !fetching && (
        <div className="px-4 pb-2">
          <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Try asking:
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.slice(0, 4).map((s) => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="text-xs bg-white border border-gray-200 rounded-full px-3 py-1.5 text-gray-600 hover:border-primary hover:text-primary transition-all"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="px-4 pb-1">
        <p className="text-xs text-gray-400 text-center">
          AI responses are for guidance only and do not constitute legal advice.
          Verify requirements with a qualified professional before submission.
        </p>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 flex-shrink-0">
        <div className="flex items-end gap-2 max-w-4xl mx-auto">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about registration, documents, business structures..."
            rows={1}
            disabled={loading}
            className="form-input flex-1 resize-none py-2.5 text-sm max-h-28 overflow-y-auto"
            style={{ lineHeight: '1.5' }}
            onInput={(e) => {
              e.target.style.height = 'auto'
              e.target.style.height = `${Math.min(e.target.scrollHeight, 112)}px`
            }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="btn-primary p-2.5 flex-shrink-0 rounded-xl disabled:opacity-40"
          >
            {loading
              ? <Loader2 className="w-5 h-5 animate-spin" />
              : <Send className="w-5 h-5" />
            }
          </button>
        </div>
        <p className="text-center text-xs text-gray-300 mt-1.5">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  )
}
