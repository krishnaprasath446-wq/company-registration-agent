import React from 'react'
import { ClipboardList, Construction } from 'lucide-react'

export default function AdminApplicationReview() {
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <ClipboardList className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold text-gray-900">Application Review</h1>
      </div>
      <div className="card text-center py-16">
        <Construction className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 font-medium">Admin application review — coming in Phase 10</p>
        <p className="text-sm text-gray-400 mt-1">Review submitted documents, approve/reject stages, add comments</p>
      </div>
    </div>
  )
}
