import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { notificationAPI } from '../services/api'
import {
  Building2, Menu, X, Bell, ChevronDown,
  LogOut, User, LayoutDashboard
} from 'lucide-react'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [menuOpen,     setMenuOpen]     = useState(false)
  const [dropOpen,     setDropOpen]     = useState(false)
  const [unreadCount,  setUnreadCount]  = useState(0)

  // Poll unread notification count every 60 s while logged in
  useEffect(() => {
    if (!user) return
    const fetch = async () => {
      try {
        const res = await notificationAPI.getAll()
        setUnreadCount(res.data.unreadCount || 0)
      } catch {}
    }
    fetch()
    const interval = setInterval(fetch, 60000)
    return () => clearInterval(interval)
  }, [user])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary">
            <Building2 className="w-7 h-7 text-primary" />
            <span>Reg<span className="text-blue-500">AI</span></span>
          </Link>

          {/* Desktop public nav */}
          {!user && (
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
              <a href="/#how-it-works" className="hover:text-primary transition-colors">How It Works</a>
              <a href="/#features"     className="hover:text-primary transition-colors">Features</a>
              <a href="/#faq"          className="hover:text-primary transition-colors">FAQ</a>
            </div>
          )}

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {!user ? (
              <>
                <Link to="/login"    className="btn-outline text-sm">Log in</Link>
                <Link to="/register" className="btn-primary  text-sm">Get Started</Link>
              </>
            ) : (
              <div className="flex items-center gap-4">

                {/* Notification bell with badge */}
                <Link to="/notifications" className="relative text-gray-500 hover:text-primary transition-colors">
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* User dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setDropOpen(!dropOpen)}
                    className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-primary transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="max-w-[120px] truncate">{user.name}</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {dropOpen && (
                    <div
                      className="absolute right-0 mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-50"
                      onMouseLeave={() => setDropOpen(false)}
                    >
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-800 truncate">{user.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      </div>

                      <Link
                        to={isAdmin ? '/admin' : '/dashboard'}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-primary"
                        onClick={() => setDropOpen(false)}
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Dashboard
                      </Link>
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-primary"
                        onClick={() => setDropOpen(false)}
                      >
                        <User className="w-4 h-4" />
                        My Profile
                      </Link>
                      <hr className="my-1 border-gray-100" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-gray-600 hover:text-primary"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-2">
          {!user ? (
            <>
              <a href="/#how-it-works" className="block py-2 text-gray-600 hover:text-primary">How It Works</a>
              <a href="/#features"     className="block py-2 text-gray-600 hover:text-primary">Features</a>
              <a href="/#faq"          className="block py-2 text-gray-600 hover:text-primary">FAQ</a>
              <div className="pt-2 flex flex-col gap-2">
                <Link to="/login"    className="btn-outline w-full text-center" onClick={() => setMenuOpen(false)}>Log in</Link>
                <Link to="/register" className="btn-primary  w-full text-center" onClick={() => setMenuOpen(false)}>Get Started</Link>
              </div>
            </>
          ) : (
            <>
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="block py-2 text-gray-700 font-medium" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <Link to="/notifications" className="flex items-center gap-2 py-2 text-gray-700" onClick={() => setMenuOpen(false)}>
                Notifications
                {unreadCount > 0 && <span className="badge badge-red">{unreadCount}</span>}
              </Link>
              <Link to="/profile"       className="block py-2 text-gray-700" onClick={() => setMenuOpen(false)}>Profile</Link>
              <button onClick={handleLogout} className="block w-full text-left py-2 text-red-600 font-medium">Sign Out</button>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
