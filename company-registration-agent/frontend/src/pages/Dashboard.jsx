import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Building2, Bot, FileText, ClipboardList,
  ArrowRight, CheckCircle2, Clock, AlertCircle
} from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuth()

  const quickActions = [
    { to: '/business',        icon: Building2,     label: 'Business Info',     desc: 'Enter or update your business details',      color: 'bg-blue-50 text-blue-600' },
    { to: '/ai-assistant',    icon: Bot,           label: 'AI Assistant',      desc: 'Chat with the AI registration agent',         color: 'bg-purple-50 text-purple-600' },
    { to: '/recommendations', icon: ClipboardList, label: 'Recommendations',   desc: 'View your registration recommendation',       color: 'bg-green-50 text-green-600' },
    { to: '/documents',       icon: FileText,      label: 'Documents',         desc: 'Upload and manage your documents',            color: 'bg-yellow-50 text-yellow-600' },
  ]

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's an overview of your registration progress.</p>
      </div>

      {/* Status banner */}
      <div className="alert-info flex items-center gap-3 mb-8">
        <Clock className="w-5 h-5 flex-shrink-0" />
        <div>
          <p className="font-semibold text-sm">Application Status: Business Information Pending</p>
          <p className="text-xs mt-0.5">Complete your business onboarding to get your personalised registration checklist.</p>
        </div>
        <Link to="/business" className="ml-auto btn-primary text-xs whitespace-nowrap">
          Complete Now
        </Link>
      </div>

      {/* Quick actions */}
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {quickActions.map(({ to, icon: Icon, label, desc, color }) => (
          <Link key={to} to={to} className="card-hover group">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="font-semibold text-gray-800 text-sm mb-1">{label}</p>
            <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
            <div className="flex items-center gap-1 mt-3 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              Open <ArrowRight className="w-3 h-3" />
            </div>
          </Link>
        ))}
      </div>

      {/* Progress overview */}
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Registration Checklist</h2>
      <div className="card">
        <div className="space-y-3">
          {[
            { label: 'Create account',               done: true  },
            { label: 'Complete business information', done: false },
            { label: 'AI analysis completed',         done: false },
            { label: 'Document checklist generated',  done: false },
            { label: 'Documents uploaded',            done: false },
            { label: 'Expert review',                 done: false },
          ].map(({ label, done }) => (
            <div key={label} className="flex items-center gap-3">
              {done
                ? <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                : <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
              }
              <span className={`text-sm ${done ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                {label}
              </span>
            </div>
          ))}
        </div>
        <Link to="/tracking" className="btn-outline mt-5 text-sm">
          View Full Progress Tracker
        </Link>
      </div>
    </div>
  )
}
