import React from 'react'
import { Shield, Construction } from 'lucide-react'

export default function AdminDashboard() {
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
      </div>
      <div className="card text-center py-16">
        <Construction className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 font-medium">Admin dashboard — coming in Phase 10</p>
        <p className="text-sm text-gray-400 mt-1">Application management, user overview, review workflow</p>
      </div>
    </div>
  )
}
