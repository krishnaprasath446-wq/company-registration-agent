import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { applicationAPI } from '../services/api'
import ProgressTracker from '../components/ProgressTracker'
import { BarChart3, Loader2, AlertCircle, FileText, Bot, ArrowRight, Hash } from 'lucide-react'

const statusColor = {
  'Application Created':              'badge-blue',
  'Business Information Pending':     'badge-yellow',
  'AI Requirement Analysis Completed':'badge-blue',
  'Document Checklist Generated':     'badge-blue',
  'Documents Pending':                'badge-yellow',
  'Documents Uploaded':               'badge-blue',
  'Document Validation Completed':    'badge-blue',
  'Expert Review Pending':            'badge-purple',
  'Changes Requested':                'badge-yellow',
  'Ready for Submission':             'badge-green',
  'Submitted':                        'badge-green',
  'Completed':                        'badge-green',
}

export default function ApplicationTracking() {
  const [applications, setApplications] = useState([])
  const [selected,     setSelected]     = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState('')

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await applicationAPI.getAll()
        setApplications(res.data.applications)
        if (res.data.applications.length) {
          setSelected(res.data.applications[0])
        }
      } catch {
        setError('Failed to load applications.')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-80">
      <Loader2 className="w-7 h-7 animate-spin text-primary" />
    </div>
  )

  if (error) return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="alert-error flex items-center gap-2"><AlertCircle className="w-4 h-4" />{error}</div>
    </div>
  )

  if (!applications.length) return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold text-gray-900">Application Tracking</h1>
      </div>
      <div className="card text-center py-16">
        <FileText className="w-12 h-12 text-gray-200 mx-auto mb-3" />
        <p className="text-gray-500 font-medium">No application started yet</p>
        <p className="text-sm text-gray-400 mt-1 mb-5">Complete your business information to start the registration process.</p>
        <Link to="/business" className="btn-primary text-sm inline-flex items-center gap-2">
          Start Business Onboarding <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Application Tracking</h1>
          <p className="text-gray-500 text-sm mt-0.5">Track your registration progress in real time</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Application list */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Your Applications</h2>
          {applications.map((app) => (
            <button
              key={app._id}
              onClick={() => setSelected(app)}
              className={`w-full text-left card p-4 transition-all ${
                selected?._id === app._id ? 'border-2 border-primary' : 'hover:shadow-card-hover'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">
                    {app.businessId?.businessName || 'Unnamed Business'}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Hash className="w-3 h-3 text-gray-400" />
                    <p className="text-xs text-gray-400 font-mono">{app.applicationNumber}</p>
                  </div>
                </div>
              </div>
              <div className="mt-2">
                <span className={`badge ${statusColor[app.currentStatus] || 'badge-gray'} text-xs`}>
                  {app.currentStatus}
                </span>
              </div>
              {app.businessId?.businessStructure && (
                <p className="text-xs text-gray-400 mt-1">{app.businessId.businessStructure}</p>
              )}
            </button>
          ))}
        </div>

        {/* Progress detail */}
        {selected && (
          <div className="lg:col-span-2 space-y-4">
            {/* Application summary card */}
            <div className="card">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="font-bold text-gray-900 text-lg">
                    {selected.businessId?.businessName || 'Application Details'}
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5 font-mono">{selected.applicationNumber}</p>
                </div>
                <span className={`badge ${statusColor[selected.currentStatus] || 'badge-gray'}`}>
                  {selected.currentStatus}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400 text-xs">Registration Type</p>
                  <p className="font-medium text-gray-800 mt-0.5">
                    {selected.registrationType || selected.businessId?.businessStructure || 'Not determined yet'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Industry</p>
                  <p className="font-medium text-gray-800 mt-0.5">
                    {selected.businessId?.industry || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Started</p>
                  <p className="font-medium text-gray-800 mt-0.5">
                    {new Date(selected.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Last Updated</p>
                  <p className="font-medium text-gray-800 mt-0.5">
                    {new Date(selected.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>

              {selected.adminComment && (
                <div className="alert-warning mt-4 text-sm">
                  <strong>Admin Comment:</strong> {selected.adminComment}
                </div>
              )}

              {/* Quick actions */}
              <div className="flex gap-3 mt-5 pt-4 border-t border-gray-100">
                <Link to="/ai-assistant" className="btn-primary text-sm flex items-center gap-2">
                  <Bot className="w-4 h-4" /> AI Assistant
                </Link>
                <Link to="/documents" className="btn-outline text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Documents
                </Link>
              </div>
            </div>

            {/* Timeline */}
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-5">Registration Timeline</h3>
              <ProgressTracker
                currentStatus={selected.currentStatus}
                statusHistory={selected.statusHistory}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
