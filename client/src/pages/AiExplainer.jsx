import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import toast from 'react-hot-toast'
import ReactMarkdown from 'react-markdown'
import {
  ArrowLeft, Sparkles, Send, Globe, Save, FileText,
  BookOpen, CheckSquare, Square, RotateCcw, Download
} from 'lucide-react'

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-aurora-border' : ''
      }`} style={!isUser ? {background:'linear-gradient(135deg,#7c3aed,#0d9488)'} : {}}>
        {isUser
          ? <span className="text-xs font-bold text-aurora-muted">You</span>
          : <Sparkles size={14} className="text-white" />
        }
      </div>
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-lg ${
        isUser
          ? 'text-aurora-text text-sm'
          : 'text-aurora-text'
      }`}
      style={isUser
        ? {
            background: 'linear-gradient(145deg, rgba(42,42,90,0.75), rgba(30,30,70,0.65))',
            borderTopRightRadius: '4px',
            border: '1px solid rgba(124, 58, 237, 0.15)',
          }
        : {
            background: 'linear-gradient(145deg, rgba(22,22,58,0.92), rgba(14,14,40,0.88))',
            border: '1px solid rgba(124, 58, 237, 0.22)',
            borderTopLeftRadius: '4px',
            boxShadow: '0 0 24px rgba(124, 58, 237, 0.08)',
          }
      }>
        {isUser
          ? <p className="text-sm">{msg.content}</p>
          : <div className="prose-aurora text-sm"><ReactMarkdown>{msg.content}</ReactMarkdown></div>
        }
      </div>
    </div>
  )
}

export default function AiExplainer() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [subject, setSubject] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [useSearch, setUseSearch] = useState(false)
  const [taggedUnits, setTaggedUnits] = useState([])
  const [taggedBooks, setTaggedBooks] = useState([])
  const [savingNote, setSavingNote] = useState(false)
  const [noteTopic, setNoteTopic] = useState('')
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [lastAiResponse, setLastAiResponse] = useState('')
  const bottomRef = useRef()

  useEffect(() => {
    api.get(`/api/subjects/${id}`)
      .then(r => setSubject(r.data))
      .finally(() => setFetching(false))
  }, [id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const toggleUnit = uid => setTaggedUnits(p => p.includes(uid) ? p.filter(x => x !== uid) : [...p, uid])
  const toggleBook = bid => setTaggedBooks(p => p.includes(bid) ? p.filter(x => x !== bid) : [...p, bid])

  const send = async e => {
    e?.preventDefault()
    if (!input.trim() || loading) return
    const userMsg = { role: 'user', content: input.trim() }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)
    try {
      const r = await api.post('/api/ai/explain', {
        subject_id: id,
        tagged_unit_ids: taggedUnits,
        tagged_book_ids: taggedBooks,
        messages: newMessages,
        use_google_search: useSearch
      })
      const aiMsg = { role: 'assistant', content: r.data.response }
      setMessages(p => [...p, aiMsg])
      setLastAiResponse(r.data.response)
    } catch {
      toast.error('Failed to get response')
      setMessages(p => p.slice(0, -1))
    } finally {
      setLoading(false)
    }
  }

  const saveNote = async e => {
    e.preventDefault()
    if (!noteTopic.trim() || !lastAiResponse) return
    setSavingNote(true)
    try {
      const fullContent = messages
        .map(m => `${m.role === 'user' ? '**You:** ' : '**Grokly:** '}${m.content}`)
        .join('\n\n')
      await api.post('/api/ai/save-note', {
        subject_id: id,
        topic: noteTopic,
        content: fullContent
      })
      toast.success('AI Note saved!')
      setShowSaveModal(false)
      setNoteTopic('')
    } catch { toast.error('Failed to save note') }
    finally { setSavingNote(false) }
  }

  const clearChat = () => {
    if (messages.length === 0) return
    if (confirm('Clear this conversation?')) {
      setMessages([])
      setLastAiResponse('')
    }
  }

  if (fetching) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3">
      <div className="loader-aurora" />
      <p className="text-aurora-muted text-sm">Opening AI Explainer…</p>
    </div>
  )

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="glass-nav px-6 py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/subject/${id}`)} className="text-aurora-muted hover:text-aurora-text transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{background:'linear-gradient(135deg,#7c3aed,#0d9488)'}}>
              <Sparkles size={15} className="text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-aurora-text text-sm leading-tight">AI Explainer</h1>
              <p className="text-aurora-muted text-xs">{subject?.name}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <>
              <button onClick={clearChat} className="btn-ghost text-xs py-2 px-3 flex items-center gap-1.5">
                <RotateCcw size={12} /> Clear
              </button>
              {lastAiResponse && (
                <button onClick={() => setShowSaveModal(true)}
                  className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5">
                  <Save size={12} /> Save as Note
                </button>
              )}
            </>
          )}
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 border-r border-aurora-border/80 p-4 overflow-y-auto scrollbar-thin hidden lg:block bg-aurora-bg/40 backdrop-blur-md">
          <p className="text-xs font-medium text-aurora-muted uppercase tracking-wider mb-3">Tag Context</p>
          <p className="text-xs text-aurora-muted mb-4 leading-relaxed">
            Select which units and books Grokly should use to explain
          </p>

          {subject?.units?.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-aurora-muted mb-2 flex items-center gap-1.5">
                <FileText size={11} /> Units
              </p>
              <div className="space-y-1.5">
                {subject.units.map(u => (
                  <button key={u.id} onClick={() => toggleUnit(u.id)}
                    className="w-full flex items-center gap-2 text-left px-2.5 py-2 rounded-lg transition-all text-xs"
                    style={taggedUnits.includes(u.id)
                      ? {background:'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(13,148,136,0.2))', color:'#a855f7', border:'1px solid rgba(124,58,237,0.3)'}
                      : {background:'rgba(18,18,42,0.4)', color:'#94a3b8', border:'1px solid transparent'}
                    }>
                    {taggedUnits.includes(u.id)
                      ? <CheckSquare size={13} className="flex-shrink-0" />
                      : <Square size={13} className="flex-shrink-0" />
                    }
                    <span className="truncate">{u.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {subject?.books?.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-aurora-muted mb-2 flex items-center gap-1.5">
                <BookOpen size={11} /> Books
              </p>
              <div className="space-y-1.5">
                {subject.books.map(b => (
                  <button key={b.id} onClick={() => toggleBook(b.id)}
                    className="w-full flex items-center gap-2 text-left px-2.5 py-2 rounded-lg transition-all text-xs"
                    style={taggedBooks.includes(b.id)
                      ? {background:'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(13,148,136,0.2))', color:'#a855f7', border:'1px solid rgba(124,58,237,0.3)'}
                      : {background:'rgba(18,18,42,0.4)', color:'#94a3b8', border:'1px solid transparent'}
                    }>
                    {taggedBooks.includes(b.id)
                      ? <CheckSquare size={13} className="flex-shrink-0" />
                      : <Square size={13} className="flex-shrink-0" />
                    }
                    <span className="truncate">{b.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-aurora-border">
            <button onClick={() => setUseSearch(s => !s)}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg transition-all text-xs"
              style={useSearch
                ? {background:'rgba(13,148,136,0.15)', color:'#2dd4bf', border:'1px solid rgba(13,148,136,0.3)'}
                : {background:'rgba(18,18,42,0.4)', color:'#94a3b8', border:'1px solid transparent'}
              }>
              <Globe size={13} className="flex-shrink-0" />
              <span>Google Search</span>
              <div className={`ml-auto w-7 h-4 rounded-full transition-all ${useSearch ? 'bg-aurora-teal' : 'bg-aurora-border'}`}>
                <div className={`w-3 h-3 rounded-full bg-white mt-0.5 transition-all ${useSearch ? 'ml-3.5' : 'ml-0.5'}`} />
              </div>
            </button>
          </div>
        </aside>

        {/* Chat */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-thin">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center py-16">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
                  style={{background:'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(13,148,136,0.2))'}}>
                  <Sparkles size={28} className="text-aurora-purple-light" />
                </div>
                <h3 className="font-display text-xl font-bold text-aurora-text mb-2">Ready to explain</h3>
                <p className="text-aurora-muted text-sm max-w-sm leading-relaxed">
                  Tag your units or books on the left, then ask me anything about {subject?.name}.
                  I'll explain it in your style.
                </p>
                <div className="mt-6 flex flex-wrap gap-2 justify-center">
                  {['Explain the key concepts', 'Summarize this unit', 'Give me examples', 'What are the important formulas?'].map(q => (
                    <button key={q} onClick={() => setInput(q)}
                      className="tag-pill text-xs">{q}</button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => <Message key={i} msg={m} />)}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{background:'linear-gradient(135deg,#7c3aed,#0d9488)'}}>
                  <Sparkles size={14} className="text-white" />
                </div>
                <div className="rounded-2xl px-4 py-3 flex items-center gap-1.5"
                  style={{background:'rgba(22,22,58,0.8)', border:'1px solid rgba(42,42,90,0.6)', borderTopLeftRadius:'4px'}}>
                  <div className="w-1.5 h-1.5 rounded-full bg-aurora-purple animate-bounce" style={{animationDelay:'0ms'}} />
                  <div className="w-1.5 h-1.5 rounded-full bg-aurora-purple animate-bounce" style={{animationDelay:'150ms'}} />
                  <div className="w-1.5 h-1.5 rounded-full bg-aurora-teal animate-bounce" style={{animationDelay:'300ms'}} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="flex-shrink-0 p-4 border-t border-aurora-border/80 glass-nav">
            <form onSubmit={send} className="flex gap-3">
              <input
                className="input-aurora flex-1"
                placeholder={`Ask anything about ${subject?.name}...`}
                value={input}
                onChange={e => setInput(e.target.value)}
                disabled={loading}
              />
              <button type="submit" disabled={loading || !input.trim()}
                className="btn-primary flex items-center gap-2 flex-shrink-0 disabled:opacity-40">
                <Send size={16} />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Save Note Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 glass-modal-backdrop">
          <div className="glass-card p-7 w-full max-w-md animate-slide-up">
            <h3 className="font-display text-lg font-bold text-aurora-text mb-1">Save as AI Note</h3>
            <p className="text-aurora-muted text-xs mb-5">This will export the conversation as a PDF saved to your subject</p>
            <form onSubmit={saveNote} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-aurora-muted mb-1.5 uppercase tracking-wider">Note Topic / Title</label>
                <input className="input-aurora" placeholder="e.g. Binary Trees Explained" value={noteTopic}
                  onChange={e => setNoteTopic(e.target.value)} required autoFocus />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowSaveModal(false)} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" disabled={savingNote} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {savingNote
                    ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <><Download size={14} /> Save PDF</>
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
