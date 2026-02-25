'use client'

import { useRef, useMemo, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useVisibility } from '@/hooks/use-visibility'

// Generate evenly distributed points on a sphere using Fibonacci spiral
function fibonacciSphere(samples: number, radius: number): THREE.Vector3[] {
  const points: THREE.Vector3[] = []
  const phi = Math.PI * (3.0 - Math.sqrt(5.0))
  for (let i = 0; i < samples; i++) {
    const y = 1 - (i / (samples - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const theta = phi * i
    points.push(new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius))
  }
  return points
}

function GlobeNodes({ count = 80, radius = 2 }: { count?: number; radius?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const isVisible = useVisibility()

  const positions = useMemo(() => fibonacciSphere(count, radius), [count, radius])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame(() => {
    if (!meshRef.current || !isVisible) return
    positions.forEach((pos, i) => {
      dummy.position.copy(pos)
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.025, 8, 8]} />
      <meshBasicMaterial color="#00f0ff" transparent opacity={0.8} />
    </instancedMesh>
  )
}

function GlobeConnections({ count = 80, radius = 2, maxConnections = 120 }: { count?: number; radius?: number; maxConnections?: number }) {
  const linesRef = useRef<THREE.LineSegments>(null)
  const isVisible = useVisibility()

  const geometry = useMemo(() => {
    const positions = fibonacciSphere(count, radius)
    const linePositions: number[] = []
    let connectionCount = 0

    for (let i = 0; i < positions.length && connectionCount < maxConnections; i++) {
      for (let j = i + 1; j < positions.length && connectionCount < maxConnections; j++) {
        const dist = positions[i].distanceTo(positions[j])
        if (dist < radius * 0.7) {
          linePositions.push(
            positions[i].x, positions[i].y, positions[i].z,
            positions[j].x, positions[j].y, positions[j].z
          )
          connectionCount++
        }
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
    return geo
  }, [count, radius, maxConnections])

  useFrame(({ clock }) => {
    if (!linesRef.current || !isVisible) return
    const mat = linesRef.current.material as THREE.LineBasicMaterial
    mat.opacity = 0.12 + Math.sin(clock.getElapsedTime() * 0.5) * 0.04
  })

  return (
    <lineSegments ref={linesRef} geometry={geometry}>
      <lineBasicMaterial color="#00f0ff" transparent opacity={0.15} />
    </lineSegments>
  )
}

function OrbitParticles({ count = 60, radius = 2.4 }: { count?: number; radius?: number }) {
  const pointsRef = useRef<THREE.Points>(null)
  const isVisible = useVisibility()

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2
      const r = radius + (Math.random() - 0.5) * 0.3
      const y = (Math.random() - 0.5) * 1.5
      arr[i * 3] = Math.cos(angle) * r
      arr[i * 3 + 1] = y
      arr[i * 3 + 2] = Math.sin(angle) * r
    }
    return arr
  }, [count, radius])

  useFrame(({ clock }) => {
    if (!pointsRef.current || !isVisible) return
    pointsRef.current.rotation.y = clock.getElapsedTime() * 0.08
    pointsRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.03) * 0.1
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#8b5cf6" size={0.03} transparent opacity={0.6} sizeAttenuation />
    </points>
  )
}

function GlobeMesh() {
  const groupRef = useRef<THREE.Group>(null)
  const isVisible = useVisibility()

  useFrame(({ clock }) => {
    if (!groupRef.current || !isVisible) return
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.05
    groupRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.02) * 0.15
  })

  return (
    <group ref={groupRef}>
      {/* Wireframe sphere */}
      <mesh>
        <sphereGeometry args={[1.95, 32, 32]} />
        <meshBasicMaterial color="#00f0ff" wireframe transparent opacity={0.04} />
      </mesh>

      {/* Inner glow sphere */}
      <mesh>
        <sphereGeometry args={[1.8, 24, 24]} />
        <meshBasicMaterial color="#0a1628" transparent opacity={0.3} />
      </mesh>

      <GlobeNodes />
      <GlobeConnections />
      <OrbitParticles />
    </group>
  )
}

function ParallaxCamera() {
  const { camera } = useThree()
  const mouseRef = useRef({ x: 0, y: 0 })
  const targetRef = useRef({ x: 0, y: 0 })

  const handleMouseMove = useCallback((e: MouseEvent) => {
    mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2
    mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2
  }, [])

  useFrame(() => {
    // Smooth easing
    targetRef.current.x += (mouseRef.current.x * 0.3 - targetRef.current.x) * 0.05
    targetRef.current.y += (mouseRef.current.y * 0.2 - targetRef.current.y) * 0.05
    camera.position.x = targetRef.current.x
    camera.position.y = targetRef.current.y
    camera.lookAt(0, 0, 0)
  })

  // Register mouse listener
  useMemo(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('mousemove', handleMouseMove)
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('mousemove', handleMouseMove)
      }
    }
  }, [handleMouseMove])

  return null
}

export default function BlockchainGlobe() {
  return (
    <div className="absolute inset-0 z-0" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.1} />
        <GlobeMesh />
        <ParallaxCamera />
      </Canvas>
    </div>
  )
}
