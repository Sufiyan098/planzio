'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const SphereCanvas = ({ scale = 1 }) => {
  const containerRef = useRef(null)
  const sceneRef = useRef(null)
  const rendererRef = useRef(null)
  const ballRef = useRef(null)
  const targetScaleRef = useRef(scale)
  const targetRotationRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    targetScaleRef.current = scale
  }, [scale])

  useEffect(() => {
    if (!containerRef.current) return

    const width = containerRef.current.clientWidth || 400
    const height = containerRef.current.clientHeight || 400

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    containerRef.current.appendChild(renderer.domElement)

    camera.position.z = 2.5

    const ballGroup = new THREE.Group()
    const dotRadius = 0.035
    const ballRadius = 1
    const dotsCount = 300

    for (let i = 0; i < dotsCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / dotsCount)
      const theta = Math.sqrt(dotsCount * Math.PI) * phi

      const x = Math.cos(theta) * Math.sin(phi) * ballRadius
      const y = Math.sin(theta) * Math.sin(phi) * ballRadius
      const z = Math.cos(phi) * ballRadius

      const geometry = new THREE.SphereGeometry(dotRadius, 12, 12)
      const material = new THREE.MeshPhongMaterial({
        color: 0x22d3ee,
        emissive: 0x06b6d4,
        shininess: 100,
      })

      const dot = new THREE.Mesh(geometry, material)
      dot.position.set(x, y, z)
      ballGroup.add(dot)
    }

    scene.add(ballGroup)
    ballRef.current = ballGroup
    sceneRef.current = scene
    rendererRef.current = renderer

    const light = new THREE.PointLight(0xffffff, 1.5, 100)
    light.position.set(5, 5, 7)
    scene.add(light)

    const light2 = new THREE.PointLight(0x22d3ee, 1, 100)
    light2.position.set(-5, -5, -7)
    scene.add(light2)

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambientLight)

    let animationFrameId
    let time = 0
    let currentRotationX = 0
    let currentRotationY = 0

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      time += 0.015

      if (ballRef.current) {
        // Auto-rotation
        const autoRotationX = time * 0.2
        const autoRotationY = time * 0.4
        const desiredRotationX = autoRotationX + targetRotationRef.current.x
        const desiredRotationY = autoRotationY + targetRotationRef.current.y
        
        currentRotationX += (desiredRotationX - currentRotationX) * 0.05
        currentRotationY += (desiredRotationY - currentRotationY) * 0.05
        
        ballRef.current.rotation.x = currentRotationX
        ballRef.current.rotation.y = currentRotationY

        // AGGRESSIVE PULSIVE MOTION
        // Using a modified sine wave for a "heartbeat" or "pulsive" feel
        const pulseFactor = Math.pow(Math.sin(time * 2), 4) * 0.15
        const pulseScale = (1 + pulseFactor) * targetScaleRef.current
        ballRef.current.scale.set(pulseScale, pulseScale, pulseScale)

        // Floating Y motion
        ballRef.current.position.y = Math.sin(time * 0.8) * 0.14
        ballRef.current.position.z = Math.cos(time * 1.1) * 0.08

        // Slight roll to emphasize pulsive rotation
        ballRef.current.rotation.z = Math.sin(time * 0.25) * 0.3

        // Dynamic Glow
        ballRef.current.children.forEach((dot, index) => {
          if (dot.material) {
            const intensity = 0.5 + 0.5 * Math.sin(time * 3 + (index * 0.1))
            dot.material.emissiveIntensity = intensity
          }
        })
      }

      renderer.render(scene, camera)
    }

    animate()

    const handleResize = () => {
      if (!containerRef.current) return
      const w = containerRef.current.clientWidth
      const h = containerRef.current.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    window.addEventListener('resize', handleResize)

    const handlePointerMove = (e) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width - 0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5
      targetRotationRef.current.y = x * Math.PI * 0.5
      targetRotationRef.current.x = -y * Math.PI * 0.5
    }

    window.addEventListener('pointermove', handlePointerMove)

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointermove', handlePointerMove)
      cancelAnimationFrame(animationFrameId)
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement)
      }
      scene.children.forEach(child => {
        if (child.geometry) child.geometry.dispose()
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach(m => m.dispose())
          else child.material.dispose()
        }
      })
      renderer.dispose()
    }
  }, [])

  return (
    <div ref={containerRef} className="w-full h-full min-h-[400px] flex items-center justify-center bg-transparent" />
  )
}

export default SphereCanvas
