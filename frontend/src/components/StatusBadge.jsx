/**
 * StatusBadge — colored pill for task status and priority display.
 */
export function StatusBadge({ status }) {
  const map = {
    pending:     { label: 'Pending',     cls: 'bg-amber-50 text-amber-700 border border-amber-200' },
    in_progress: { label: 'In Progress', cls: 'bg-blue-50 text-blue-700 border border-blue-200' },
    completed:   { label: 'Completed',   cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  }
  const { label, cls } = map[status] || { label: status, cls: 'bg-gray-100 text-gray-600' }
  return <span className={`badge ${cls}`}>{label}</span>
}

export function PriorityBadge({ priority }) {
  const map = {
    high:   { label: '↑ High',   cls: 'bg-red-50 text-red-700 border border-red-200' },
    medium: { label: '→ Medium', cls: 'bg-orange-50 text-orange-700 border border-orange-200' },
    low:    { label: '↓ Low',    cls: 'bg-slate-50 text-slate-600 border border-slate-200' },
  }
  const { label, cls } = map[priority] || { label: priority, cls: 'bg-gray-100 text-gray-600' }
  return <span className={`badge ${cls}`}>{label}</span>
}

export function RoleBadge({ role }) {
  const map = {
    admin:  'bg-violet-50 text-violet-700 border border-violet-200',
    member: 'bg-sky-50 text-sky-700 border border-sky-200',
  }
  return (
    <span className={`badge capitalize ${map[role] || 'bg-gray-100 text-gray-600'}`}>
      {role}
    </span>
  )
}
