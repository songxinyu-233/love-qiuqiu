// 粒子背景组件
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

interface Particle {
  id: number
  x: number
  size: number
  speed: number
  opacity: number
  delay: number
  type: 'heart' | 'star' | 'circle'
}

export default function ParticleBackground() {
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    const newParticles: Particle[] = []
    const particleCount = 20

    for (let i = 0; i < particleCount; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 20 + 10,
        speed: Math.random() * 30 + 20,
        opacity: Math.random() * 0.5 + 0.2,
        delay: Math.random() * 10,
        type: ['heart', 'star', 'circle'][Math.floor(Math.random() * 3)] as Particle['type'],
      })
    }

    setParticles(newParticles)
  }, [])

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((particle) => (
        <FloatingParticle key={particle.id} {...particle} />
      ))}
    </div>
  )
}

function FloatingParticle({ x, size, speed, opacity, delay, type }: Particle) {
  return (
    <motion.div
      initial={{ y: '110vh', opacity: 0 }}
      animate={{ 
        y: '-10vh',
        opacity: [0, opacity, opacity, 0],
        x: [x, x + (Math.random() - 0.5) * 20, x],
      }}
      transition={{
        duration: speed,
        delay: delay,
        repeat: Infinity,
        ease: 'linear',
      }}
      style={{
        left: `${x}%`,
        position: 'absolute',
        fontSize: `${size}px`,
      }}
    >
      {type === 'heart' && <span className="animate-pulse">💕</span>}
      {type === 'star' && <span className="animate-pulse">✨</span>}
      {type === 'circle' && <span className="animate-pulse">🌸</span>}
    </motion.div>
  )
}

