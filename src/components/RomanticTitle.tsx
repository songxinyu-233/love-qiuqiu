// 浪漫标题组件
import { motion } from 'framer-motion'

interface RomanticTitleProps {
  subtitle?: string
}

export default function RomanticTitle({ subtitle }: RomanticTitleProps) {
  return (
    <div className="text-center mb-8 relative z-10">
      <motion.h1
        className="text-6xl md:text-8xl font-bold text-gradient mb-4"
        style={{
          fontFamily: '"Ma Shan Zheng", cursive, serif',
          textShadow: '0 0 30px rgba(255, 105, 180, 0.5)',
        }}
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        喜欢秋秋
      </motion.h1>
      
      {subtitle && (
        <motion.p
          className="text-xl md:text-2xl text-rose-500/80 font-light"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          {subtitle}
        </motion.p>
      )}
      
      <motion.div
        className="absolute -top-4 left-1/2 transform -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <span className="text-2xl">💕</span>
      </motion.div>
    </div>
  )
}

