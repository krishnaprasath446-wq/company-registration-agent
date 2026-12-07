import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../services/api'
import {
  Shield, Users, FileText, Clock, AlertTriangle,
  CheckCircle2, Loader2, ArrowRight, Hash
} from 'lucide-react'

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

export default function AdminDashboard() {
  const [stats,    setStats]    = useState(null)
  const [recent,   setRecent]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminAPI.getDashboard()
        setStats(res.data.stats)
        setRecent(res.data.recentApplications)
      } catch {
        setError('Failed to load dashboard data.')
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

  const statCards = stats ? [
    { label: 'Total Customers',     value: stats.totalUsers,        icon: Users,         color: 'bg-blue-50 text-blue-600'   },
    { label: 'Total Applications',  value: stats.totalApplications, icon: FileText,      color: 'bg-purple-50 text-purple-600'},
    { label: 'Awaiting Documents',  value: stats.pendingDocuments,  icon: Clock,         color: 'bg-yellow-50 text-yellow-600'},
    { label: 'Pending Review',      value: stats.pendingReview,     icon: AlertTriangle, color: 'bg-orange-50 text-orange-600'},
    { label: 'Changes Requested',   value: stats.changesRequested,  icon: AlertTriangle, color: 'bg-red-50 text-red-600'     },
    { label: 'Completed',           value: stats.completed,         icon: CheckCircle2,  color: 'bg-green-50 text-green-600' },
  ] : []

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Overview of all registrations and applications</p>
        </div>
      </div>

      {error && <div className="alert-error text-sm mb-4">{error}</div>}

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card text-center p-4">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mx-auto mb-2`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-tight">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent applications */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Recent Applications</h2>
          <Link to="/admin/applications" className="text-sm text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="text-sm text-gray-500 py-8 text-center">No applications yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-th">Applicant</th>
                  <th className="table-th">Application #</th>
                  <th className="table-th">Business</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Date</th>
                  <th className="table-th"></th>
                </tr>
              </thead>
              <tbody>
                {recent.map((app) => (
                  <tr key={app._id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-td">
                      <p className="font-medium text-gray-800">{app.userId?.name}</p>
                      <p className="text-xs text-gray-400">{app.userId?.email}</p>
                    </td>
                    <td className="table-td font-mono text-xs text-gray-500">{app.applicationNumber}</td>
                    <td className="table-td">
                      <p className="text-sm">{app.businessId?.businessName || '—'}</p>
                      <p className="text-xs text-gray-400">{app.businessId?.businessStructure || '—'}</p>
                    </td>
                    <td className="table-td">
                      <span className={`badge ${statusColor[app.currentStatus] || 'badge-gray'} text-xs`}>
                        {app.currentStatus}
                      </span>
                    </td>
                    <td className="table-td text-xs text-gray-500">
                      {new Date(app.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="table-td">
                      <Link
                        to={`/admin/applications/${app._id}`}
                        className="text-primary text-xs font-medium hover:underline"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
