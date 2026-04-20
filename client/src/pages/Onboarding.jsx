import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Sparkles, ChevronRight, ChevronLeft, BookOpen, Zap, Heart, GraduationCap } from 'lucide-react'

const STEPS = [
  {
    key: 'explanation_style',
    icon: <BookOpen size={22} />,
    title: 'How do you like things explained?',
    subtitle: 'Grokly will tailor every explanation to match your style',
    options: [
      { value: 'simple', label: 'Keep it simple', desc: 'Plain language, no jargon' },
      { value: 'detailed', label: 'Give me the full picture', desc: 'Thorough and comprehensive' },
      { value: 'example-heavy', label: 'Show me examples', desc: 'Analogies and real-world cases' },
    ]
  },
  {
    key: 'learning_pace',
    icon: <Zap size={22} />,
    title: 'What\'s your learning pace?',
    subtitle: 'We\'ll adjust how deep we go based on your preference',
    options: [
      { value: 'quick-overview', label: 'Quick overview', desc: 'Hit the key points fast' },
      { value: 'deep-dive', label: 'Deep dive', desc: 'I want to really understand it' },
    ]
  },
  {
    key: 'tone',
    icon: <Heart size={22} />,
    title: 'What tone works best for you?',
    subtitle: 'Your AI companion will speak to you this way',
    options: [
      { value: 'friendly', label: 'Friendly & casual', desc: 'Like a smart friend explaining' },
      { value: 'formal', label: 'Formal & precise', desc: 'Academic and structured' },
      { value: 'motivating', label: 'Motivating & energetic', desc: 'Keep me pumped to learn' },
    ]
  },
  {
    key: 'field_of_study',
    icon: <GraduationCap size={22} />,
    title: 'What do you study?',
    subtitle: 'This helps Grokly use relevant examples and context',
    options: [
      { value: 'Engineering', label: 'Engineering', desc: '' },
      { value: 'Medicine', label: 'Medicine / Health', desc: '' },
      { value: 'Commerce', label: 'Commerce / Business', desc: '' },
      { value: 'Arts & Humanities', label: 'Arts & Humanities', desc: '' },
      { value: 'Science', label: 'Pure Sciences', desc: '' },
      { value: 'Law', label: 'Law', desc: '' },
      { value: 'Computer Science', label: 'Computer Science', desc: '' },
      { value: 'Other', label: 'Other', desc: '' },
    ]
  }
]

export default function Onboarding() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(false)
  const { refreshUser } = useAuth()
  const navigate = useNavigate()

  const current = STEPS[step]
  const selected = answers[current.key]

  const pick = val => setAnswers(p => ({ ...p, [current.key]: val }))

  const next = async () => {
    if (!selected) return toast.error('Please pick an option')
    if (step < STEPS.length - 1) {
      setStep(s => s + 1)
    } else {
      setLoading(true)
      try {
        await api.post('/api/auth/onboarding', answers)
        await refreshUser()
        navigate('/dashboard')
        toast.success('Welcome to Grokly! 🎉')
      } catch {
        toast.error('Failed to save preferences')
      } finally {
        setLoading(false)
      }
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{background:'linear-gradient(135deg,#7c3aed,#0d9488)'}}>
              <Sparkles size={18} className="text-white" />
            </div>
            <span className="font-display text-xl font-bold text-aurora-text">Grokly</span>
          </div>
          <p className="text-aurora-muted text-sm mb-4">Step {step + 1} of {STEPS.length}</p>
          <div className="w-full h-1 bg-aurora-border rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500"
              style={{width:`${progress}%`, background:'linear-gradient(90deg,#7c3aed,#0d9488)'}} />
          </div>
        </div>

        <div className="glass-card p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-aurora-purple-light"
              style={{background:'rgba(124,58,237,0.15)'}}>
              {current.icon}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-aurora-text">{current.title}</h2>
            </div>
          </div>
          <p className="text-aurora-muted text-sm mb-6 ml-13">{current.subtitle}</p>

          <div className="space-y-3">
            {current.options.map(opt => (
              <button key={opt.value} onClick={() => pick(opt.value)}
                className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all duration-200 ${
                  selected === opt.value
                    ? 'border-aurora-purple bg-aurora-subtle text-aurora-text'
                    : 'border-aurora-border text-aurora-muted hover:border-aurora-purple hover:text-aurora-text'
                }`}
                style={selected === opt.value ? {background:'linear-gradient(135deg,rgba(124,58,237,0.15),rgba(13,148,136,0.15))'} : {}}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-sm">{opt.label}</div>
                    {opt.desc && <div className="text-xs opacity-60 mt-0.5">{opt.desc}</div>}
                  </div>
                  {selected === opt.value && (
                    <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{background:'linear-gradient(135deg,#7c3aed,#0d9488)'}}>
                      <div className="w-2 h-2 rounded-full bg-white" />
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <button onClick={() => setStep(s => s - 1)} className="btn-ghost flex items-center gap-1.5">
                <ChevronLeft size={16} /> Back
              </button>
            )}
            <button onClick={next} disabled={loading || !selected}
              className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> :
                step === STEPS.length - 1 ? (
                  <><Sparkles size={16} /> Let's go!</>
                ) : (
                  <>Next <ChevronRight size={16} /></>
                )
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
