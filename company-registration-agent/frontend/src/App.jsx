import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

// Layout
import Navbar  from './components/Navbar'
import Sidebar from './components/Sidebar'

// Pages
import Home                   from './pages/Home'
import Login                  from './pages/Login'
import Register               from './pages/Register'
import Dashboard              from './pages/Dashboard'
import BusinessRegistration   from './pages/BusinessRegistration'
import AIAssistant            from './pages/AIAssistant'
import Recommendations        from './pages/Recommendations'
import Documents              from './pages/Documents'
import ApplicationTracking    from './pages/ApplicationTracking'
import Notifications          from './pages/Notifications'
import Profile                from './pages/Profile'
import AdminDashboard         from './pages/AdminDashboard'
import AdminApplicationReview from './pages/AdminApplicationReview'
import NotFound               from './pages/NotFound'

// ─── Layouts ─────────────────────────────────────────────────────────────────

/** Public pages: Navbar on top, full-width content */
function PublicLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  )
}

/** Protected pages: Sidebar on left, content on right */
function AppLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

// ─── Route guards ────────────────────────────────────────────────────────────

/** Redirect to dashboard if already logged in */
function GuestRoute() {
  const { user, loading } = useAuth()
  if (loading) return <FullPageSpinner />
  return user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace /> : <Outlet />
}

/** Redirect to login if not authenticated */
function PrivateRoute() {
  const { user, loading } = useAuth()
  if (loading) return <FullPageSpinner />
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

/** Redirect to dashboard if not an admin */
function AdminRoute() {
  const { user, loading, isAdmin } = useAuth()
  if (loading) return <FullPageSpinner />
  if (!user)    return <Navigate to="/login" replace />
  return isAdmin ? <Outlet /> : <Navigate to="/dashboard" replace />
}

function FullPageSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-gray-500 mt-3">Loading...</p>
      </div>
    </div>
  )
}

// ─── App ─────────────────────────────────────────────────────────────────────

function AppRoutes() {
  return (
    <Routes>
      {/* ── Public (Navbar layout) ── */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />

        {/* Guest-only: redirect logged-in users away */}
        <Route element={<GuestRoute />}>
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
      </Route>

      {/* ── Authenticated customer routes (Sidebar layout) ── */}
      <Route element={<PrivateRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard"      element={<Dashboard />} />
          <Route path="/business"       element={<BusinessRegistration />} />
          <Route path="/ai-assistant"   element={<AIAssistant />} />
          <Route path="/recommendations" element={<Recommendations />} />
          <Route path="/documents"      element={<Documents />} />
          <Route path="/tracking"       element={<ApplicationTracking />} />
          <Route path="/notifications"  element={<Notifications />} />
          <Route path="/profile"        element={<Profile />} />
        </Route>
      </Route>

      {/* ── Admin-only routes (Sidebar layout) ── */}
      <Route element={<AdminRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/admin"                       element={<AdminDashboard />} />
          <Route path="/admin/applications"          element={<AdminApplicationReview />} />
          <Route path="/admin/applications/:id"      element={<AdminApplicationReview />} />
        </Route>
      </Route>

      {/* ── Fallback ── */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
