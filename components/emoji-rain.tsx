'use client'

import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const EMOJIS = ['\u{1FA99}', '\u{1F680}', '\u{1F4C8}', '\u{1F4B0}']

interface Particle {
  id: number
  emoji: string
  x: number
  delay: number
  duration: number
  rotateEnd: number
}

export function useEmojiRain() {
  const [isRaining, setIsRaining] = useState(false)
  const [particles, setParticles] = useState<Particle[]>([])

  const trigger = useCallback(() => {
    if (isRaining) return
    setIsRaining(true)

    const newParticles: Particle[] = Array.from({ length: 20 }, (_, i) => ({
      id: Date.now() + i,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      x: Math.random() * 100,
      delay: Math.random() * 1.5,
      duration: 2.5 + Math.random() * 2,
      rotateEnd: (Math.random() - 0.5) * 360,
    }))

    setParticles(newParticles)

    // Auto stop after 4 seconds
    setTimeout(() => {
      setIsRaining(false)
      setParticles([])
    }, 4000)
  }, [isRaining])

  return { trigger, isRaining, particles }
}

export default function EmojiRain({ particles }: { particles: Particle[] }) {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 5, perspective: '800px' }}
      aria-hidden="true"
    >
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{
              x: `${p.x}vw`,
              y: '-5vh',
              opacity: 0.6,
              rotateX: 0,
              rotateZ: 0,
              scale: 0.8,
            }}
            animate={{
              y: '110vh',
              opacity: [0.6, 0.8, 0.4, 0],
              rotateX: 180,
              rotateZ: p.rotateEnd,
              scale: [0.8, 1.1, 0.6],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              ease: 'easeIn',
            }}
            className="absolute text-2xl"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {p.emoji}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
