import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { aiAPI, businessAPI } from '../services/api'
import {
  ClipboardList, Loader2, CheckCircle2, AlertCircle,
  ArrowRight, Sparkles, FileText, Clock, IndianRupee,
  Building2, Shield, ExternalLink, RefreshCw
} from 'lucide-react'

const structureColors = {
  'Private Limited Company':       { bg: 'bg-blue-50',   border: 'border-blue-200',   badge: 'badge-blue'   },
  'Limited Liability Partnership': { bg: 'bg-purple-50', border: 'border-purple-200', badge: 'badge-purple' },
  'One Person Company':            { bg: 'bg-green-50',  border: 'border-green-200',  badge: 'badge-green'  },
  'Partnership Firm':              { bg: 'bg-yellow-50', border: 'border-yellow-200', badge: 'badge-yellow' },
  'Sole Proprietorship':           { bg: 'bg-gray-50',   border: 'border-gray-200',   badge: 'badge-gray'   },
}

function ChecklistModal({ structure, checklist, onClose }) {
  if (!checklist) return null
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-gray-900">{structure}</h2>
            <p className="text-sm text-gray-500">Document Checklist</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>
        <div className="px-6 py-5 space-y-5">
          {/* Documents */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> Required Documents ({checklist.checklist?.length})
            </h3>
            <div className="space-y-2">
              {checklist.checklist?.map((doc, i) => (
                <div key={i} className="flex items-start gap-3 bg-gray-50 rounded-lg px-3 py-2.5">
                  <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-sm text-gray-700">{doc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Steps */}
          {checklist.steps?.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" /> Registration Steps
              </h3>
              <div className="space-y-2">
                {checklist.steps.map((step, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-sm text-gray-700">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Info */}
          <div className="grid grid-cols-2 gap-4 bg-blue-50 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Timeline</p>
                <p className="text-sm font-semibold text-gray-800">{checklist.timeline}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <IndianRupee className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Approx. Cost</p>
                <p className="text-sm font-semibold text-gray-800">{checklist.cost}</p>
              </div>
            </div>
          </div>

          <div className="text-xs text-gray-400 alert-warning">
            Fee estimates are approximate. Source: <a href={checklist.source} target="_blank" rel="noreferrer" className="underline">{checklist.source}</a> · Last verified: {checklist.lastVerified}
          </div>
        </div>

        <div className="px-6 pb-5">
          <Link to="/documents" className="btn-primary w-full text-sm text-center flex items-center justify-center gap-2" onClick={onClose}>
            <FileText className="w-4 h-4" /> Go to Documents
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function Recommendations() {
  const [recommendations, setRecommendations] = useState([])
  const [checklist,       setChecklist]       = useState(null)
  const [checklistFor,    setChecklistFor]    = useState('')
  const [business,        setBusiness]        = useState(null)
  const [loading,         setLoading]         = useState(false)
  const [checklistLoading,setChecklistLoading]= useState(false)
  const [fetching,        setFetching]        = useState(true)
  const [error,           setError]           = useState('')
  const [showModal,       setShowModal]       = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await businessAPI.getAll()
        setBusiness(res.data.business)
        if (res.data.business?.aiAnalysis?.recommendedStructure) {
          // Auto-load if analysis already done
          await fetchRecommendations()
        }
      } catch {}
      finally { setFetching(false) }
    }
    load()
  }, [])

  const fetchRecommendations = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await aiAPI.analyzeBusiness({})
      setRecommendations(res.data.recommendations)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate recommendations.')
    } finally {
      setLoading(false)
    }
  }

  const fetchChecklist = async (structureType) => {
    setChecklistLoading(true)
    setChecklistFor(structureType)
    try {
      const res = await aiAPI.generateChecklist({ structureType })
      setChecklist(res.data)
      setShowModal(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate checklist.')
    } finally {
      setChecklistLoading(false)
    }
  }

  if (fetching) return (
    <div className="flex items-center justify-center h-80">
      <Loader2 className="w-7 h-7 animate-spin text-primary" />
    </div>
  )

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <ClipboardList className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Registration Recommendations</h1>
          <p className="text-sm text-gray-500 mt-0.5">AI-powered recommendations based on your business profile</p>
        </div>
      </div>

      {error && (
        <div className="alert-error flex items-center gap-2 text-sm mb-5">
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
        </div>
      )}

      {/* No business profile */}
      {!business?.isComplete && (
        <div className="card text-center py-14">
          <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-600 font-semibold">Complete your business profile first</p>
          <p className="text-sm text-gray-400 mt-1 mb-5">The AI needs your business details to generate personalised recommendations.</p>
          <Link to="/business" className="btn-primary text-sm inline-flex items-center gap-2">
            Complete Onboarding <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Business snapshot */}
      {business?.isComplete && (
        <>
          <div className="card mb-6 bg-gradient-to-r from-primary to-[#1a3270] text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-blue-200 text-xs font-semibold uppercase tracking-wide mb-1">Analysing</p>
                <h2 className="text-xl font-bold">{business.businessName}</h2>
                <p className="text-blue-200 text-sm mt-0.5">
                  {business.industry} · {business.location?.state} · {business.founders?.length || business.numberOfFounders} founder(s)
                </p>
              </div>
              <button
                onClick={fetchRecommendations}
                disabled={loading}
                className="bg-white/20 hover:bg-white/30 text-white text-xs px-3 py-1.5 rounded-lg transition-all flex items-center gap-1"
              >
                {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                {recommendations.length ? 'Refresh' : 'Analyse'}
              </button>
            </div>
          </div>

          {/* Analyse button when no recommendations yet */}
          {!recommendations.length && !loading && (
            <div className="card text-center py-12">
              <Sparkles className="w-12 h-12 text-primary/30 mx-auto mb-3" />
              <p className="text-gray-700 font-semibold">Ready to analyse your business</p>
              <p className="text-sm text-gray-400 mt-1 mb-5">The AI will recommend the best structure based on verified MCA rules.</p>
              <button onClick={fetchRecommendations} disabled={loading} className="btn-primary text-sm flex items-center gap-2 mx-auto">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analysing...</> : <><Sparkles className="w-4 h-4" /> Generate Recommendations</>}
              </button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-sm text-gray-500">AI is analysing your business profile...</p>
            </div>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && !loading && (
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-gray-800">AI Recommendations</h2>
                <span className="badge badge-blue text-xs">{recommendations.length} options</span>
              </div>

              {recommendations.map((rec, index) => {
                const style = structureColors[rec.type] || { bg: 'bg-gray-50', border: 'border-gray-200', badge: 'badge-gray' }
                const rules = rec.rules || {}
                return (
                  <div key={rec.type} className={`rounded-2xl border-2 ${style.border} ${style.bg} p-5`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          {index === 0 && <span className="badge badge-green text-xs">Top Recommendation</span>}
                          <span className={`badge ${style.badge} text-xs`}>{rec.type}</span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">{rec.type}</h3>
                        <p className="text-sm text-gray-600 mt-0.5">{rec.reason}</p>
                      </div>
                    </div>

                    {/* Pros & Cons */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div>
                        <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2">Advantages</p>
                        <ul className="space-y-1">
                          {rules.pros?.slice(0, 3).map((p, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                              <CheckCircle2 className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" /> {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-2">Considerations</p>
                        <ul className="space-y-1">
                          {rules.cons?.slice(0, 3).map((c, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                              <AlertCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" /> {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Info row */}
                    <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-black/5 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{rules.estimatedTimeline}</span>
                      <span className="flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5" />{rules.approximateCost}</span>
                      <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" />Liability: {rules.liability}</span>
                      <a href={rules.officialSource} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                        <ExternalLink className="w-3.5 h-3.5" /> Official source
                      </a>
                    </div>

                    {/* CTA */}
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => fetchChecklist(rec.type)}
                        disabled={checklistLoading && checklistFor === rec.type}
                        className="btn-primary text-xs flex items-center gap-1.5"
                      >
                        {checklistLoading && checklistFor === rec.type
                          ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading...</>
                          : <><FileText className="w-3.5 h-3.5" /> View Checklist</>
                        }
                      </button>
                      <Link to="/ai-assistant" className="btn-outline text-xs flex items-center gap-1.5">
                        Ask AI <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )
              })}

              {/* Disclaimer */}
              <div className="alert-warning text-xs flex items-start gap-2">
                <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>
                  These recommendations are based on verified MCA rules (last updated December 2024) and are for guidance only.
                  Please consult a qualified Company Secretary or legal professional before making a final decision.
                  Source: <a href="https://www.mca.gov.in/" target="_blank" rel="noreferrer" className="underline">Ministry of Corporate Affairs</a>
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {/* Checklist modal */}
      {showModal && (
        <ChecklistModal
          structure={checklistFor}
          checklist={checklist}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}
