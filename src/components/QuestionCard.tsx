// 问题卡片组件
import { motion } from 'framer-motion'
import { Sparkles, Heart } from 'lucide-react'

interface QuestionCardProps {
  question: string
  isDeepDive: boolean
  aiSuggestion?: string
}

export default function QuestionCard({ question, isDeepDive, aiSuggestion }: QuestionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`relative overflow-hidden ${
        isDeepDive 
          ? 'card-romantic-deep glow-pink' 
          : 'card-romantic glow-pink'
      } p-8 mb-6`}
    >
      {/* 背景装饰 */}
      <div className="absolute top-0 right-0 opacity-10">
        <Heart className="w-32 h-32 fill-current" />
      </div>
      
      {/* 问题类型标签 */}
      <motion.div
        className="flex items-center gap-2 text-rose-500 mb-4"
        animate={isDeepDive ? { scale: [1, 1.05, 1] } : {}}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <Sparkles className="w-5 h-5" />
        <span className="text-sm font-medium">
          {isDeepDive ? '💕 深入模式已开启' : '🎯 真心话时间'}
        </span>
      </motion.div>
      
      {/* 问题内容 */}
      <motion.p
        className={`text-2xl md:text-3xl font-medium text-center ${
          isDeepDive ? 'text-rose-800' : 'text-rose-700'
        } leading-relaxed`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {question}
      </motion.p>
      
      {/* AI 建议（深入模式时显示） */}
      {isDeepDive && aiSuggestion && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 p-4 bg-white/50 rounded-xl border border-rose-200"
        >
          <p className="text-rose-600 text-sm">
            <span className="font-medium">💭 小提示：</span>
            {aiSuggestion}
          </p>
        </motion.div>
      )}
      
      {/* 装饰性心形 */}
      <motion.div
        className="absolute bottom-4 left-4 text-rose-300"
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        ❤️
      </motion.div>
    </motion.div>
  )
}

