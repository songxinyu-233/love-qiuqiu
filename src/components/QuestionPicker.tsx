// 问题选择器组件
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { romanticQuestions } from '../data/questions'

interface QuestionPickerProps {
  isOpen: boolean
  onClose: () => void
  onSelectQuestion: (question: string) => void
}

export default function QuestionPicker({ isOpen, onClose, onSelectQuestion }: QuestionPickerProps) {
  if (!isOpen) return null

  const handleSelect = (question: string) => {
    onSelectQuestion(question)
    onClose()
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* 头部 */}
          <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-rose-400 to-pink-500 text-white">
            <h2 className="text-xl font-bold">选择一个话题 💕</h2>
            <motion.button
              onClick={onClose}
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          {/* 内容区域 */}
          <div className="p-4 overflow-y-auto max-h-[60vh] space-y-6">
            {/* 分类问题 */}
            {romanticQuestions.列表中选择.map((category, categoryIndex) => (
              <div key={categoryIndex}>
                <h3 className="text-lg font-medium text-rose-600 mb-3 flex items-center gap-2">
                  <span className="text-2xl">
                    {category.category === '甜蜜回忆' ? '💕' : 
                     category.category === '内心深处' ? '💭' : 
                     category.category === '未来憧憬' ? '🌟' : '亲密话题'}
                  </span>
                  {category.category}
                </h3>
                <div className="grid gap-2">
                  {category.questions.map((question, qIndex) => (
                    <motion.button
                      key={qIndex}
                      onClick={() => handleSelect(question)}
                      className="p-3 text-left rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors"
                      whileHover={{ scale: 1.02, x: 5 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {question}
                    </motion.button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

