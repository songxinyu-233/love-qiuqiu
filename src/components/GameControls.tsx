// 游戏控制面板组件
import { motion } from 'framer-motion'
import { 
  Shuffle, 
  List, 
  SkipForward, 
  Heart, 
  MessageCircleHeart,
} from 'lucide-react'

interface GameControlsProps {
  isMyTurn: boolean
  skipTokens: number
  deepDiveMode: boolean
  onDrawQuestion: () => void
  onPickFromList: () => void
  onSkip: () => void
  onToggleDeepDive: () => void
  onEndGame: () => void
  deepDiveEnabled: boolean
}

export default function GameControls({
  isMyTurn,
  skipTokens,
  deepDiveMode,
  onDrawQuestion,
  onPickFromList,
  onSkip,
  onToggleDeepDive,
  onEndGame,
  deepDiveEnabled,
}: GameControlsProps) {
  if (!isMyTurn) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center"
      >
        <div className="card-romantic p-6 inline-block">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="flex items-center gap-3 text-rose-500"
          >
            <Heart className="w-6 h-6 fill-current" />
            <span className="text-xl font-medium">
              等待对方回答...
            </span>
            <Heart className="w-6 h-6 fill-current" />
          </motion.div>
          <p className="text-rose-400/70 mt-2 text-sm">
            亲爱的别急，马上就轮到你了 💕
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* 轮到你了提示 */}
      <motion.div
        className="text-center mb-6"
        animate={{ scale: [1, 1.02, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <span className="inline-block bg-rose-500 text-white px-6 py-2 rounded-full text-lg font-medium shadow-lg">
          轮到你了，亲爱的 💕
        </span>
      </motion.div>

      {/* 问题选择按钮 */}
      <div className="grid grid-cols-2 gap-4">
        <motion.button
          onClick={onDrawQuestion}
          className="btn-romantic flex flex-col items-center gap-2 py-6"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Shuffle className="w-6 h-6" />
          <span>抽取问题</span>
        </motion.button>

        <motion.button
          onClick={onPickFromList}
          className="btn-secondary flex flex-col items-center gap-2 py-6"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <List className="w-6 h-6" />
          <span>列表中选择</span>
        </motion.button>
      </div>

      {/* 跳过卡按钮 */}
      <motion.button
        onClick={onSkip}
        disabled={skipTokens <= 0}
        className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
          skipTokens > 0
            ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
        }`}
        whileHover={skipTokens > 0 ? { scale: 1.01 } : {}}
        whileTap={skipTokens > 0 ? { scale: 0.99 } : {}}
      >
        <SkipForward className="w-5 h-5" />
        <span>
          我不想回答
          <span className="ml-2 text-sm">
            (剩余 {skipTokens} 次)
          </span>
        </span>
      </motion.button>

      {/* 深入聊聊按钮 */}
      <motion.button
        onClick={onToggleDeepDive}
        disabled={!deepDiveEnabled}
        className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
          deepDiveMode
            ? 'bg-gradient-to-r from-rose-400 to-pink-500 text-white shadow-lg'
            : 'bg-purple-50 text-purple-600 hover:bg-purple-100'
        }`}
        whileHover={deepDiveEnabled ? { scale: 1.01 } : {}}
        whileTap={deepDiveEnabled ? { scale: 0.99 } : {}}
      >
        <MessageCircleHeart className="w-5 h-5" />
        <span>
          {deepDiveMode ? '关闭深入模式' : '咱们深入聊聊这个'}
        </span>
      </motion.button>

      {/* 结束游戏按钮 */}
      <motion.button
        onClick={onEndGame}
        className="w-full py-3 rounded-xl flex items-center justify-center gap-2 bg-gray-100 text-gray-500 hover:bg-gray-200 transition-all"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <span>结束游戏</span>
      </motion.button>
    </motion.div>
  )
}

