/**
 * Tasks page — full CRUD with search, filter, and overdue highlighting.
 */
import { useState, useEffect, useCallback } from 'react'
import { tasksApi, projectsApi, authApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import { StatusBadge, PriorityBadge } from '../components/StatusBadge'
import { Plus, Search, Pencil, Trash2, ListChecks, AlertTriangle, ChevronDown } from 'lucide-react'
import { format, isPast } from 'date-fns'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = ['', 'pending', 'in_progress', 'completed']
const PRIORITY_OPTIONS = ['', 'low', 'medium', 'high']

export default function Tasks() {
  const { isAdmin } = useAuth()
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ search: '', status: '', priority: '' })
  const [createOpen, setCreateOpen] = useState(false)
  const [editTask, setEditTask] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (filters.search) params.search = filters.search
      if (filters.status) params.status = filters.status
      if (filters.priority) params.priority = filters.priority
      const r = await tasksApi.list(params)
      setTasks(r.data)
    } catch { toast.error('Failed to load tasks') }
    finally { setLoading(false) }
  }, [filters])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    projectsApi.list().then((r) => setProjects(r.data))
    authApi.users().then((r) => setAllUsers(r.data))
  }, [])

  const deleteTask = async (id) => {
    if (!confirm('Delete this task?')) return
    try {
      await tasksApi.delete(id)
      toast.success('Task deleted')
      load()
    } catch { toast.error('Failed to delete') }
  }

  const filteredTasks = tasks

  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v }))

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink-900">Tasks</h1>
          <p className="text-sm text-slate-400 mt-0.5">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button className="btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={16} /> New Task
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-9 py-2"
              placeholder="Search tasks…"
              value={filters.search}
              onChange={(e) => setFilter('search', e.target.value)}
            />
          </div>
          <div className="relative">
            <select
              className="select pr-8 py-2 pl-3 text-sm"
              value={filters.status}
              onChange={(e) => setFilter('status', e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select
              className="select pr-8 py-2 pl-3 text-sm"
              value={filters.priority}
              onChange={(e) => setFilter('priority', e.target.value)}
            >
              <option value="">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="p-6"><LoadingSpinner /></div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <ListChecks size={36} className="mx-auto mb-2 opacity-30" />
            <p className="text-sm font-medium">No tasks found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header pl-5">Title</th>
                  <th className="table-header">Project</th>
                  <th className="table-header">Assigned to</th>
                  <th className="table-header">Priority</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Due date</th>
                  {isAdmin && <th className="table-header pr-5">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => {
                  const isOverdue = task.due_date &&
                    isPast(new Date(task.due_date + 'T23:59:59')) &&
                    task.status !== 'completed'
                  return (
                    <tr key={task.id} className={`table-row ${isOverdue ? 'bg-red-50/40' : ''}`}>
                      <td className="table-cell pl-5 max-w-xs">
                        <div className="flex items-center gap-2">
                          {isOverdue && <AlertTriangle size={13} className="text-red-400 flex-shrink-0" />}
                          <span className="font-medium truncate">{task.title}</span>
                        </div>
                        {task.description && (
                          <p className="text-xs text-slate-400 truncate mt-0.5 max-w-[220px]">{task.description}</p>
                        )}
                      </td>
                      <td className="table-cell text-slate-500 text-xs">{task.project_name || '—'}</td>
                      <td className="table-cell">
                        {task.assignee ? (
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 rounded-full bg-accent-subtle flex items-center justify-center">
                              <span className="text-accent text-xs font-bold">{task.assignee.name?.[0]}</span>
                            </div>
                            <span className="text-xs text-slate-600">{task.assignee.name}</span>
                          </div>
                        ) : '—'}
                      </td>
                      <td className="table-cell"><PriorityBadge priority={task.priority} /></td>
                      <td className="table-cell"><StatusBadge status={task.status} /></td>
                      <td className={`table-cell text-xs font-medium ${isOverdue ? 'text-red-500' : 'text-slate-500'}`}>
                        {task.due_date ? format(new Date(task.due_date), 'MMM d, yyyy') : '—'}
                      </td>
                      {isAdmin && (
                        <td className="table-cell pr-5">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => setEditTask(task)}
                              className="btn-ghost p-1.5 text-slate-400 hover:text-accent rounded"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => deleteTask(task.id)}
                              className="btn-ghost p-1.5 text-slate-400 hover:text-red-500 rounded"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {(createOpen || editTask) && (
        <TaskFormModal
          isOpen={createOpen || !!editTask}
          task={editTask}
          projects={projects}
          users={allUsers}
          isAdmin={isAdmin}
          onClose={() => { setCreateOpen(false); setEditTask(null) }}
          onSuccess={() => { setCreateOpen(false); setEditTask(null); load() }}
        />
      )}
    </div>
  )
}

function TaskFormModal({ isOpen, onClose, onSuccess, task, projects, users, isAdmin }) {
  const { user: currentUser } = useAuth()
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'pending',
    priority: task?.priority || 'medium',
    due_date: task?.due_date || '',
    assigned_to: task?.assigned_to || '',
    project_id: task?.project_id || (projects[0]?.id || ''),
  })
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const payload = {
      ...form,
      assigned_to: form.assigned_to ? parseInt(form.assigned_to) : null,
      project_id: parseInt(form.project_id),
      due_date: form.due_date || null,
    }
    try {
      if (task) {
        // Members can only update status
        const update = isAdmin ? payload : { status: payload.status }
        await tasksApi.update(task.id, update)
      } else {
        await tasksApi.create(payload)
      }
      toast.success(task ? 'Task updated' : 'Task created')
      onSuccess()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save task')
    } finally { setLoading(false) }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? (isAdmin ? 'Edit Task' : 'Update Status') : 'New Task'}>
      <form onSubmit={submit} className="space-y-4">
        {isAdmin && (
          <>
            <div>
              <label className="label">Title</label>
              <input className="input" name="title" value={form.title} onChange={handle} required placeholder="Task title" />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input resize-none" name="description" rows={2} value={form.description} onChange={handle} placeholder="Optional details" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Priority</label>
                <select className="select" name="priority" value={form.priority} onChange={handle}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="label">Due date</label>
                <input className="input" type="date" name="due_date" value={form.due_date} onChange={handle} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Project</label>
                <select className="select" name="project_id" value={form.project_id} onChange={handle} required>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Assign to</label>
                <select className="select" name="assigned_to" value={form.assigned_to} onChange={handle}>
                  <option value="">Unassigned</option>
                  {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </div>
          </>
        )}

        <div>
          <label className="label">Status</label>
          <select className="select" name="status" value={form.status} onChange={handle}>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="flex gap-2 justify-end pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving…' : task ? 'Update' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
