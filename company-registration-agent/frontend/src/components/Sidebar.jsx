import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Building2, Bot, FileText,
  Upload, ClipboardList, Bell, User, LogOut,
  Shield, Users, Settings
} from 'lucide-react'

const customerLinks = [
  { to: '/dashboard',          icon: LayoutDashboard, label: 'Dashboard'          },
  { to: '/business',           icon: Building2,       label: 'Business Info'      },
  { to: '/ai-assistant',       icon: Bot,             label: 'AI Assistant'       },
  { to: '/recommendations',    icon: ClipboardList,   label: 'Recommendations'    },
  { to: '/documents',          icon: Upload,          label: 'Documents'          },
  { to: '/tracking',           icon: FileText,        label: 'Application Status' },
  { to: '/notifications',      icon: Bell,            label: 'Notifications'      },
  { to: '/profile',            icon: User,            label: 'Profile'            },
]

const adminLinks = [
  { to: '/admin',              icon: LayoutDashboard, label: 'Admin Dashboard'    },
  { to: '/admin/applications', icon: ClipboardList,   label: 'Applications'       },
  { to: '/admin/users',        icon: Users,           label: 'Users'              },
  { to: '/notifications',      icon: Bell,            label: 'Notifications'      },
  { to: '/profile',            icon: User,            label: 'Profile'            },
]

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const links = isAdmin ? adminLinks : customerLinks

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo area */}
      <div className="px-5 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-primary text-sm leading-tight">RegAI</p>
            <p className="text-xs text-gray-400 leading-tight">
              {isAdmin ? 'Admin Panel' : 'Registration'}
            </p>
          </div>
        </div>
      </div>

      {/* User info */}
      {user && (
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-100 text-primary font-bold flex items-center justify-center text-sm">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{user.name}</p>
              <p className="text-xs text-gray-400 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      )}

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin' || to === '/dashboard'}
            className={({ isActive }) =>
              isActive ? 'sidebar-link-active' : 'sidebar-link'
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
