import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Sparkles, Stars } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'

function CameraRig({ mouse }) {
  const { camera } = useThree()
  useFrame((_, dt) => {
    const tx = THREE.MathUtils.clamp(mouse.current.x, -1, 1) * 3.2
    const ty = THREE.MathUtils.clamp(mouse.current.y, -1, 1) * 2.2
    const lerp = 1 - Math.pow(0.00012, dt)

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, tx, lerp)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, ty, lerp)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 8.8, lerp)
    camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, -mouse.current.x * 0.06, lerp)
    camera.lookAt(0, 0, 0)
  })
  return null
}

function OrbitingShapes({ children }) {
  const ref = useRef()
  useFrame((_, dt) => {
    if (!ref.current) return
    const t = performance.now() * 0.001
    ref.current.rotation.y += dt * 0.14
    ref.current.rotation.x = Math.sin(t * 0.22) * 0.14
  })
  return <group ref={ref}>{children}</group>
}

function WireIco({ color, opacity = 0.14, radius = 1.6, detail = 1, position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const mat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [color, opacity],
  )

  return (
    <lineSegments position={position} rotation={rotation}>
      <icosahedronGeometry args={[radius, detail]} />
      <primitive object={mat} attach="material" />
    </lineSegments>
  )
}

function ShootingStars({ count = 6 }) {
  const group = useRef()

  const stars = useMemo(() => {
    const rng = (min, max) => min + Math.random() * (max - min)
    return Array.from({ length: count }).map(() => ({
      x: rng(-14, 14),
      y: rng(-10, 10),
      z: rng(-11, -4),
      // diagonal screen streaks (top-left -> bottom-right bias)
      vx: rng(6.0, 10.5),
      vy: rng(-4.5, -7.5),
      life: rng(0.35, 1.15),
      seed: Math.random() * 1000,
    }))
  }, [count])

  useFrame((_, dt) => {
    if (!group.current) return
    const t = performance.now() * 0.001
    for (let i = 0; i < group.current.children.length; i++) {
      const child = group.current.children[i]
      const s = stars[i]
      if (!child || !s) continue

      s.life -= dt
      if (s.life <= 0) {
        // spawn from upper-left-ish region, travel diagonally down-right
        s.x = -14 + Math.random() * 6
        s.y = 7 + Math.random() * 6
        s.z = -6 - Math.random() * 6
        s.vx = 6 + Math.random() * 7
        s.vy = -4 + Math.random() * -5
        s.life = 0.45 + Math.random() * 1.15
        s.seed = t + Math.random() * 10
      }

      child.position.x += s.vx * dt
      child.position.y += s.vy * dt
      child.position.z = s.z

      const fade = Math.min(1, Math.max(0, s.life / 0.6))
      child.scale.setScalar(0.75 + 0.9 * fade)
      child.rotation.z = -0.72

      // wrap/reset if it exits view
      if (child.position.x > 16 || child.position.y < -12) {
        s.life = 0
      }
    }
  })

  return (
    <group ref={group}>
      {stars.map((s, idx) => (
        <lineSegments
          // eslint-disable-next-line react/no-array-index-key
          key={idx}
          position={[s.x, s.y, s.z]}
          geometry={new THREE.BufferGeometry().setAttribute(
            'position',
            new THREE.BufferAttribute(
              new Float32Array([
                -0.9, 0.45, 0,
                0.9, -0.45, 0,
              ]),
              3,
            ),
          )}
          material={new THREE.LineBasicMaterial({
            color: '#f5d0fe',
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })}
        />
      ))}
    </group>
  )
}

function SceneMeshes({ mouse }) {
  const group = useRef()

  useFrame((_, dt) => {
    if (!group.current) return
    const lerp = 1 - Math.pow(0.0002, dt)
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, mouse.current.x * 0.28, lerp)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -mouse.current.y * 0.18, lerp)
    group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, mouse.current.x * 0.28, lerp)
    group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, mouse.current.y * 0.18, lerp)
  })

  const system = useMemo(() => {
    // UX-tuned: fewer objects, clear hierarchy.
    // Motion style: straight drifting paths (cleaner than orbital ellipses for UI BG).
    return [
      // Hero core (stable anchor)
      { r: 2.75, d: 1, type: 'core', col: '#a855f7', op: 0.2, tilt: [0.18, 0.32, 0.1] },

      // Two satellites — always close to the core (top-right / bottom-left),
      // following the same path/response so it reads as one designed cluster.
      { r: 1.25, d: 1, type: 'satellite', col: '#2dd4bf', op: 0.17, offset: [4.2, 2.85, -0.65], wobble: 0.22, phase: 0.9, tilt: [0.28, -0.18, 0.12] },
      { r: 0.95, d: 1, type: 'satellite', col: '#818cf8', op: 0.15, offset: [-3.15, -2.45, -0.85], wobble: 0.26, phase: 2.35, tilt: [-0.14, 0.34, -0.08] },
    ]
  }, [])

  const orbiters = useRef([])

  useFrame(() => {
    const t = performance.now() * 0.001
    const mx = THREE.MathUtils.clamp(mouse.current.x, -1, 1)
    const my = THREE.MathUtils.clamp(mouse.current.y, -1, 1)
    const coreNode = orbiters.current[0]
    for (let i = 0; i < orbiters.current.length; i++) {
      const node = orbiters.current[i]
      const cfg = system[i]
      if (!node || !cfg) continue

      // Cursor parallax: subtle, depth-aware, consistent across objects
      const depthFactor = 0.65 + i * 0.06
      const px = mx * depthFactor
      const py = my * depthFactor * 0.75

      if (cfg.type === 'core') {
        // Keep the core mostly stable, but responsive.
        node.position.x = THREE.MathUtils.lerp(node.position.x, px * 0.55, 0.06)
        node.position.y = THREE.MathUtils.lerp(node.position.y, 0.25 + py * 0.45, 0.06)
        node.position.z = THREE.MathUtils.lerp(node.position.z, -2.75, 0.06)
        node.rotation.y += 0.0025
        node.rotation.x = THREE.MathUtils.lerp(node.rotation.x, -py * 0.08, 0.06)
        node.rotation.z = THREE.MathUtils.lerp(node.rotation.z, px * 0.06, 0.06)
        continue
      }

      if (cfg.type === 'satellite') {
        if (!coreNode) continue

        const a = t + cfg.phase
        const breath = Math.sin(t * 0.55 + cfg.phase) * cfg.wobble
        const sway = Math.cos(t * 0.42 + cfg.phase * 1.3) * (cfg.wobble * 0.55)

        // Offset that gently rotates with the core so it feels attached.
        const off = new THREE.Vector3(cfg.offset[0], cfg.offset[1], cfg.offset[2])
        off.applyEuler(new THREE.Euler(0, coreNode.rotation.y * 0.65, coreNode.rotation.z * 0.65))

        const tx = coreNode.position.x + off.x + px * 0.35
        const ty = coreNode.position.y + off.y + py * 0.35 + breath
        const tz = coreNode.position.z + off.z + sway

        node.position.x = THREE.MathUtils.lerp(node.position.x, tx, 0.06)
        node.position.y = THREE.MathUtils.lerp(node.position.y, ty, 0.06)
        node.position.z = THREE.MathUtils.lerp(node.position.z, tz, 0.06)

        // Rotate calmly, mostly following the core
        node.rotation.y = a * 0.05 + mx * 0.12 + coreNode.rotation.y * 0.7
        node.rotation.x = a * 0.03 - my * 0.1 + coreNode.rotation.x * 0.7
        node.rotation.z = Math.sin(t * 0.35 + cfg.phase) * 0.1 + mx * 0.04 + coreNode.rotation.z * 0.7
      }
    }
  })

  return (
    <group ref={group}>
      <OrbitingShapes>
        {/* central + orbiting icosahedron wireframes */}
        {system.map((cfg, idx) => {
          const isCenter = cfg.type === 'core'
          return (
            <group
              // eslint-disable-next-line react/no-array-index-key
              key={idx}
              ref={(el) => {
                orbiters.current[idx] = el
              }}
              position={isCenter ? [0, 0.25, -2.75] : [0, 0, 0]}
              rotation={cfg.tilt ?? [0, 0, 0]}
            >
              <WireIco color={cfg.col} opacity={cfg.op} radius={cfg.r} detail={cfg.d} />
            </group>
          )
        })}
      </OrbitingShapes>
    </group>
  )
}

export function AuroraSceneCanvas({ mouseRef }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8.8], fov: 40 }}
      dpr={[1, Math.min(window.devicePixelRatio, 2)]}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      }}
      style={{ background: 'transparent' }}
    >
      <CameraRig mouse={mouseRef} />
      <Suspense fallback={null}>
        <ambientLight intensity={0.22} />
        <directionalLight position={[6, 7, 6]} intensity={0.55} color="#ffffff" />
        <pointLight position={[8, 5, 8]} intensity={1.35} color="#ddd6fe" distance={55} />
        <pointLight position={[-8, -4, 6]} intensity={1.05} color="#5eead4" distance={52} />

        <Environment preset="city">
          <Lightformer intensity={3} position={[0, 3, -10]} scale={[10, 4, 1]} color="#a855f7" />
          <Lightformer intensity={2.2} position={[-6, 0, -10]} scale={[6, 2, 1]} color="#2dd4bf" />
          <Lightformer intensity={1.4} position={[6, -1, -10]} scale={[6, 2, 1]} color="#818cf8" />
        </Environment>

        <SceneMeshes mouse={mouseRef} />
        <Stars
          radius={58}
          depth={44}
          count={950}
          factor={2.8}
          saturation={0}
          fade
          speed={0.35}
        />
        <Sparkles count={240} speed={0.6} size={2.2} scale={[26, 14, 14]} color="#f5d0fe" opacity={0.85} />
        <ShootingStars count={5} />

        <EffectComposer multisampling={0}>
          <Bloom intensity={1.15} luminanceThreshold={0.12} luminanceSmoothing={0.2} mipmapBlur />
        </EffectComposer>
      </Suspense>
    </Canvas>
  )
}
