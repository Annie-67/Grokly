import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Sparkles } from 'lucide-react'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const r = await api.post('/api/auth/login', form)
      login(r.data.token, { name: r.data.name, onboarded: r.data.onboarded })
      navigate(r.data.onboarded ? '/dashboard' : '/onboarding')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:'linear-gradient(135deg,#7c3aed,#0d9488)'}}>
              <Sparkles size={20} className="text-white" />
            </div>
            <span className="font-display text-2xl font-bold text-aurora-text">Grokly</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-aurora-text mb-2">Welcome back</h1>
          <p className="text-aurora-muted text-sm">Your AI study companion is waiting</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-aurora-muted mb-1.5 uppercase tracking-wider">Email</label>
              <input
                className="input-aurora"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-aurora-muted mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <input
                  className="input-aurora pr-10"
                  type={show ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  required
                />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-aurora-muted hover:text-aurora-text transition-colors">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 flex items-center justify-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-aurora-muted text-sm mt-6">
          New to Grokly?{' '}
          <Link to="/signup" className="text-aurora-purple-light hover:text-aurora-accent transition-colors font-medium">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
