import { useEffect, useRef, Suspense } from 'react'
import { AuroraSceneCanvas } from './AuroraSceneCanvas'

export function AuroraBackground() {
  const mouse = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = -((e.clientY / window.innerHeight) * 2 - 1)
      mouse.current.x = nx
      mouse.current.y = ny
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <div className="aurora-root fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden>
      {/* CSS aurora curtains */}
      <div className="aurora-curtains absolute inset-0" />
      <div className="aurora-ribbon aurora-ribbon-a" />
      <div className="aurora-ribbon aurora-ribbon-b" />
      <div className="aurora-ribbon aurora-ribbon-c" />

      {/* WebGL layer — hidden for prefers-reduced-motion */}
      <div className="aurora-3d-wrap absolute inset-0 z-[1]">
        <Suspense fallback={null}>
          <AuroraSceneCanvas mouseRef={mouse} />
        </Suspense>
      </div>

      <div className="aurora-noise absolute inset-0 z-[2]" />
      <div className="aurora-vignette absolute inset-0 z-[3]" />
    </div>
  )
}
