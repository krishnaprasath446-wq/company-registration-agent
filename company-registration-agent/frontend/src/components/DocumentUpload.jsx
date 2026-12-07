import React, { useState, useRef } from 'react'
import { documentAPI } from '../services/api'
import { Upload, FileText, CheckCircle2, AlertCircle, X, Loader2 } from 'lucide-react'

const DOCUMENT_TYPES = [
  'Identity Proof','Address Proof','PAN Card','Aadhaar Card','Passport Photo',
  'Digital Signature Certificate','Registered Office Proof','NOC from Owner',
  'Partnership Deed','LLP Agreement','MOA Draft','AOA Draft',
  'Founder Information Sheet','Company Incorporation Sheet','Business Declaration','Other',
]

export default function DocumentUpload({ applicationId, onUploaded }) {
  const fileRef = useRef(null)
  const [file,         setFile]         = useState(null)
  const [docType,      setDocType]      = useState('')
  const [uploading,    setUploading]    = useState(false)
  const [error,        setError]        = useState('')
  const [success,      setSuccess]      = useState(false)
  const [dragOver,     setDragOver]     = useState(false)

  const handleFile = (f) => {
    setError('')
    setSuccess(false)
    if (!f) return
    const allowed = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
    if (!allowed.includes(f.type)) {
      setError('Only PDF, JPG, JPEG, and PNG files are allowed.')
      return
    }
    if (f.size > 5 * 1024 * 1024) {
      setError('File size must be under 5 MB.')
      return
    }
    setFile(f)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const handleUpload = async () => {
    if (!file)    { setError('Please select a file.'); return }
    if (!docType) { setError('Please select the document type.'); return }

    const formData = new FormData()
    formData.append('file',         file)
    formData.append('documentType', docType)
    if (applicationId) formData.append('applicationId', applicationId)

    setUploading(true)
    setError('')
    try {
      const res = await documentAPI.upload(formData)
      setSuccess(true)
      setFile(null)
      setDocType('')
      if (onUploaded) onUploaded(res.data.document)
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Document type selector */}
      <div>
        <label className="form-label">Document Type *</label>
        <select
          value={docType}
          onChange={(e) => { setDocType(e.target.value); setError('') }}
          className="form-select"
        >
          <option value="">Select document type...</option>
          {DOCUMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
          dragOver ? 'border-primary bg-blue-50' :
          file     ? 'border-green-400 bg-green-50' :
                     'border-gray-200 hover:border-primary hover:bg-gray-50'
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        {file ? (
          <div className="flex items-center justify-center gap-3">
            <FileText className="w-8 h-8 text-green-500" />
            <div className="text-left">
              <p className="font-semibold text-gray-800 text-sm">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setFile(null) }}
              className="text-gray-400 hover:text-red-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <Upload className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-600">Drop file here or click to browse</p>
            <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG — max 5 MB</p>
          </>
        )}
      </div>

      {/* Feedback */}
      {error   && <div className="alert-error  flex items-center gap-2 text-sm"><AlertCircle  className="w-4 h-4 flex-shrink-0" />{error}</div>}
      {success && <div className="alert-success flex items-center gap-2 text-sm"><CheckCircle2 className="w-4 h-4 flex-shrink-0" />Document uploaded successfully!</div>}

      <button
        type="button"
        onClick={handleUpload}
        disabled={uploading || !file}
        className="btn-primary w-full text-sm"
      >
        {uploading ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</> : <><Upload className="w-4 h-4" /> Upload Document</>}
      </button>
    </div>
  )
}
