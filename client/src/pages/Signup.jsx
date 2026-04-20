import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'
import { BrandMark } from '../components/BrandMark'

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const r = await api.post('/api/auth/signup', form)
      login(r.data.token, { name: r.data.name, onboarded: false })
      navigate('/onboarding')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      <div className="absolute top-[18%] right-[10%] w-56 h-56 rounded-full bg-fuchsia-500/10 blur-[64px] pointer-events-none hidden lg:block" />
      <div className="w-full max-w-md animate-slide-up relative">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-5">
            <BrandMark size="lg" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-aurora-teal-light via-white to-aurora-purple-light mb-2">
            Create account
          </h1>
          <p className="text-aurora-muted text-sm">Step into a calmer, brighter way to study.</p>
        </div>

        <div className="glass-card p-8 sm:p-9">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-aurora-muted mb-1.5 uppercase tracking-wider">Full Name</label>
              <input className="input-aurora" type="text" placeholder="Your name" value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-aurora-muted mb-1.5 uppercase tracking-wider">Email</label>
              <input className="input-aurora" type="email" placeholder="you@example.com" value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-aurora-muted mb-1.5 uppercase tracking-wider">Password</label>
              <div className="relative">
                <input className="input-aurora pr-10" type={show ? 'text' : 'password'} placeholder="Min 8 characters"
                  value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required minLength={8} />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-aurora-muted hover:text-aurora-text transition-colors">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 flex items-center justify-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-aurora-muted text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-aurora-purple-light hover:text-aurora-accent transition-colors font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
