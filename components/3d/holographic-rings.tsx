'use client'

import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useVisibility } from '@/hooks/use-visibility'

interface RingProps {
  radius: number
  color: string
  speed: number
  tiltX: number
  tiltZ: number
}

function HoloRing({ radius, color, speed, tiltX, tiltZ }: RingProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const isVisible = useVisibility()

  useFrame(({ clock }) => {
    if (!meshRef.current || !isVisible) return
    meshRef.current.rotation.x = tiltX + Math.sin(clock.getElapsedTime() * speed * 0.3) * 0.1
    meshRef.current.rotation.z = tiltZ + Math.cos(clock.getElapsedTime() * speed * 0.2) * 0.05
    meshRef.current.rotation.y = clock.getElapsedTime() * speed
  })

  return (
    <mesh ref={meshRef}>
      <torusGeometry args={[radius, 0.015, 16, 100]} />
      <meshBasicMaterial color={color} transparent opacity={0.6} />
    </mesh>
  )
}

function GlowRing({ radius, color, speed }: { radius: number; color: string; speed: number }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const isVisible = useVisibility()

  useFrame(({ clock }) => {
    if (!meshRef.current || !isVisible) return
    meshRef.current.rotation.y = -clock.getElapsedTime() * speed * 0.7
    meshRef.current.rotation.x = Math.PI * 0.5 + Math.sin(clock.getElapsedTime() * 0.2) * 0.1
  })

  return (
    <mesh ref={meshRef}>
      <torusGeometry args={[radius, 0.005, 8, 64]} />
      <meshBasicMaterial color={color} transparent opacity={0.3} />
    </mesh>
  )
}

export default function HolographicRings() {
  return (
    <div className="w-full h-[400px]" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 4], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.2} />

        {/* Reserve Ratio Ring */}
        <HoloRing radius={1.2} color="#00f0ff" speed={0.15} tiltX={0.3} tiltZ={0.1} />
        <GlowRing radius={1.35} color="#00f0ff" speed={0.1} />

        {/* Collateralization Ring */}
        <HoloRing radius={1.6} color="#8b5cf6" speed={0.12} tiltX={-0.2} tiltZ={0.15} />
        <GlowRing radius={1.75} color="#8b5cf6" speed={0.08} />

        {/* Liquidity Coverage Ring */}
        <HoloRing radius={2.0} color="#00ff88" speed={0.1} tiltX={0.15} tiltZ={-0.1} />
        <GlowRing radius={2.15} color="#00ff88" speed={0.06} />
      </Canvas>
    </div>
  )
}
