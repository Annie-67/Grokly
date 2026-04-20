import { Sparkles } from 'lucide-react'

export function BrandMark({ size = 'md', className = '' }) {
  const box = size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-10 h-10 rounded-xl'
  const icon = size === 'sm' ? 16 : size === 'lg' ? 24 : 20
  const text = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div
        className={`${box} flex items-center justify-center brand-mark-glow relative overflow-hidden`}
        style={{
          background: 'linear-gradient(135deg, #7c3aed 0%, #0d9488 55%, #c084fc 100%)',
          boxShadow: '0 0 28px rgba(124, 58, 237, 0.45), 0 0 48px rgba(13, 148, 136, 0.25)',
        }}
      >
        <span className="absolute inset-0 bg-gradient-to-tr from-white/25 to-transparent opacity-40" />
        <Sparkles size={icon} className="text-white relative z-10 drop-shadow-md" />
      </div>
      <span className={`font-display font-bold text-aurora-text tracking-tight ${text}`}>Grokly</span>
    </div>
  )
}
