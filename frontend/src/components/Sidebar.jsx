/**
 * Sidebar — fixed left navigation with role-aware links.
 */
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, FolderKanban, ListChecks, Users, LogOut, Zap
} from 'lucide-react'

const navLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects',  icon: FolderKanban,   label: 'Projects' },
  { to: '/tasks',     icon: ListChecks,     label: 'Tasks' },
  { to: '/team',      icon: Users,          label: 'Team' },
]

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 mb-2">
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shadow-sm">
          <Zap size={16} className="text-white" />
        </div>
        <span className="font-display font-bold text-white text-lg tracking-tight">TeamTask</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-2 space-y-0.5">
        {navLinks.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User block */}
      <div className="px-3 py-4 border-t border-ink-800">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg">
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-accent-dark flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate leading-none">{user?.name}</p>
            <p className="text-slate-400 text-xs mt-0.5 capitalize">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="text-slate-500 hover:text-slate-300 transition-colors p-1 rounded"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  )
}
