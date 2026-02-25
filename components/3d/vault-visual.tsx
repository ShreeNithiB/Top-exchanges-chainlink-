'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshDistortMaterial, Float, PerspectiveCamera, MeshWobbleMaterial } from '@react-three/drei'
import * as THREE from 'three'

export default function VaultVisual({ color }: { color: string }) {
    const meshRef = useRef<THREE.Mesh>(null)

    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.5
            meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.2
        }
    })

    return (
        <>
            <PerspectiveCamera makeDefault position={[0, 0, 5]} />
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} color={color} />
            <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />

            <Float speed={2} rotationIntensity={1} floatIntensity={2}>
                <mesh ref={meshRef}>
                    <octahedronGeometry args={[2, 0]} />
                    <MeshDistortMaterial
                        color={color}
                        speed={3}
                        distort={0.4}
                        radius={1}
                        emissive={color}
                        emissiveIntensity={0.5}
                        roughness={0.1}
                        metalness={0.8}
                        transparent
                        opacity={0.8}
                    />
                </mesh>
            </Float>

            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -3, 0]}>
                <ringGeometry args={[1.5, 2.5, 64]} />
                <meshBasicMaterial color={color} transparent opacity={0.2} side={THREE.DoubleSide} />
            </mesh>
        </>
    )
}
