import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import {
  User, Mail, Phone, Shield, Edit2, Save,
  X, Lock, Eye, EyeOff, CheckCircle2, AlertCircle
} from 'lucide-react'

// ─── Sub-components ──────────────────────────────────────────────────────────

function StatusBanner({ status }) {
  if (!status) return null
  const styles = {
    success: 'alert-success',
    error:   'alert-error',
  }
  const icons = {
    success: <CheckCircle2 className="w-4 h-4 flex-shrink-0" />,
    error:   <AlertCircle  className="w-4 h-4 flex-shrink-0" />,
  }
  return (
    <div className={`${styles[status.type]} flex items-center gap-2 text-sm mb-5`}>
      {icons[status.type]}
      {status.message}
    </div>
  )
}

// ─── Profile Info section ─────────────────────────────────────────────────────

function ProfileInfo({ user, updateUser }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm]       = useState({ name: user?.name || '', mobile: user?.mobile || '' })
  const [loading, setLoading] = useState(false)
  const [status, setStatus]   = useState(null)
  const [errors, setErrors]   = useState({})

  const validate = () => {
    const e = {}
    if (!form.name.trim() || form.name.trim().length < 2)
      e.name = 'Name must be at least 2 characters'
    if (form.mobile && !/^[6-9]\d{9}$/.test(form.mobile))
      e.mobile = 'Enter a valid 10-digit Indian mobile number'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setLoading(true)
    setStatus(null)
    try {
      const res = await authAPI.updateProfile({ name: form.name.trim(), mobile: form.mobile.trim() })
      updateUser(res.data.user)
      setStatus({ type: 'success', message: 'Profile updated successfully.' })
      setEditing(false)
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.message || 'Update failed.' })
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setForm({ name: user?.name || '', mobile: user?.mobile || '' })
    setErrors({})
    setStatus(null)
    setEditing(false)
  }

  return (
    <div className="card mb-5">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold text-gray-800 text-lg">Personal Information</h2>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="btn-outline text-sm flex items-center gap-2"
          >
            <Edit2 className="w-3.5 h-3.5" /> Edit
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={handleCancel} className="btn-outline text-sm flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="btn-primary text-sm flex items-center gap-1"
            >
              {loading ? <span className="spinner w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              Save
            </button>
          </div>
        )}
      </div>

      <StatusBanner status={status} />

      <div className="space-y-5">
        {/* Avatar row */}
        <div className="flex items-center gap-4 pb-5 border-b border-gray-100">
          <div className="w-16 h-16 rounded-full bg-primary text-white font-bold text-2xl flex items-center justify-center select-none">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-lg">{user?.name}</p>
            <span className={`badge mt-1 ${user?.role === 'admin' ? 'badge-purple' : 'badge-blue'}`}>
              {user?.role === 'admin' ? 'Administrator' : 'Customer'}
            </span>
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="form-label flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-gray-400" /> Full Name
          </label>
          {editing ? (
            <>
              <input
                type="text"
                value={form.name}
                onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: '' }) }}
                className={errors.name ? 'form-input-error' : 'form-input'}
              />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </>
          ) : (
            <p className="text-sm text-gray-800 font-medium mt-1">{user?.name}</p>
          )}
        </div>

        {/* Email (read-only always) */}
        <div>
          <label className="form-label flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-gray-400" /> Email Address
          </label>
          <p className="text-sm text-gray-800 font-medium mt-1">{user?.email}</p>
          <p className="text-xs text-gray-400 mt-0.5">Email cannot be changed after registration.</p>
        </div>

        {/* Mobile */}
        <div>
          <label className="form-label flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-gray-400" /> Mobile Number
          </label>
          {editing ? (
            <div className="flex gap-2">
              <span className="form-input w-16 flex-shrink-0 bg-gray-50 text-gray-500 text-center cursor-default text-sm">+91</span>
              <input
                type="tel"
                value={form.mobile}
                onChange={(e) => { setForm({ ...form, mobile: e.target.value }); setErrors({ ...errors, mobile: '' }) }}
                maxLength={10}
                className={`flex-1 ${errors.mobile ? 'form-input-error' : 'form-input'}`}
              />
            </div>
          ) : (
            <p className="text-sm text-gray-800 font-medium mt-1">
              {user?.mobile ? `+91 ${user.mobile}` : 'Not provided'}
            </p>
          )}
          {errors.mobile && <p className="form-error">{errors.mobile}</p>}
        </div>

        {/* Role */}
        <div>
          <label className="form-label flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-gray-400" /> Account Role
          </label>
          <p className="text-sm text-gray-800 font-medium mt-1 capitalize">{user?.role}</p>
        </div>
      </div>
    </div>
  )
}

// ─── Change Password section ──────────────────────────────────────────────────

function ChangePassword() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword:     '',
    confirmPassword: '',
  })
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)
  const [status, setStatus]   = useState(null)
  const [show, setShow]       = useState({ current: false, new: false, confirm: false })

  const validate = () => {
    const e = {}
    if (!form.currentPassword)       e.currentPassword = 'Current password is required'
    if (!form.newPassword)           e.newPassword     = 'New password is required'
    else if (form.newPassword.length < 8) e.newPassword = 'Must be at least 8 characters'
    if (!form.confirmPassword)       e.confirmPassword = 'Please confirm your new password'
    else if (form.newPassword !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setStatus(null)
    try {
      await authAPI.changePassword({
        currentPassword: form.currentPassword,
        newPassword:     form.newPassword,
      })
      setStatus({ type: 'success', message: 'Password changed successfully.' })
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.message || 'Failed to change password.' })
    } finally {
      setLoading(false)
    }
  }

  const Field = ({ label, name, showKey }) => (
    <div>
      <label className="form-label">{label}</label>
      <div className="relative">
        <input
          type={show[showKey] ? 'text' : 'password'}
          value={form[name]}
          onChange={(e) => { setForm({ ...form, [name]: e.target.value }); setErrors({ ...errors, [name]: '' }) }}
          className={`${errors[name] ? 'form-input-error' : 'form-input'} pr-10`}
          autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
        />
        <button
          type="button"
          onClick={() => setShow({ ...show, [showKey]: !show[showKey] })}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          tabIndex={-1}
        >
          {show[showKey] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {errors[name] && <p className="form-error">{errors[name]}</p>}
    </div>
  )

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-5">
        <Lock className="w-5 h-5 text-primary" />
        <h2 className="font-semibold text-gray-800 text-lg">Change Password</h2>
      </div>

      <StatusBanner status={status} />

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="Current Password" name="currentPassword" showKey="current" />
        <Field label="New Password"     name="newPassword"     showKey="new"     />
        <Field label="Confirm New Password" name="confirmPassword" showKey="confirm" />

        {/* Password rules */}
        <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-500 space-y-1">
          {[
            { rule: 'At least 8 characters', met: form.newPassword.length >= 8 },
            { rule: 'Contains uppercase letter', met: /[A-Z]/.test(form.newPassword) },
            { rule: 'Contains a number',          met: /\d/.test(form.newPassword) },
          ].map(({ rule, met }) => (
            <div key={rule} className={`flex items-center gap-1.5 ${met ? 'text-green-600' : 'text-gray-400'}`}>
              <CheckCircle2 className="w-3 h-3" />
              {rule}
            </div>
          ))}
        </div>

        <button type="submit" disabled={loading} className="btn-primary text-sm">
          {loading ? <><span className="spinner" /> Updating...</> : 'Update Password'}
        </button>
      </form>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Profile() {
  const { user, updateUser } = useAuth()

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <User className="w-6 h-6 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage your account details and security</p>
        </div>
      </div>

      <ProfileInfo user={user} updateUser={updateUser} />
      <ChangePassword />
    </div>
  )
}
