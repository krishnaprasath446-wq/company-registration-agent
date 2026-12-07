import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { applicationAPI, businessAPI } from '../services/api'
import {
  Building2, Bot, FileText, ClipboardList,
  ArrowRight, CheckCircle2, Clock, AlertCircle,
  Loader2, Hash
} from 'lucide-react'

const statusStepMap = {
  'Application Created':              0,
  'Business Information Pending':     1,
  'AI Requirement Analysis Completed':2,
  'Document Checklist Generated':     3,
  'Documents Pending':                4,
  'Documents Uploaded':               5,
  'Document Validation Completed':    6,
  'Expert Review Pending':            7,
  'Changes Requested':                7,
  'Ready for Submission':             9,
  'Submitted':                        10,
  'Completed':                        11,
}

const checklist = [
  { label: 'Create account',               key: 0 },
  { label: 'Complete business information', key: 1 },
  { label: 'AI analysis completed',         key: 2 },
  { label: 'Document checklist generated',  key: 3 },
  { label: 'Documents uploaded',            key: 5 },
  { label: 'Expert review',                 key: 7 },
]

export default function Dashboard() {
  const { user } = useAuth()

  const [application, setApplication] = useState(null)
  const [business,    setBusiness]    = useState(null)
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [appRes, bizRes] = await Promise.allSettled([
          applicationAPI.getAll(),
          businessAPI.getAll(),
        ])
        if (appRes.status === 'fulfilled' && appRes.value.data.applications.length) {
          setApplication(appRes.value.data.applications[0])
        }
        if (bizRes.status === 'fulfilled') {
          setBusiness(bizRes.value.data.business)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const currentStepIndex = application ? (statusStepMap[application.currentStatus] ?? 0) : 0

  const quickActions = [
    { to: '/business',        icon: Building2,     label: 'Business Info',     desc: 'Enter or update your business details',    color: 'bg-blue-50 text-blue-600'   },
    { to: '/ai-assistant',    icon: Bot,           label: 'AI Assistant',      desc: 'Chat with the AI registration agent',       color: 'bg-purple-50 text-purple-600'},
    { to: '/recommendations', icon: ClipboardList, label: 'Recommendations',   desc: 'View your registration recommendation',     color: 'bg-green-50 text-green-600' },
    { to: '/documents',       icon: FileText,      label: 'Documents',         desc: 'Upload and manage your documents',          color: 'bg-yellow-50 text-yellow-600'},
  ]

  return (
    <div className="p-6 max-w-5xl mx-auto">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's an overview of your registration progress.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Status banner */}
          {application ? (
            <div className={`flex items-center gap-3 mb-8 rounded-xl p-4 border ${
              application.currentStatus === 'Changes Requested'
                ? 'bg-yellow-50 border-yellow-200'
                : 'bg-blue-50 border-blue-200'
            }`}>
              {application.currentStatus === 'Changes Requested'
                ? <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                : <Clock       className="w-5 h-5 text-blue-600 flex-shrink-0" />
              }
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-800">{application.currentStatus}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Hash className="w-3 h-3 text-gray-400" />
                  <p className="text-xs text-gray-500 font-mono">{application.applicationNumber}</p>
                </div>
                {application.adminComment && (
                  <p className="text-xs text-yellow-800 mt-1">Admin: {application.adminComment}</p>
                )}
              </div>
              <Link to="/tracking" className="btn-primary text-xs whitespace-nowrap">
                View Progress
              </Link>
            </div>
          ) : (
            <div className="alert-info flex items-center gap-3 mb-8">
              <Clock className="w-5 h-5 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-semibold text-sm">Get started with your business registration</p>
                <p className="text-xs mt-0.5">Complete your business onboarding to receive a personalised registration checklist.</p>
              </div>
              <Link to="/business" className="btn-primary text-xs whitespace-nowrap">Start Now</Link>
            </div>
          )}

          {/* Business snapshot */}
          {business && (
            <div className="card mb-8 bg-gradient-to-r from-primary to-[#1a3270] text-white">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-blue-200 text-xs font-semibold uppercase tracking-wide mb-1">Business Profile</p>
                  <h2 className="text-xl font-bold">{business.businessName || 'Your Business'}</h2>
                  <p className="text-blue-200 text-sm mt-0.5">
                    {business.businessStructure || 'Structure not set'} · {business.location?.state || 'Location not set'}
                  </p>
                </div>
                <Link to="/business" className="bg-white/20 hover:bg-white/30 text-white text-xs px-3 py-1.5 rounded-lg transition-all">
                  Edit
                </Link>
              </div>
            </div>
          )}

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

          {/* Checklist */}
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Registration Checklist</h2>
          <div className="card">
            <div className="space-y-3">
              {checklist.map(({ label, key }) => {
                const done = key === 0 || currentStepIndex >= key
                return (
                  <div key={label} className="flex items-center gap-3">
                    {done
                      ? <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                      : <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
                    }
                    <span className={`text-sm ${done ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                      {label}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Progress bar */}
            <div className="mt-5 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                <span>Overall Progress</span>
                <span className="font-semibold text-primary">{Math.round((currentStepIndex / 11) * 100)}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${Math.round((currentStepIndex / 11) * 100)}%` }}
                />
              </div>
            </div>

            <Link to="/tracking" className="btn-outline mt-5 text-sm inline-flex items-center gap-2">
              View Full Progress Tracker <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
