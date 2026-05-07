/**
 * Login page — minimal, refined auth form.
 */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Spinner } from '../components/LoadingSpinner'
import { Zap, Mail, Lock } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const demoLogin = async (email, password) => {
    setForm({ email, password })
    setLoading(true)
    try {
      await login(email, password)
      toast.success('Logged in as demo user')
      navigate('/dashboard')
    } catch {
      toast.error('Demo login failed — make sure backend is seeded')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fadeIn">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center shadow">
            <Zap size={18} className="text-white" />
          </div>
          <span className="font-display font-bold text-2xl text-ink-900">TeamTask</span>
        </div>

        <div className="card shadow-card-lg">
          <h1 className="text-xl font-display font-bold text-ink-900 mb-1">Welcome back</h1>
          <p className="text-sm text-slate-400 mb-6">Sign in to your account to continue</p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email" name="email" value={form.email} onChange={handle}
                  className="input pl-9" placeholder="you@example.com" required
                />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password" name="password" value={form.password} onChange={handle}
                  className="input pl-9" placeholder="••••••••" required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full justify-center py-2.5" disabled={loading}>
              {loading ? <Spinner size={16} /> : null}
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-5 pt-5 border-t border-border">
            <p className="text-xs text-slate-400 mb-3 text-center font-medium uppercase tracking-wide">
              Demo accounts
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => demoLogin('admin@demo.com', 'admin123')}
                className="btn-secondary text-xs py-2 justify-center"
              >
                Admin Demo
              </button>
              <button
                onClick={() => demoLogin('sam@demo.com', 'member123')}
                className="btn-secondary text-xs py-2 justify-center"
              >
                Member Demo
              </button>
            </div>
          </div>

          <p className="text-sm text-center text-slate-500 mt-4">
            No account?{' '}
            <Link to="/signup" className="text-accent hover:text-accent-dark font-medium">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
