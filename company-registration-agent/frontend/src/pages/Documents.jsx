import React, { useEffect, useState } from 'react'
import { documentAPI, applicationAPI } from '../services/api'
import DocumentUpload from '../components/DocumentUpload'
import {
  FileText, CheckCircle2, AlertTriangle, XCircle,
  Clock, Download, RefreshCw, Loader2, Plus, ChevronDown, ChevronUp
} from 'lucide-react'

const validationIcon = {
  passed:  <CheckCircle2 className="w-4 h-4 text-green-500" />,
  warning: <AlertTriangle className="w-4 h-4 text-yellow-500" />,
  failed:  <XCircle       className="w-4 h-4 text-red-500" />,
  pending: <Clock         className="w-4 h-4 text-gray-400" />,
}
const validationBadge = {
  passed:  'badge-green',
  warning: 'badge-yellow',
  failed:  'badge-red',
  pending: 'badge-gray',
}

const GENERATE_TYPES = [
  'Company Incorporation Sheet',
  'Founder Information Sheet',
  'Business Declaration',
]

function DocumentRow({ doc, onValidate, onDownload, validating }) {
  const [expanded, setExpanded] = useState(false)
  const ext = doc.originalName?.split('.').pop()?.toUpperCase() || 'FILE'

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <div className="flex items-center gap-4 px-4 py-3 bg-white">
        {/* File icon */}
        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
          <FileText className="w-5 h-5 text-primary" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-800 text-sm truncate">{doc.originalName}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-gray-400">{doc.documentType}</span>
            <span className="text-gray-200">•</span>
            <span className="text-xs text-gray-400">{(doc.sizeBytes / 1024).toFixed(1)} KB</span>
            {doc.isGenerated && <span className="badge badge-purple text-xs">AI Generated</span>}
          </div>
        </div>

        {/* Validation badge */}
        <div className="flex items-center gap-2">
          {validationIcon[doc.validationStatus]}
          <span className={`badge ${validationBadge[doc.validationStatus]}`}>
            {doc.validationStatus}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {doc.validationStatus === 'pending' && (
            <button
              onClick={() => onValidate(doc._id)}
              disabled={validating === doc._id}
              className="btn-outline text-xs py-1 px-2"
              title="Validate"
            >
              {validating === doc._id
                ? <Loader2 className="w-3 h-3 animate-spin" />
                : <RefreshCw className="w-3 h-3" />}
            </button>
          )}
          <button
            onClick={() => onDownload(doc._id, doc.originalName)}
            className="btn-outline text-xs py-1 px-2"
            title="Download"
          >
            <Download className="w-3 h-3" />
          </button>
          {doc.validationResults?.length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="btn-outline text-xs py-1 px-2"
            >
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}
        </div>
      </div>

      {/* Validation results */}
      {expanded && doc.validationResults?.length > 0 && (
        <div className="bg-gray-50 border-t border-gray-100 px-4 py-3 space-y-2">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Validation Results</p>
          {doc.validationResults.map((r, i) => (
            <div key={i} className="flex items-start gap-2 text-xs">
              {validationIcon[r.status]}
              <div>
                <span className="font-medium text-gray-700">{r.field}:</span>
                <span className="text-gray-500 ml-1">{r.message}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Documents() {
  const [documents,    setDocuments]    = useState([])
  const [application,  setApplication]  = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [showUpload,   setShowUpload]   = useState(false)
  const [generating,   setGenerating]   = useState(false)
  const [validating,   setValidating]   = useState(null)
  const [genType,      setGenType]      = useState('')
  const [genSuccess,   setGenSuccess]   = useState('')
  const [error,        setError]        = useState('')

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const appRes = await applicationAPI.getAll()
      const apps   = appRes.data.applications
      if (apps.length) {
        setApplication(apps[0])
        const docRes = await documentAPI.getByApp(apps[0]._id)
        setDocuments(docRes.data.documents)
      } else {
        const docRes = await documentAPI.getByApp('all')
        setDocuments(docRes.data.documents)
      }
    } catch {
      setError('Failed to load documents.')
    } finally {
      setLoading(false)
    }
  }

  const handleValidate = async (docId) => {
    setValidating(docId)
    try {
      const res = await documentAPI.validate({ documentId: docId })
      setDocuments((prev) => prev.map((d) => d._id === docId ? res.data.document : d))
    } catch (err) {
      setError(err.response?.data?.message || 'Validation failed.')
    } finally {
      setValidating(null)
    }
  }

  const handleDownload = async (docId, name) => {
    try {
      const res  = await documentAPI.download(docId)
      const url  = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href  = url
      link.setAttribute('download', name)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      setError('Download failed.')
    }
  }

  const handleGenerate = async () => {
    if (!genType) return
    setGenerating(true)
    setGenSuccess('')
    try {
      const res = await documentAPI.generate({
        documentType:  genType,
        applicationId: application?._id,
      })
      setDocuments((prev) => [res.data.document, ...prev])
      setGenSuccess(`"${genType}" generated successfully!`)
      setGenType('')
    } catch (err) {
      setError(err.response?.data?.message || 'Generation failed.')
    } finally {
      setGenerating(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-80">
      <Loader2 className="w-7 h-7 animate-spin text-primary" />
    </div>
  )

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FileText className="w-6 h-6 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
            <p className="text-sm text-gray-500 mt-0.5">Upload, validate, and generate registration documents</p>
          </div>
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="btn-primary text-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Upload Document
        </button>
      </div>

      {error && <div className="alert-error text-sm mb-4 flex items-center gap-2"><XCircle className="w-4 h-4 flex-shrink-0" />{error}</div>}

      {/* Upload panel */}
      {showUpload && (
        <div className="card mb-6">
          <h2 className="font-semibold text-gray-800 mb-4">Upload a Document</h2>
          <DocumentUpload
            applicationId={application?._id}
            onUploaded={(doc) => {
              setDocuments((prev) => [doc, ...prev])
              setShowUpload(false)
            }}
          />
        </div>
      )}

      {/* Generate documents */}
      <div className="card mb-6">
        <h2 className="font-semibold text-gray-800 mb-1">Generate Draft Document</h2>
        <p className="text-xs text-gray-500 mb-4">Auto-generates a draft PDF using your business details. <strong>All generated documents are labelled as DRAFT and require professional review.</strong></p>
        <div className="flex gap-3">
          <select
            value={genType}
            onChange={(e) => setGenType(e.target.value)}
            className="form-select flex-1"
          >
            <option value="">Select document to generate...</option>
            {GENERATE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <button
            onClick={handleGenerate}
            disabled={generating || !genType}
            className="btn-primary text-sm whitespace-nowrap"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate PDF'}
          </button>
        </div>
        {genSuccess && <p className="text-sm text-green-600 mt-2 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" />{genSuccess}</p>}
      </div>

      {/* Document list */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Your Documents ({documents.length})
        </h2>

        {documents.length === 0 ? (
          <div className="card text-center py-12">
            <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No documents yet</p>
            <p className="text-sm text-gray-400 mt-1">Upload required documents or generate a draft above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <DocumentRow
                key={doc._id}
                doc={doc}
                onValidate={handleValidate}
                onDownload={handleDownload}
                validating={validating}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
