import React from 'react'
import { Link } from 'react-router-dom'
import { Building2, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="text-8xl font-extrabold text-gray-200 mb-4">404</div>
        <div className="flex items-center justify-center gap-2 mb-4">
          <Building2 className="w-6 h-6 text-primary" />
          <span className="font-bold text-primary text-xl">RegAI</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Page not found</h1>
        <p className="text-gray-500 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Go to Home
        </Link>
      </div>
    </div>
  )
}
