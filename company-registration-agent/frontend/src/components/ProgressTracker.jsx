import React from 'react'
import { CheckCircle2, Circle, Clock, AlertCircle } from 'lucide-react'

const ALL_STATUSES = [
  'Application Created',
  'Business Information Pending',
  'AI Requirement Analysis Completed',
  'Document Checklist Generated',
  'Documents Pending',
  'Documents Uploaded',
  'Document Validation Completed',
  'Expert Review Pending',
  'Changes Requested',
  'Ready for Submission',
  'Submitted',
  'Completed',
]

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr)
  const mins = Math.floor(diff / 60000)
  if (mins < 1)  return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function ProgressTracker({ currentStatus, statusHistory = [] }) {
  const currentIndex = ALL_STATUSES.indexOf(currentStatus)

  return (
    <div className="space-y-1">
      {ALL_STATUSES.map((status, index) => {
        const isDone      = index < currentIndex
        const isActive    = index === currentIndex
        const isFuture    = index > currentIndex
        const isWarning   = status === 'Changes Requested' && isActive

        const historyEntry = statusHistory
          .slice()
          .reverse()
          .find((h) => h.status === status)

        return (
          <div key={status} className="flex gap-4">
            {/* Timeline line + dot */}
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                isWarning ? 'bg-yellow-100 text-yellow-600 ring-2 ring-yellow-300' :
                isActive  ? 'bg-primary text-white ring-4 ring-blue-100' :
                isDone    ? 'bg-green-100 text-green-600' :
                            'bg-gray-100 text-gray-300'
              }`}>
                {isWarning   ? <AlertCircle  className="w-4 h-4" /> :
                 isDone      ? <CheckCircle2 className="w-4 h-4" /> :
                 isActive    ? <Clock        className="w-4 h-4" /> :
                               <Circle       className="w-4 h-4" />}
              </div>
              {index < ALL_STATUSES.length - 1 && (
                <div className={`w-0.5 flex-1 my-1 min-h-[16px] ${isDone ? 'bg-green-200' : 'bg-gray-100'}`} />
              )}
            </div>

            {/* Content */}
            <div className="pb-4 flex-1 min-w-0">
              <p className={`text-sm font-semibold leading-tight ${
                isWarning ? 'text-yellow-700' :
                isActive  ? 'text-primary'    :
                isDone    ? 'text-gray-700'   :
                            'text-gray-300'
              }`}>
                {status}
                {isActive && !isWarning && (
                  <span className="ml-2 badge badge-blue">Current</span>
                )}
                {isWarning && (
                  <span className="ml-2 badge badge-yellow">Action Required</span>
                )}
              </p>
              {historyEntry?.comment && (
                <p className="text-xs text-gray-500 mt-0.5 truncate">{historyEntry.comment}</p>
              )}
              {historyEntry?.timestamp && (
                <p className="text-xs text-gray-400 mt-0.5">{timeAgo(historyEntry.timestamp)}</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
