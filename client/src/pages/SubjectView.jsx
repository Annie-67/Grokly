import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Plus, Upload, Link2, Trash2, FileText, BookOpen,
  Sparkles, ChevronDown, ChevronUp, X, ExternalLink, FileIcon
} from 'lucide-react'

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{background:'rgba(13,13,26,0.85)', backdropFilter:'blur(4px)'}}>
      <div className="glass-card p-7 w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-bold text-aurora-text">{title}</h3>
          <button onClick={onClose} className="text-aurora-muted hover:text-aurora-text transition-colors"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function UnitCard({ unit, subjectId, onDelete, onRefresh }) {
  const [open, setOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showLinkForm, setShowLinkForm] = useState(false)
  const [link, setLink] = useState({ title: '', url: '' })
  const fileRef = useRef()

  const uploadMaterial = async e => {
    const file = e.target.files[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    fd.append('title', file.name.replace(/\.[^.]+$/, ''))
    setUploading(true)
    try {
      await api.post(`/api/units/${unit.id}/materials`, fd)
      toast.success('Material uploaded!')
      onRefresh()
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  const addLink = async e => {
    e.preventDefault()
    if (!link.title || !link.url) return
    try {
      await api.post(`/api/units/${unit.id}/links`, link)
      toast.success('Link added!')
      setLink({ title: '', url: '' })
      setShowLinkForm(false)
      onRefresh()
    } catch { toast.error('Failed to add link') }
  }

  const deleteMaterial = async matId => {
    await api.delete(`/api/units/${unit.id}/materials/${matId}`)
    toast.success('Deleted')
    onRefresh()
  }

  const deleteLink = async linkId => {
    await api.delete(`/api/units/${unit.id}/links/${linkId}`)
    onRefresh()
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center justify-between p-4 cursor-pointer" onClick={() => setOpen(o => !o)}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{background:'rgba(124,58,237,0.15)'}}>
            <FileText size={14} className="text-aurora-purple-light" />
          </div>
          <div>
            <h4 className="font-medium text-aurora-text text-sm">{unit.name}</h4>
            <p className="text-aurora-muted text-xs">
              {(unit.materials?.length || 0)} files · {(unit.links?.length || 0)} links
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={e => { e.stopPropagation(); onDelete(unit.id) }}
            className="text-aurora-muted hover:text-red-400 transition-colors p-1">
            <Trash2 size={14} />
          </button>
          {open ? <ChevronUp size={16} className="text-aurora-muted" /> : <ChevronDown size={16} className="text-aurora-muted" />}
        </div>
      </div>

      {open && (
        <div className="px-4 pb-4 border-t border-aurora-border pt-4 space-y-3">
          {unit.materials?.map(m => (
            <div key={m.id} className="flex items-center gap-2 p-2.5 rounded-lg group"
              style={{background:'rgba(18,18,42,0.6)'}}>
              <FileIcon size={14} className="text-aurora-purple-light flex-shrink-0" />
              <span className="text-aurora-text text-xs flex-1 truncate">{m.title}</span>
              <a href={m.url} target="_blank" rel="noreferrer"
                className="text-aurora-muted hover:text-aurora-teal-light transition-colors p-1">
                <ExternalLink size={12} />
              </a>
              <button onClick={() => deleteMaterial(m.id)}
                className="text-aurora-muted hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 p-1">
                <Trash2 size={12} />
              </button>
            </div>
          ))}

          {unit.links?.map(l => (
            <div key={l.id} className="flex items-center gap-2 p-2.5 rounded-lg group"
              style={{background:'rgba(18,18,42,0.6)'}}>
              <Link2 size={14} className="text-aurora-teal-light flex-shrink-0" />
              <a href={l.url} target="_blank" rel="noreferrer"
                className="text-aurora-text text-xs flex-1 truncate hover:text-aurora-teal-light transition-colors">
                {l.title}
              </a>
              <button onClick={() => deleteLink(l.id)}
                className="text-aurora-muted hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 p-1">
                <Trash2 size={12} />
              </button>
            </div>
          ))}

          <div className="flex gap-2 pt-1">
            <input type="file" ref={fileRef} className="hidden" accept=".pdf,.ppt,.pptx,.doc,.docx" onChange={uploadMaterial} />
            <button onClick={() => fileRef.current.click()} disabled={uploading}
              className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1.5">
              <Upload size={12} />
              {uploading ? 'Uploading...' : 'Upload file'}
            </button>
            <button onClick={() => setShowLinkForm(s => !s)}
              className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1.5">
              <Link2 size={12} /> Add link
            </button>
          </div>

          {showLinkForm && (
            <form onSubmit={addLink} className="space-y-2 pt-1">
              <input className="input-aurora text-xs py-2" placeholder="Title" value={link.title}
                onChange={e => setLink(p => ({ ...p, title: e.target.value }))} required />
              <input className="input-aurora text-xs py-2" placeholder="https://..." value={link.url}
                onChange={e => setLink(p => ({ ...p, url: e.target.value }))} required />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowLinkForm(false)} className="btn-ghost text-xs py-1.5 px-3">Cancel</button>
                <button type="submit" className="btn-primary text-xs py-1.5 px-3">Save link</button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  )
}

export default function SubjectView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [subject, setSubject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showUnitModal, setShowUnitModal] = useState(false)
  const [showBookModal, setShowBookModal] = useState(false)
  const [unitName, setUnitName] = useState('')
  const [bookFile, setBookFile] = useState(null)
  const [bookTitle, setBookTitle] = useState('')
  const [uploading, setUploading] = useState(false)
  const bookFileRef = useRef()

  const load = async () => {
    try {
      const r = await api.get(`/api/subjects/${id}`)
      setSubject(r.data)
    } catch { toast.error('Failed to load subject') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [id])

  const createUnit = async e => {
    e.preventDefault()
    if (!unitName.trim()) return
    try {
      await api.post('/api/units/', { name: unitName, subject_id: id })
      setUnitName('')
      setShowUnitModal(false)
      toast.success('Unit created!')
      load()
    } catch { toast.error('Failed') }
  }

  const uploadBook = async e => {
    e.preventDefault()
    if (!bookFile || !bookTitle.trim()) return
    const fd = new FormData()
    fd.append('file', bookFile)
    fd.append('title', bookTitle)
    setUploading(true)
    try {
      await api.post(`/api/subjects/${id}/books`, fd)
      setBookFile(null)
      setBookTitle('')
      setShowBookModal(false)
      toast.success('Book uploaded!')
      load()
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  const deleteUnit = async uid => {
    if (!confirm('Delete this unit?')) return
    await api.delete(`/api/units/${uid}`)
    toast.success('Unit deleted')
    load()
  }

  const deleteBook = async bid => {
    await api.delete(`/api/subjects/${id}/books/${bid}`)
    toast.success('Book removed')
    load()
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-aurora-purple border-t-transparent animate-spin" />
    </div>
  )

  if (!subject) return <div className="p-8 text-aurora-muted">Subject not found</div>

  return (
    <div className="min-h-screen">
      <nav className="border-b border-aurora-border px-6 py-4 flex items-center justify-between"
        style={{background:'rgba(13,13,26,0.8)', backdropFilter:'blur(12px)'}}>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="text-aurora-muted hover:text-aurora-text transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="font-display font-bold text-aurora-text text-lg leading-tight">{subject.name}</h1>
            {subject.description && <p className="text-aurora-muted text-xs">{subject.description}</p>}
          </div>
        </div>
        <Link to={`/subject/${id}/explainer`}
          className="btn-primary flex items-center gap-2 text-sm">
          <Sparkles size={15} /> AI Explainer
        </Link>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left col */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-aurora-text">Units</h2>
              <button onClick={() => setShowUnitModal(true)}
                className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1.5">
                <Plus size={12} /> Add unit
              </button>
            </div>
            {subject.units?.length === 0 ? (
              <div className="glass-card p-8 text-center">
                <p className="text-aurora-muted text-sm">No units yet — add your first unit</p>
              </div>
            ) : (
              <div className="space-y-3">
                {subject.units.map(u => (
                  <UnitCard key={u.id} unit={u} subjectId={id} onDelete={deleteUnit} onRefresh={load} />
                ))}
              </div>
            )}
          </div>

          {/* AI Notes */}
          {subject.ai_notes?.length > 0 && (
            <div>
              <h2 className="font-display font-semibold text-aurora-text mb-4">AI Notes</h2>
              <div className="space-y-2">
                {subject.ai_notes.map(n => (
                  <div key={n.id} className="glass-card p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{background:'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(13,148,136,0.2))'}}>
                      <FileText size={14} className="text-aurora-purple-light" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-aurora-text text-sm font-medium truncate">{n.topic}</p>
                      <p className="text-aurora-muted text-xs">{new Date(n.created_at).toLocaleDateString()}</p>
                    </div>
                    <a href={n.url} target="_blank" rel="noreferrer"
                      className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1">
                      <ExternalLink size={12} /> Open
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right col */}
        <div className="space-y-6">
          {subject.syllabus && (
            <div className="glass-card p-5">
              <h3 className="font-display font-semibold text-aurora-text mb-3 text-sm">Syllabus</h3>
              <p className="text-aurora-muted text-xs leading-relaxed whitespace-pre-line">{subject.syllabus}</p>
            </div>
          )}

          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-aurora-text text-sm">Reference Books</h3>
              <button onClick={() => setShowBookModal(true)}
                className="text-aurora-muted hover:text-aurora-purple-light transition-colors">
                <Plus size={16} />
              </button>
            </div>
            {subject.books?.length === 0 ? (
              <p className="text-aurora-muted text-xs">No books yet</p>
            ) : (
              <div className="space-y-2">
                {subject.books.map(b => (
                  <div key={b.id} className="flex items-center gap-2 group">
                    <BookOpen size={13} className="text-aurora-teal-light flex-shrink-0" />
                    <span className="text-aurora-text text-xs flex-1 truncate">{b.title}</span>
                    <a href={b.url} target="_blank" rel="noreferrer"
                      className="text-aurora-muted hover:text-aurora-teal-light transition-colors">
                      <ExternalLink size={11} />
                    </a>
                    <button onClick={() => deleteBook(b.id)}
                      className="text-aurora-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {showUnitModal && (
        <Modal title="New Unit" onClose={() => setShowUnitModal(false)}>
          <form onSubmit={createUnit} className="space-y-4">
            <input className="input-aurora" placeholder="e.g. Unit 1: Arrays & Pointers" value={unitName}
              onChange={e => setUnitName(e.target.value)} required autoFocus />
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowUnitModal(false)} className="btn-ghost flex-1">Cancel</button>
              <button type="submit" className="btn-primary flex-1">Create Unit</button>
            </div>
          </form>
        </Modal>
      )}

      {showBookModal && (
        <Modal title="Upload Reference Book" onClose={() => setShowBookModal(false)}>
          <form onSubmit={uploadBook} className="space-y-4">
            <input className="input-aurora" placeholder="Book title" value={bookTitle}
              onChange={e => setBookTitle(e.target.value)} required />
            <div>
              <input type="file" ref={bookFileRef} className="hidden" accept=".pdf"
                onChange={e => setBookFile(e.target.files[0])} />
              <button type="button" onClick={() => bookFileRef.current.click()}
                className="w-full border-2 border-dashed border-aurora-border rounded-xl p-6 text-center hover:border-aurora-purple transition-colors">
                {bookFile ? (
                  <p className="text-aurora-text text-sm">{bookFile.name}</p>
                ) : (
                  <>
                    <Upload size={20} className="mx-auto mb-2 text-aurora-muted" />
                    <p className="text-aurora-muted text-sm">Click to upload PDF</p>
                  </>
                )}
              </button>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowBookModal(false)} className="btn-ghost flex-1">Cancel</button>
              <button type="submit" disabled={uploading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {uploading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Upload'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
