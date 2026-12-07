import React from 'react'
import { BarChart3, Construction } from 'lucide-react'

export default function ApplicationTracking() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold text-gray-900">Application Tracking</h1>
      </div>
      <div className="card text-center py-16">
        <Construction className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 font-medium">Application progress tracker — coming in Phase 9</p>
        <p className="text-sm text-gray-400 mt-1">12-stage visual workflow with status history and timestamps</p>
      </div>
    </div>
  )
}
