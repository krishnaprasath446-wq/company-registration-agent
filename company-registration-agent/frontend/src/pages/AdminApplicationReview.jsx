import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { adminAPI } from '../services/api'
import ProgressTracker from '../components/ProgressTracker'
import {
  ClipboardList, Loader2, CheckCircle2, AlertTriangle,
  ArrowLeft, User, Building2, FileText, Send
} from 'lucide-react'

const APPLICATION_STATUSES = [
  'Application Created','Business Information Pending',
  'AI Requirement Analysis Completed','Document Checklist Generated',
  'Documents Pending','Documents Uploaded','Document Validation Completed',
  'Expert Review Pending','Changes Requested','Ready for Submission',
  'Submitted','Completed',
]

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

export default function AdminApplicationReview() {
  const { id }     = useParams()
  const navigate   = useNavigate()

  // If no id, show application list
  if (!id) return <ApplicationList />

  return <ApplicationDetail id={id} />
}

// ─── Application List (no id) ─────────────────────────────────────────────────

function ApplicationList() {
  const [applications, setApplications] = useState([])
  const [loading,      setLoading]      = useState(true)
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminAPI.getApplications(statusFilter ? { status: statusFilter } : {})
        setApplications(res.data.applications)
      } catch {}
      finally { setLoading(false) }
    }
    fetch()
  }, [statusFilter])

  if (loading) return <div className="flex items-center justify-center h-80"><Loader2 className="w-7 h-7 animate-spin text-primary" /></div>

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <ClipboardList className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold text-gray-900">All Applications</h1>
      </div>

      {/* Filter */}
      <div className="flex gap-3 mb-5">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-select max-w-xs"
        >
          <option value="">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {applications.length === 0 ? (
        <div className="card text-center py-16">
          <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">No applications found.</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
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
              {applications.map((app) => (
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
                    <Link to={`/admin/applications/${app._id}`} className="text-primary text-xs font-medium hover:underline">
                      Review →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ─── Application Detail ───────────────────────────────────────────────────────

function ApplicationDetail({ id }) {
  const navigate = useNavigate()
  const [data,       setData]       = useState(null)
  const [documents,  setDocuments]  = useState([])
  const [loading,    setLoading]    = useState(true)
  const [reviewing,  setReviewing]  = useState(false)
  const [newStatus,  setNewStatus]  = useState('')
  const [comment,    setComment]    = useState('')
  const [success,    setSuccess]    = useState('')
  const [error,      setError]      = useState('')

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminAPI.getApplicationById(id)
        setData(res.data.application)
        setDocuments(res.data.documents)
        setNewStatus(res.data.application.currentStatus)
      } catch { setError('Application not found.') }
      finally  { setLoading(false) }
    }
    fetch()
  }, [id])

  const handleReview = async () => {
    if (!newStatus) return
    setReviewing(true)
    setError('')
    setSuccess('')
    try {
      const res = await adminAPI.reviewApp(id, { status: newStatus, comment })
      setData(res.data.application)
      setSuccess('Application updated and applicant notified.')
      setComment('')
    } catch (err) {
      setError(err.response?.data?.message || 'Review failed.')
    } finally {
      setReviewing(false)
    }
  }

  if (loading) return <div className="flex items-center justify-center h-80"><Loader2 className="w-7 h-7 animate-spin text-primary" /></div>
  if (error && !data) return <div className="p-6"><div className="alert-error">{error}</div></div>

  const app = data
  const biz = app.businessId

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Back */}
      <button onClick={() => navigate('/admin/applications')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary mb-5 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to applications
      </button>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{biz?.businessName || 'Application Review'}</h1>
          <p className="text-sm text-gray-500 font-mono mt-0.5">{app.applicationNumber}</p>
        </div>
        <span className={`badge ${statusColor[app.currentStatus] || 'badge-gray'}`}>
          {app.currentStatus}
        </span>
      </div>

      {success && <div className="alert-success flex items-center gap-2 text-sm mb-4"><CheckCircle2 className="w-4 h-4" />{success}</div>}
      {error   && <div className="alert-error  flex items-center gap-2 text-sm mb-4"><AlertTriangle className="w-4 h-4" />{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: detail + review */}
        <div className="lg:col-span-2 space-y-5">

          {/* Applicant Info */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4">
              <User className="w-4 h-4 text-primary" /> Applicant
            </h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Name',    app.userId?.name],
                ['Email',   app.userId?.email],
                ['Mobile',  app.userId?.mobile],
                ['Joined',  new Date(app.userId?.createdAt).toLocaleDateString('en-IN')],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs text-gray-400">{k}</p>
                  <p className="font-medium text-gray-800">{v || '—'}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Business Info */}
          {biz && (
            <div className="card">
              <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4">
                <Building2 className="w-4 h-4 text-primary" /> Business Details
              </h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Business Name',      biz.businessName],
                  ['Structure',          biz.businessStructure],
                  ['Industry',           biz.industry],
                  ['State',              biz.location?.state],
                  ['Investment',         biz.estimatedInvestment],
                  ['No. of Founders',    biz.numberOfFounders?.toString()],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-xs text-gray-400">{k}</p>
                    <p className="font-medium text-gray-800">{v || '—'}</p>
                  </div>
                ))}
              </div>
              {biz.businessActivity && (
                <div className="mt-3">
                  <p className="text-xs text-gray-400">Business Activity</p>
                  <p className="text-sm text-gray-700 mt-0.5">{biz.businessActivity}</p>
                </div>
              )}
            </div>
          )}

          {/* Documents */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4">
              <FileText className="w-4 h-4 text-primary" /> Documents ({documents.length})
            </h2>
            {documents.length === 0 ? (
              <p className="text-sm text-gray-500">No documents uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div key={doc._id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                    <div>
                      <p className="font-medium text-gray-800">{doc.documentType}</p>
                      <p className="text-xs text-gray-400">{doc.originalName} · {(doc.sizeBytes/1024).toFixed(1)} KB</p>
                    </div>
                    <span className={`badge badge-${doc.validationStatus === 'passed' ? 'green' : doc.validationStatus === 'failed' ? 'red' : 'yellow'}`}>
                      {doc.validationStatus}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Review action */}
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Send className="w-4 h-4 text-primary" /> Review Decision
            </h2>
            <div className="space-y-4">
              <div>
                <label className="form-label">Update Status</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="form-select">
                  {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Comment (sent to applicant)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  placeholder="e.g., Please re-upload a clearer copy of the PAN card."
                  className="form-input resize-none"
                />
              </div>
              <button
                onClick={handleReview}
                disabled={reviewing}
                className="btn-primary text-sm flex items-center gap-2"
              >
                {reviewing ? <><span className="spinner" /> Submitting...</> : <><Send className="w-4 h-4" /> Submit Review</>}
              </button>
            </div>
          </div>
        </div>

        {/* Right: timeline */}
        <div className="card h-fit">
          <h3 className="font-semibold text-gray-800 mb-4">Status Timeline</h3>
          <ProgressTracker
            currentStatus={app.currentStatus}
            statusHistory={app.statusHistory}
          />
        </div>
      </div>
    </div>
  )
}
