import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { businessAPI } from '../services/api'
import {
  Building2, MapPin, Users, IndianRupee,
  CheckCircle2, ChevronRight, ChevronLeft,
  Save, AlertCircle, Loader2, Plus, Trash2
} from 'lucide-react'

// ─── Indian states list ───────────────────────────────────────────────────────
const STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
  'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
  'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
  'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
  'Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
  'Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli',
  'Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry',
]

const INDUSTRIES = [
  'Technology & IT','E-commerce','Manufacturing','Healthcare','Education',
  'Finance & Fintech','Real Estate','Food & Beverage','Retail',
  'Consulting & Services','Media & Entertainment','Agriculture',
  'Logistics & Transportation','Other',
]

const STRUCTURES = [
  { value: 'Private Limited Company',       label: 'Private Limited Company',       desc: 'Separate legal entity, up to 200 shareholders, ideal for startups seeking investment.' },
  { value: 'Limited Liability Partnership', label: 'Limited Liability Partnership',  desc: 'Flexible structure, low compliance, suitable for professionals & service firms.' },
  { value: 'One Person Company',            label: 'One Person Company (OPC)',       desc: 'Single founder with limited liability. Requires a nominee director.' },
  { value: 'Partnership Firm',              label: 'Partnership Firm',              desc: 'Simple setup for 2–20 partners. Governed by a partnership deed.' },
  { value: 'Sole Proprietorship',           label: 'Sole Proprietorship',           desc: 'Simplest form, single owner, no separate legal entity.' },
  { value: 'Not Sure',                      label: 'Not Sure — Help Me Decide',     desc: 'The AI will recommend the best structure based on your details.' },
]

const INVESTMENTS = [
  'Under ₹1 Lakh','₹1–5 Lakhs','₹5–25 Lakhs','₹25 Lakhs – ₹1 Crore','Above ₹1 Crore',
]

// ─── Step definitions ─────────────────────────────────────────────────────────
const STEPS = [
  { id: 1, label: 'Business Details',    icon: Building2    },
  { id: 2, label: 'Location',            icon: MapPin       },
  { id: 3, label: 'Founders',            icon: Users        },
  { id: 4, label: 'Structure & Finance', icon: IndianRupee  },
  { id: 5, label: 'Review & Submit',     icon: CheckCircle2 },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────
const emptyFounder = () => ({ name: '', email: '', mobile: '', designation: '', sharePercent: '' })

function StepIndicator({ currentStep }) {
  return (
    <div className="flex items-center justify-between mb-8">
      {STEPS.map((step, index) => {
        const Icon      = step.icon
        const isActive  = step.id === currentStep
        const isDone    = step.id < currentStep
        return (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center gap-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isDone   ? 'bg-green-500 text-white' :
                isActive ? 'bg-primary text-white ring-4 ring-blue-100' :
                           'bg-gray-100 text-gray-400'
              }`}>
                {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${
                isActive ? 'text-primary' : isDone ? 'text-green-600' : 'text-gray-400'
              }`}>
                {step.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mb-5 ${isDone ? 'bg-green-400' : 'bg-gray-200'}`} />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

// ─── Step components ──────────────────────────────────────────────────────────

function Step1({ data, onChange, errors }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-1">Business Details</h2>
        <p className="text-sm text-gray-500">Tell us about the business you want to register.</p>
      </div>
      <div>
        <label className="form-label">Proposed Business Name *</label>
        <input
          type="text"
          value={data.businessName}
          onChange={(e) => onChange('businessName', e.target.value)}
          placeholder="e.g., Innovate Solutions"
          className={errors.businessName ? 'form-input-error' : 'form-input'}
        />
        {errors.businessName && <p className="form-error">{errors.businessName}</p>}
        <p className="text-xs text-gray-400 mt-1">This will be checked for availability during registration.</p>
      </div>
      <div>
        <label className="form-label">Business Activity / Description *</label>
        <textarea
          value={data.businessActivity}
          onChange={(e) => onChange('businessActivity', e.target.value)}
          placeholder="e.g., Software development and IT consulting services for SMEs."
          rows={3}
          className={`${errors.businessActivity ? 'form-input-error' : 'form-input'} resize-none`}
        />
        {errors.businessActivity && <p className="form-error">{errors.businessActivity}</p>}
      </div>
      <div>
        <label className="form-label">Industry *</label>
        <select
          value={data.industry}
          onChange={(e) => onChange('industry', e.target.value)}
          className={errors.industry ? 'form-input-error' : 'form-select'}
        >
          <option value="">Select industry...</option>
          {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
        </select>
        {errors.industry && <p className="form-error">{errors.industry}</p>}
      </div>
      <div>
        <label className="form-label">Business Objectives</label>
        <textarea
          value={data.businessObjectives}
          onChange={(e) => onChange('businessObjectives', e.target.value)}
          placeholder="e.g., Build a SaaS platform for small businesses and expand to 10 cities in 2 years."
          rows={3}
          className="form-input resize-none"
        />
      </div>
    </div>
  )
}

function Step2({ data, onChange, errors }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-1">Business Location</h2>
        <p className="text-sm text-gray-500">The state determines which registration authority you fall under.</p>
      </div>
      <div>
        <label className="form-label">State of Registration *</label>
        <select
          value={data.location?.state || ''}
          onChange={(e) => onChange('location', { ...data.location, state: e.target.value })}
          className={errors.state ? 'form-input-error' : 'form-select'}
        >
          <option value="">Select state...</option>
          {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {errors.state && <p className="form-error">{errors.state}</p>}
      </div>
      <div>
        <label className="form-label">City</label>
        <input
          type="text"
          value={data.location?.city || ''}
          onChange={(e) => onChange('location', { ...data.location, city: e.target.value })}
          placeholder="e.g., Chennai"
          className="form-input"
        />
      </div>
      <div>
        <label className="form-label">PIN Code</label>
        <input
          type="text"
          value={data.location?.pincode || ''}
          onChange={(e) => onChange('location', { ...data.location, pincode: e.target.value })}
          placeholder="e.g., 600001"
          maxLength={6}
          className="form-input"
        />
      </div>
      <div className="alert-info text-sm">
        <strong>Why state matters:</strong> Registration procedures, stamp duties, and professional tax regulations vary by state. The AI will factor this into its recommendations.
      </div>
    </div>
  )
}

function Step3({ data, onChange, errors }) {
  const founders = data.founders?.length ? data.founders : [emptyFounder()]

  const updateFounder = (index, field, value) => {
    const updated = [...founders]
    updated[index] = { ...updated[index], [field]: value }
    onChange('founders', updated)
    onChange('numberOfFounders', updated.length)
  }

  const addFounder = () => {
    if (founders.length >= 15) return
    onChange('founders', [...founders, emptyFounder()])
    onChange('numberOfFounders', founders.length + 1)
  }

  const removeFounder = (index) => {
    if (founders.length <= 1) return
    const updated = founders.filter((_, i) => i !== index)
    onChange('founders', updated)
    onChange('numberOfFounders', updated.length)
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-1">Founders / Directors</h2>
        <p className="text-sm text-gray-500">Add details for each founder or proposed director.</p>
      </div>

      {founders.map((founder, index) => (
        <div key={index} className="bg-gray-50 rounded-xl p-4 border border-gray-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-700 text-sm">
              {index === 0 ? 'Primary Founder / Director' : `Founder ${index + 1}`}
            </h3>
            {founders.length > 1 && (
              <button
                type="button"
                onClick={() => removeFounder(index)}
                className="text-red-400 hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="form-label text-xs">Full Name</label>
              <input type="text" value={founder.name} onChange={(e) => updateFounder(index, 'name', e.target.value)}
                placeholder="Arjun Kumar" className="form-input" />
            </div>
            <div>
              <label className="form-label text-xs">Designation</label>
              <input type="text" value={founder.designation} onChange={(e) => updateFounder(index, 'designation', e.target.value)}
                placeholder="Director / CEO" className="form-input" />
            </div>
            <div>
              <label className="form-label text-xs">Email</label>
              <input type="email" value={founder.email} onChange={(e) => updateFounder(index, 'email', e.target.value)}
                placeholder="arjun@example.com" className="form-input" />
            </div>
            <div>
              <label className="form-label text-xs">Mobile</label>
              <input type="tel" value={founder.mobile} onChange={(e) => updateFounder(index, 'mobile', e.target.value)}
                placeholder="9876543210" maxLength={10} className="form-input" />
            </div>
            <div>
              <label className="form-label text-xs">Share Percentage (%)</label>
              <input type="number" value={founder.sharePercent} onChange={(e) => updateFounder(index, 'sharePercent', e.target.value)}
                placeholder="50" min={0} max={100} className="form-input" />
            </div>
          </div>
        </div>
      ))}

      {founders.length < 15 && (
        <button
          type="button"
          onClick={addFounder}
          className="btn-outline text-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Another Founder
        </button>
      )}

      <p className="text-xs text-gray-400">
        Note: Minimum founders by structure — OPC: 1, Proprietorship: 1, Partnership: 2, LLP: 2, Pvt Ltd: 2.
      </p>
    </div>
  )
}

function Step4({ data, onChange, errors }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-1">Business Structure & Finance</h2>
        <p className="text-sm text-gray-500">Select your preferred structure, or let the AI recommend one.</p>
      </div>

      <div>
        <label className="form-label">Preferred Business Structure</label>
        <div className="grid grid-cols-1 gap-3 mt-2">
          {STRUCTURES.map((s) => (
            <label
              key={s.value}
              className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                data.businessStructure === s.value
                  ? 'border-primary bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <input
                type="radio"
                name="businessStructure"
                value={s.value}
                checked={data.businessStructure === s.value}
                onChange={() => onChange('businessStructure', s.value)}
                className="mt-1 accent-blue-700"
              />
              <div>
                <p className="font-semibold text-gray-800 text-sm">{s.label}</p>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{s.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="form-label">Estimated Initial Investment</label>
        <select
          value={data.estimatedInvestment || ''}
          onChange={(e) => onChange('estimatedInvestment', e.target.value)}
          className="form-select"
        >
          <option value="">Select investment range...</option>
          {INVESTMENTS.map((i) => <option key={i} value={i}>{i}</option>)}
        </select>
        <p className="text-xs text-gray-400 mt-1">This helps determine applicable compliances and fee estimates.</p>
      </div>

      <div>
        <label className="form-label">Additional Notes</label>
        <textarea
          value={data.additionalNotes || ''}
          onChange={(e) => onChange('additionalNotes', e.target.value)}
          placeholder="Any other information relevant to your registration..."
          rows={3}
          className="form-input resize-none"
        />
      </div>
    </div>
  )
}

function Step5({ data }) {
  const fields = [
    { label: 'Business Name',         value: data.businessName },
    { label: 'Industry',              value: data.industry },
    { label: 'Business Activity',     value: data.businessActivity },
    { label: 'State',                 value: data.location?.state },
    { label: 'City',                  value: data.location?.city },
    { label: 'Business Structure',    value: data.businessStructure },
    { label: 'Estimated Investment',  value: data.estimatedInvestment },
    { label: 'Number of Founders',    value: data.founders?.length?.toString() },
  ]
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-1">Review & Submit</h2>
        <p className="text-sm text-gray-500">Review your information before saving. You can edit any section by going back.</p>
      </div>

      <div className="bg-gray-50 rounded-xl border border-gray-200 divide-y divide-gray-100">
        {fields.map(({ label, value }) => (
          <div key={label} className="flex justify-between items-center px-4 py-3">
            <span className="text-sm text-gray-500 font-medium">{label}</span>
            <span className={`text-sm font-semibold ${value ? 'text-gray-800' : 'text-red-400'}`}>
              {value || 'Not provided'}
            </span>
          </div>
        ))}
      </div>

      {data.founders?.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Founders</h3>
          <div className="space-y-2">
            {data.founders.map((f, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm">
                <span className="font-medium text-gray-800">{f.name || `Founder ${i + 1}`}</span>
                {f.designation && <span className="text-gray-500 ml-2">— {f.designation}</span>}
                {f.sharePercent && <span className="text-primary ml-2 font-medium">{f.sharePercent}%</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="alert-info text-sm">
        <strong>What happens next:</strong> After saving, the AI agent will analyse your business details and generate a personalised registration recommendation with a document checklist.
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BusinessRegistration() {
  const navigate = useNavigate()

  const [currentStep, setCurrentStep] = useState(1)
  const [loading,     setLoading]     = useState(false)
  const [fetching,    setFetching]    = useState(true)
  const [saved,       setSaved]       = useState(false)
  const [apiError,    setApiError]    = useState('')
  const [errors,      setErrors]      = useState({})

  const [form, setForm] = useState({
    businessName:        '',
    businessActivity:    '',
    industry:            '',
    location:            { state: '', city: '', pincode: '' },
    numberOfFounders:    1,
    founders:            [emptyFounder()],
    businessStructure:   '',
    estimatedInvestment: '',
    businessObjectives:  '',
    additionalNotes:     '',
    isComplete:          false,
  })

  // Load existing data on mount
  useEffect(() => {
    const load = async () => {
      try {
        const res = await businessAPI.getAll()
        const b   = res.data.business
        setForm({
          businessName:        b.businessName        || '',
          businessActivity:    b.businessActivity    || '',
          industry:            b.industry            || '',
          location:            b.location            || { state: '', city: '', pincode: '' },
          numberOfFounders:    b.numberOfFounders    || 1,
          founders:            b.founders?.length    ? b.founders : [emptyFounder()],
          businessStructure:   b.businessStructure   || '',
          estimatedInvestment: b.estimatedInvestment || '',
          businessObjectives:  b.businessObjectives  || '',
          additionalNotes:     b.additionalNotes     || '',
          isComplete:          b.isComplete          || false,
        })
        if (b.isComplete) setSaved(true)
      } catch {
        // 404 is fine — no business profile yet
      } finally {
        setFetching(false)
      }
    }
    load()
  }, [])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
    setApiError('')
  }

  const validateStep = () => {
    const e = {}
    if (currentStep === 1) {
      if (!form.businessName.trim())     e.businessName     = 'Business name is required'
      if (!form.businessActivity.trim()) e.businessActivity = 'Business activity is required'
      if (!form.industry)                e.industry         = 'Please select an industry'
    }
    if (currentStep === 2) {
      if (!form.location?.state) e.state = 'Please select your state'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  // Auto-save on every step change
  const saveProgress = async (isComplete = false) => {
    setLoading(true)
    setApiError('')
    try {
      await businessAPI.create({ ...form, isComplete })
      if (isComplete) setSaved(true)
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to save. Please try again.')
      return false
    } finally {
      setLoading(false)
    }
    return true
  }

  const handleNext = async () => {
    if (!validateStep()) return
    const ok = await saveProgress(false)
    if (ok) setCurrentStep((s) => s + 1)
  }

  const handleBack = () => {
    setErrors({})
    setCurrentStep((s) => s - 1)
  }

  const handleSubmit = async () => {
    const ok = await saveProgress(true)
    if (ok) {
      setTimeout(() => navigate('/ai-assistant'), 1200)
    }
  }

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-80">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Building2 className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Business Onboarding</h1>
          <p className="text-sm text-gray-500 mt-0.5">Your progress is saved automatically at each step.</p>
        </div>
      </div>

      {/* Saved banner */}
      {saved && (
        <div className="alert-success flex items-center gap-2 mb-5">
          <CheckCircle2 className="w-4 h-4" />
          Business information saved! Redirecting to AI Assistant...
        </div>
      )}

      {/* Step indicator */}
      <StepIndicator currentStep={currentStep} />

      {/* Step content */}
      <div className="card">
        {apiError && (
          <div className="alert-error flex items-center gap-2 text-sm mb-5">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {apiError}
          </div>
        )}

        {currentStep === 1 && <Step1 data={form} onChange={handleChange} errors={errors} />}
        {currentStep === 2 && <Step2 data={form} onChange={handleChange} errors={errors} />}
        {currentStep === 3 && <Step3 data={form} onChange={handleChange} errors={errors} />}
        {currentStep === 4 && <Step4 data={form} onChange={handleChange} errors={errors} />}
        {currentStep === 5 && <Step5 data={form} />}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-5 border-t border-gray-100">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1}
            className="btn-outline text-sm flex items-center gap-2 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => saveProgress(false)}
              disabled={loading}
              className="btn-outline text-sm flex items-center gap-2"
            >
              {loading ? <span className="spinner" /> : <Save className="w-4 h-4" />}
              Save Draft
            </button>

            {currentStep < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={loading}
                className="btn-primary text-sm flex items-center gap-2"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading || saved}
                className="btn-primary text-sm flex items-center gap-2"
              >
                {loading ? <><span className="spinner" /> Saving...</> : <><CheckCircle2 className="w-4 h-4" /> Submit & Analyse</>}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Step counter */}
      <p className="text-center text-xs text-gray-400 mt-4">
        Step {currentStep} of {STEPS.length}
      </p>
    </div>
  )
}
