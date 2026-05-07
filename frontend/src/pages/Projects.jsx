/**
 * Projects page — list, create, edit, delete projects. Add/remove members.
 */
import { useState, useEffect, useCallback } from 'react'
import { projectsApi, authApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import { RoleBadge } from '../components/StatusBadge'
import { Plus, Pencil, Trash2, Users, FolderKanban, Calendar, UserPlus, X } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function Projects() {
  const { isAdmin } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [allUsers, setAllUsers] = useState([])

  // Modals
  const [createOpen, setCreateOpen] = useState(false)
  const [editProject, setEditProject] = useState(null)
  const [membersProject, setMembersProject] = useState(null)
  const [members, setMembers] = useState([])
  const [loadingMembers, setLoadingMembers] = useState(false)

  const load = useCallback(async () => {
    try {
      const r = await projectsApi.list()
      setProjects(r.data)
    } catch { toast.error('Failed to load projects') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    if (isAdmin) authApi.users().then((r) => setAllUsers(r.data))
  }, [isAdmin])

  const openMembers = async (project) => {
    setMembersProject(project)
    setLoadingMembers(true)
    try {
      const r = await projectsApi.members(project.id)
      setMembers(r.data)
    } finally { setLoadingMembers(false) }
  }

  const addMember = async (userId) => {
    try {
      await projectsApi.addMember(membersProject.id, userId)
      const r = await projectsApi.members(membersProject.id)
      setMembers(r.data)
      toast.success('Member added')
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to add member')
    }
  }

  const removeMember = async (userId) => {
    try {
      await projectsApi.removeMember(membersProject.id, userId)
      setMembers((m) => m.filter((x) => x.user_id !== userId))
      toast.success('Member removed')
      load()
    } catch { toast.error('Failed to remove member') }
  }

  const deleteProject = async (id) => {
    if (!confirm('Delete this project and all its tasks?')) return
    try {
      await projectsApi.delete(id)
      toast.success('Project deleted')
      load()
    } catch { toast.error('Failed to delete project') }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink-900">Projects</h1>
          <p className="text-sm text-slate-400 mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button className="btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={16} /> New Project
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="card text-center py-16 text-slate-400">
          <FolderKanban size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium">No projects yet</p>
          {isAdmin && (
            <button className="btn-primary mt-4" onClick={() => setCreateOpen(true)}>
              <Plus size={15} /> Create first project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              isAdmin={isAdmin}
              onEdit={() => setEditProject(p)}
              onDelete={() => deleteProject(p.id)}
              onMembers={() => openMembers(p)}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <ProjectFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={() => { setCreateOpen(false); load() }}
      />

      {/* Edit Modal */}
      {editProject && (
        <ProjectFormModal
          isOpen={!!editProject}
          project={editProject}
          onClose={() => setEditProject(null)}
          onSuccess={() => { setEditProject(null); load() }}
        />
      )}

      {/* Members Modal */}
      <Modal
        isOpen={!!membersProject}
        onClose={() => setMembersProject(null)}
        title={`Members — ${membersProject?.name}`}
        size="md"
      >
        {loadingMembers ? <LoadingSpinner /> : (
          <MembersPanel
            members={members}
            allUsers={allUsers}
            onAdd={addMember}
            onRemove={removeMember}
          />
        )}
      </Modal>
    </div>
  )
}

function ProjectCard({ project, isAdmin, onEdit, onDelete, onMembers }) {
  return (
    <div className="card group hover:shadow-card-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg bg-accent-subtle flex items-center justify-center">
          <FolderKanban size={16} className="text-accent" />
        </div>
        {isAdmin && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={onEdit} className="btn-ghost p-1.5 text-slate-400 hover:text-accent rounded">
              <Pencil size={14} />
            </button>
            <button onClick={onDelete} className="btn-ghost p-1.5 text-slate-400 hover:text-red-500 rounded">
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      <h3 className="font-display font-semibold text-ink-900 mb-1 truncate">{project.name}</h3>
      <p className="text-xs text-slate-400 line-clamp-2 mb-4 min-h-[2.5rem]">
        {project.description || 'No description'}
      </p>

      <div className="flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Users size={12} /> {project.member_count}
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={12} /> {format(new Date(project.created_at), 'MMM d, yyyy')}
          </span>
        </div>
        <button onClick={onMembers} className="flex items-center gap-1 text-accent hover:text-accent-dark font-medium">
          <UserPlus size={12} /> Members
        </button>
      </div>

      {/* Task count pill */}
      <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
        <span className="text-xs text-slate-500">{project.task_count} task{project.task_count !== 1 ? 's' : ''}</span>
        <span className="text-xs text-slate-400">By {project.creator?.name || '—'}</span>
      </div>
    </div>
  )
}

function ProjectFormModal({ isOpen, onClose, onSuccess, project }) {
  const [form, setForm] = useState({ name: project?.name || '', description: project?.description || '' })
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (project) await projectsApi.update(project.id, form)
      else await projectsApi.create(form)
      toast.success(project ? 'Project updated' : 'Project created')
      onSuccess()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save project')
    } finally { setLoading(false) }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={project ? 'Edit Project' : 'New Project'}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Project name</label>
          <input
            className="input" value={form.name} required
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Website Redesign"
          />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            className="input resize-none" rows={3} value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What is this project about?"
          />
        </div>
        <div className="flex gap-2 justify-end pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving…' : project ? 'Update' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function MembersPanel({ members, allUsers, onAdd, onRemove }) {
  const memberIds = new Set(members.map((m) => m.user_id))
  const available = allUsers.filter((u) => !memberIds.has(u.id))

  return (
    <div className="space-y-4">
      <div>
        <h4 className="label mb-3">Current members ({members.length})</h4>
        {members.length === 0 ? (
          <p className="text-sm text-slate-400">No members yet</p>
        ) : (
          <ul className="space-y-2">
            {members.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-accent-subtle flex items-center justify-center">
                    <span className="text-accent text-xs font-bold">{m.user?.name?.[0]}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink-900">{m.user?.name}</p>
                    <p className="text-xs text-slate-400">{m.user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <RoleBadge role={m.user?.role} />
                  <button onClick={() => onRemove(m.user_id)} className="text-slate-300 hover:text-red-400 p-1">
                    <X size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {available.length > 0 && (
        <div>
          <h4 className="label mb-3">Add member</h4>
          <ul className="space-y-1.5 max-h-40 overflow-y-auto">
            {available.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-muted">
                <div>
                  <p className="text-sm font-medium text-ink-900">{u.name}</p>
                  <p className="text-xs text-slate-400">{u.email}</p>
                </div>
                <button onClick={() => onAdd(u.id)} className="btn-primary py-1 px-2.5 text-xs">
                  <UserPlus size={12} /> Add
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
