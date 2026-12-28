// 房间信息组件
import { motion } from 'framer-motion'
import { Copy, Users } from 'lucide-react'

interface RoomInfoProps {
  roomCode: string
  playerName: string
  opponentName: string
  playerRole: 'player1' | 'player2'
}

export default function RoomInfo({ roomCode, playerName, opponentName, playerRole }: RoomInfoProps) {
  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode)
    alert('房间号码已复制到剪贴板！')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-romantic p-4 mb-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* 房间号码 */}
        <div className="flex items-center gap-3">
          <span className="text-rose-500 font-medium">房间号码:</span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold tracking-widest text-rose-600">
              {roomCode}
            </span>
            <motion.button
              onClick={copyRoomCode}
              className="p-2 rounded-lg bg-rose-100 text-rose-500 hover:bg-rose-200 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Copy className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* 玩家信息 */}
        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400"></span>
            <span className="text-rose-600">
              你: <strong>{playerName}</strong>
              {playerRole === 'player1' && ' (房主)'}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-rose-400" />
            <span className="text-rose-600">
              伴侣: <strong>{opponentName || '等待加入...'}</strong>
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

