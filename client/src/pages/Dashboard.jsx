import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Plus, BookOpen, Sparkles, LogOut, ChevronRight, Trash2, X } from 'lucide-react'

function SubjectCard({ subject, onDelete, onClick }) {
  return (
    <div onClick={onClick}
      className="glass-card p-6 cursor-pointer group hover:border-aurora-purple transition-all duration-200 relative"
      style={{borderColor:'rgba(42,42,90,0.8)'}}>
      <button onClick={e => { e.stopPropagation(); onDelete(subject.id) }}
        className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 text-aurora-muted hover:text-red-400 transition-all">
        <Trash2 size={15} />
      </button>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{background:'linear-gradient(135deg,rgba(124,58,237,0.25),rgba(13,148,136,0.25))'}}>
          <BookOpen size={18} className="text-aurora-purple-light" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-aurora-text truncate group-hover:text-aurora-accent transition-colors">
            {subject.name}
          </h3>
          {subject.description && (
            <p className="text-aurora-muted text-xs mt-1 line-clamp-2">{subject.description}</p>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-aurora-border">
        <span className="text-xs text-aurora-muted">View subject</span>
        <ChevronRight size={14} className="text-aurora-muted group-hover:text-aurora-purple-light transition-colors" />
      </div>
    </div>
  )
}

function CreateModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ name: '', description: '', syllabus: '' })
  const [loading, setLoading] = useState(false)

  const submit = async e => {
    e.preventDefault()
    if (!form.name.trim()) return toast.error('Subject name is required')
    setLoading(true)
    try {
      const r = await api.post('/api/subjects/', form)
      onCreate(r.data)
      toast.success('Subject created!')
      onClose()
    } catch {
      toast.error('Failed to create subject')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{background:'rgba(13,13,26,0.85)', backdropFilter:'blur(4px)'}}>
      <div className="glass-card p-8 w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold text-aurora-text">New Subject</h2>
          <button onClick={onClose} className="text-aurora-muted hover:text-aurora-text transition-colors"><X size={20} /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-aurora-muted mb-1.5 uppercase tracking-wider">Subject Name *</label>
            <input className="input-aurora" placeholder="e.g. Data Structures" value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-xs font-medium text-aurora-muted mb-1.5 uppercase tracking-wider">Description</label>
            <input className="input-aurora" placeholder="Brief description..." value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-medium text-aurora-muted mb-1.5 uppercase tracking-wider">Syllabus</label>
            <textarea className="input-aurora resize-none" rows={3} placeholder="Paste your syllabus here..."
              value={form.syllabus} onChange={e => setForm(p => ({ ...p, syllabus: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Plus size={16} /> Create</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    api.get('/api/subjects/').then(r => setSubjects(r.data)).finally(() => setLoading(false))
  }, [])

  const deleteSubject = async id => {
    if (!confirm('Delete this subject and all its content?')) return
    await api.delete(`/api/subjects/${id}`)
    setSubjects(p => p.filter(s => s.id !== id))
    toast.success('Subject deleted')
  }

  return (
    <div className="min-h-screen">
      <nav className="border-b border-aurora-border px-6 py-4 flex items-center justify-between"
        style={{background:'rgba(13,13,26,0.8)', backdropFilter:'blur(12px)'}}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{background:'linear-gradient(135deg,#7c3aed,#0d9488)'}}>
            <Sparkles size={16} className="text-white" />
          </div>
          <span className="font-display text-lg font-bold text-aurora-text">Grokly</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-aurora-muted text-sm hidden sm:block">Hey, {user?.name?.split(' ')[0]} 👋</span>
          <button onClick={logout} className="btn-ghost flex items-center gap-1.5 text-xs py-2 px-3">
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-aurora-text">My Subjects</h1>
            <p className="text-aurora-muted text-sm mt-1">Select a subject to study or add a new one</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> New Subject
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3].map(i => (
              <div key={i} className="glass-card p-6 h-32 animate-pulse"
                style={{background:'linear-gradient(90deg,rgba(22,22,58,0.6) 25%,rgba(42,42,90,0.3) 50%,rgba(22,22,58,0.6) 75%)',backgroundSize:'200% 100%',animation:'shimmer 1.5s infinite'}} />
            ))}
          </div>
        ) : subjects.length === 0 ? (
          <div className="glass-card p-16 text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{background:'rgba(124,58,237,0.1)'}}>
              <BookOpen size={28} className="text-aurora-purple-light" />
            </div>
            <h3 className="font-display text-lg font-semibold text-aurora-text mb-2">No subjects yet</h3>
            <p className="text-aurora-muted text-sm mb-6">Create your first subject to start studying smarter</p>
            <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2">
              <Plus size={16} /> Create Subject
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {subjects.map(s => (
              <SubjectCard key={s.id} subject={s}
                onClick={() => navigate(`/subject/${s.id}`)}
                onDelete={deleteSubject} />
            ))}
            <button onClick={() => setShowCreate(true)}
              className="glass-card p-6 flex flex-col items-center justify-center gap-3 cursor-pointer border-dashed hover:border-aurora-purple transition-all duration-200 min-h-32"
              style={{borderStyle:'dashed'}}>
              <div className="w-10 h-10 rounded-xl border-2 border-dashed border-aurora-border flex items-center justify-center">
                <Plus size={18} className="text-aurora-muted" />
              </div>
              <span className="text-aurora-muted text-sm">Add subject</span>
            </button>
          </div>
        )}
      </main>

      {showCreate && <CreateModal onClose={() => setShowCreate(false)} onCreate={s => setSubjects(p => [...p, s])} />}
    </div>
  )
}
