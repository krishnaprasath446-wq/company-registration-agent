import React from 'react'
import { FileText, Construction } from 'lucide-react'

export default function Documents() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <FileText className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
      </div>
      <div className="card text-center py-16">
        <Construction className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 font-medium">Document upload & management — coming in Phase 8</p>
        <p className="text-sm text-gray-400 mt-1">Upload, validate, and generate registration documents</p>
      </div>
    </div>
  )
}
