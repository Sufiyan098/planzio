'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface SphereCanvasProps {
  scale?: number
  progress?: number
}

const SphereCanvas = ({ scale = 1, progress = 0 }: SphereCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const ballRef = useRef<THREE.Group | null>(null)
  const targetScaleRef = useRef(scale)
  const targetPositionYRef = useRef(0)
  const targetRotationRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    targetScaleRef.current = scale
  }, [scale])

  useEffect(() => {
    if (!containerRef.current) return

    const width = containerRef.current.clientWidth || 400
    const height = containerRef.current.clientHeight || 300

    // Scene setup
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    containerRef.current.appendChild(renderer.domElement)

    camera.position.z = 3

    // Create dotted sphere
    const ballGroup = new THREE.Group()
    const dotRadius = 0.06
    const ballRadius = 1
    const dotsCount = 250
    const geometries: THREE.SphereGeometry[] = []
    const materials: THREE.MeshPhongMaterial[] = []

    // Create dots in fibonacci sphere pattern
    for (let i = 0; i < dotsCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / dotsCount)
      const theta = Math.sqrt(dotsCount * Math.PI) * phi

      const x = Math.cos(theta) * Math.sin(phi) * ballRadius
      const y = Math.sin(theta) * Math.sin(phi) * ballRadius
      const z = Math.cos(phi) * ballRadius

      const geometry = new THREE.SphereGeometry(dotRadius * (1 + progress * 0.5), 8, 8)
      const material = new THREE.MeshPhongMaterial({
        color: progress > 0.8 ? 0xa855f7 : (progress > 0.5 ? 0x7c3aed : 0x22d3ee),
        emissive: progress > 0.8 ? 0x9333ea : (progress > 0.5 ? 0x6d28d9 : 0x06b6d4),
      })

      const dot = new THREE.Mesh(geometry, material)
      geometries.push(geometry)
      materials.push(material)

      dot.position.set(x, y, z)
      dot.userData = { originalScale: 1 }
      ballGroup.add(dot)
    }

    scene.add(ballGroup)
    ballRef.current = ballGroup
    sceneRef.current = scene
    rendererRef.current = renderer

    // Lighting
    const light = new THREE.PointLight(0xffffff, 1.2, 100)
    light.position.set(5, 5, 7)
    scene.add(light)

    const light2 = new THREE.PointLight(0x22d3ee, 0.8, 100)
    light2.position.set(-5, -5, -7)
    scene.add(light2)

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
    scene.add(ambientLight)

    // Animation
    let animationFrameId: number
    let time = 0
    let currentRotationX = 0
    let currentRotationY = 0
    let currentPositionY = 0

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      time += 0.01 * (1 + progress)

      if (ballRef.current) {
        // Base auto-rotation plus pointer-influenced target rotation.
        const autoRotationX = time * 0.18
        const autoRotationY = time * 0.3
        const desiredRotationX = autoRotationX + targetRotationRef.current.x
        const desiredRotationY = autoRotationY + targetRotationRef.current.y
        currentRotationX += (desiredRotationX - currentRotationX) * 0.08
        currentRotationY += (desiredRotationY - currentRotationY) * 0.08
        ballRef.current.rotation.x = currentRotationX
        ballRef.current.rotation.y = currentRotationY

        // Pulsing scale animation.
        const pulseScale = (1 + 0.15 * Math.sin(time * 1.5)) * targetScaleRef.current * 1.3
        ballRef.current.scale.set(pulseScale, pulseScale, pulseScale)

        // Pulsing motion on a fixed Y axis (bobbing).
        targetPositionYRef.current = 0.12 * Math.sin(time * 2.0)
        currentPositionY += (targetPositionYRef.current - currentPositionY) * 0.12
        ballRef.current.position.y = currentPositionY

        // Update dot colors with pulsing glow
        ballRef.current.children.forEach((dot, index) => {
          const intensity = 0.4 + 0.6 * Math.sin(time * 1.5 + (index * 0.05))
          if (dot instanceof THREE.Mesh && dot.material instanceof THREE.MeshPhongMaterial) {
            const baseHue = 0.5 + (progress * 0.3)
            const hue = baseHue + 0.05 * Math.sin(time + index * 0.02)
            dot.material.emissive.setHSL(hue, 1, intensity * 0.4)
          }
        })
      }

      renderer.render(scene, camera)
    }

    animate()

    // Handle resize
    const handleResize = () => {
      if (!containerRef.current) return
      const w = containerRef.current.clientWidth
      const h = containerRef.current.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    window.addEventListener('resize', handleResize)

    // Pointer interaction: move the sphere target rotation based on pointer position
    const handlePointerMove = (e: PointerEvent) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width - 0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5
      // scale down influence
      targetRotationRef.current.y = x * Math.PI * 0.25
      targetRotationRef.current.x = -y * Math.PI * 0.25
    }

    if (renderer.domElement) {
        renderer.domElement.style.touchAction = 'none'
        renderer.domElement.addEventListener('pointermove', handlePointerMove)
    }


    return () => {
      window.removeEventListener('resize', handleResize)
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      }
      cancelAnimationFrame(animationFrameId)
      const currentContainer = containerRef.current; // Capture the current value
      if (currentContainer?.contains(renderer.domElement)) {
        currentContainer.removeChild(renderer.domElement)
      }
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      renderer.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      className="relative w-full flex items-center justify-center overflow-hidden"
      style={{
        height: '450px',
        minHeight: '450px',
        maxHeight: '450px',
        background: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        ref={containerRef}
        className="absolute inset-0"
        style={{
          display: 'block',
          background: 'transparent',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
        }}
      />
    </div>
  )
}

export default SphereCanvas
