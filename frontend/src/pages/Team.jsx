/**
 * Team page — displays all registered users with roles.
 */
import { useState, useEffect } from 'react'
import { authApi } from '../services/api'
import { RoleBadge } from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import { Users, Mail, Calendar, Shield } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function Team() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    authApi.users()
      .then((r) => setUsers(r.data))
      .catch(() => toast.error('Failed to load team'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  const admins = filtered.filter((u) => u.role === 'admin')
  const members = filtered.filter((u) => u.role === 'member')

  if (loading) return <LoadingSpinner />

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink-900">Team</h1>
          <p className="text-sm text-slate-400 mt-0.5">{users.length} member{users.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Search */}
      <div className="card mb-6">
        <div className="relative max-w-sm">
          <Users size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9 py-2"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Admins */}
      {admins.length > 0 && (
        <section className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Shield size={14} className="text-violet-500" />
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Admins ({admins.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {admins.map((u) => <UserCard key={u.id} user={u} />)}
          </div>
        </section>
      )}

      {/* Members */}
      {members.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Users size={14} className="text-sky-500" />
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Members ({members.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {members.map((u) => <UserCard key={u.id} user={u} />)}
          </div>
        </section>
      )}

      {filtered.length === 0 && (
        <div className="card text-center py-14 text-slate-400">
          <Users size={36} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">No team members found</p>
        </div>
      )}
    </div>
  )
}

function UserCard({ user }) {
  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const colors = {
    admin:  'from-violet-500 to-purple-600',
    member: 'from-sky-400 to-blue-500',
  }

  return (
    <div className="card hover:shadow-card-md transition-shadow">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors[user.role] || 'from-slate-400 to-slate-500'} flex items-center justify-center flex-shrink-0`}>
          <span className="text-white text-sm font-bold">{initials}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-ink-900 truncate text-sm">{user.name}</p>
          <RoleBadge role={user.role} />
        </div>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Mail size={11} />
          <span className="truncate">{user.email}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Calendar size={11} />
          <span>Joined {format(new Date(user.created_at), 'MMM d, yyyy')}</span>
        </div>
      </div>
    </div>
  )
}
