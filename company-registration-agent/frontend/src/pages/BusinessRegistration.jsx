import React from 'react'
import { Building2, Construction } from 'lucide-react'

export default function BusinessRegistration() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Building2 className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold text-gray-900">Business Information</h1>
      </div>
      <div className="card text-center py-16">
        <Construction className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 font-medium">Business onboarding form — coming in Phase 4</p>
        <p className="text-sm text-gray-400 mt-1">Multi-step form with save & continue functionality</p>
      </div>
    </div>
  )
}
