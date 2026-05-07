/**
 * Dashboard — overview stats and recent tasks.
 */
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { dashboardApi, tasksApi } from '../services/api'
import { StatusBadge, PriorityBadge } from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  CheckCircle2, Clock, AlertTriangle, FolderKanban,
  ListChecks, TrendingUp, ArrowRight
} from 'lucide-react'
import { format, isPast, parseISO } from 'date-fns'
import toast from 'react-hot-toast'

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="stat-card">
      <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
        <Icon size={20} className={color} />
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-ink-900 leading-none">{value}</p>
        <p className="text-xs text-slate-500 mt-1 font-medium">{label}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentTasks, setRecentTasks] = useState([])
  const [loadingStats, setLoadingStats] = useState(true)
  const [loadingTasks, setLoadingTasks] = useState(true)

  useEffect(() => {
    dashboardApi.stats()
      .then((r) => setStats(r.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoadingStats(false))

    tasksApi.list({})
      .then((r) => setRecentTasks(r.data.slice(0, 6)))
      .catch(() => {})
      .finally(() => setLoadingTasks(false))
  }, [])

  const completion = stats
    ? Math.round((stats.completed_tasks / (stats.total_tasks || 1)) * 100)
    : 0

  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-ink-900">
          Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-slate-400 mt-1">Here's what's happening with your projects.</p>
      </div>

      {/* Stats grid */}
      {loadingStats ? (
        <LoadingSpinner text="Loading stats…" />
      ) : stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={ListChecks} label="Total Tasks" value={stats.total_tasks}
            color="text-slate-600" bg="bg-slate-100" />
          <StatCard icon={CheckCircle2} label="Completed" value={stats.completed_tasks}
            color="text-emerald-600" bg="bg-emerald-50" />
          <StatCard icon={Clock} label="In Progress" value={stats.in_progress_tasks}
            color="text-blue-600" bg="bg-blue-50" />
          <StatCard icon={AlertTriangle} label="Overdue" value={stats.overdue_tasks}
            color="text-red-500" bg="bg-red-50" />
          {isAdmin && (
            <>
              <StatCard icon={FolderKanban} label="Projects" value={stats.total_projects}
                color="text-violet-600" bg="bg-violet-50" />
              <StatCard icon={TrendingUp} label="My Tasks" value={stats.my_tasks}
                color="text-accent" bg="bg-accent-subtle" />
            </>
          )}
        </div>
      ) : null}

      {/* Progress bar */}
      {stats && (
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-display font-semibold text-ink-900">Overall Progress</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {stats.completed_tasks} of {stats.total_tasks} tasks completed
              </p>
            </div>
            <span className="text-2xl font-display font-bold text-ink-900">{completion}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-accent to-accent-light rounded-full transition-all duration-700"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      )}

      {/* Recent Tasks */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-ink-900">Recent Tasks</h3>
          <Link to="/tasks" className="text-xs text-accent hover:text-accent-dark font-medium flex items-center gap-1">
            View all <ArrowRight size={13} />
          </Link>
        </div>

        {loadingTasks ? (
          <LoadingSpinner text="Loading tasks…" />
        ) : recentTasks.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <ListChecks size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">No tasks yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-5">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header pl-5">Task</th>
                  <th className="table-header">Project</th>
                  <th className="table-header">Priority</th>
                  <th className="table-header">Status</th>
                  <th className="table-header pr-5">Due</th>
                </tr>
              </thead>
              <tbody>
                {recentTasks.map((task) => {
                  const isOverdue = task.due_date && isPast(new Date(task.due_date + 'T23:59:59')) && task.status !== 'completed'
                  return (
                    <tr key={task.id} className="table-row">
                      <td className="table-cell pl-5 font-medium max-w-xs truncate">{task.title}</td>
                      <td className="table-cell text-slate-500">{task.project_name || '—'}</td>
                      <td className="table-cell"><PriorityBadge priority={task.priority} /></td>
                      <td className="table-cell"><StatusBadge status={task.status} /></td>
                      <td className={`table-cell pr-5 text-xs font-medium ${isOverdue ? 'text-red-500' : 'text-slate-500'}`}>
                        {task.due_date ? format(new Date(task.due_date), 'MMM d') : '—'}
                        {isOverdue && ' ⚠'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
