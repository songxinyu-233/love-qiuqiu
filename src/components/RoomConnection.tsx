// 房间连接组件
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, Heart, ArrowRight } from 'lucide-react'

interface RoomConnectionProps {
  onCreateRoom: (playerName: string) => void
  onJoinRoom: (playerName: string, roomCode: string) => void
  loading: boolean
}

export default function RoomConnection({ onCreateRoom, onJoinRoom, loading }: RoomConnectionProps) {
  const [mode, setMode] = useState<'select' | 'create' | 'join'>('select')
  const [playerName, setPlayerName] = useState('')
  const [roomCode, setRoomCode] = useState('')

  const handleCreate = () => {
    if (playerName.trim()) {
      onCreateRoom(playerName.trim())
    }
  }

  const handleJoin = () => {
    if (playerName.trim() && roomCode.trim().length === 6) {
      onJoinRoom(playerName.trim(), roomCode.trim().toUpperCase())
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <AnimatePresence mode="wait">
        {mode === 'select' && (
          <motion.div
            key="select"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex justify-center mb-8">
              <motion.div
                className="relative"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-rose-300 to-pink-400 flex items-center justify-center text-6xl shadow-xl">
                  👫
                </div>
                <div className="absolute -bottom-2 -right-2 bg-rose-500 text-white rounded-full p-2">
                  <Heart className="w-5 h-5 fill-current" />
                </div>
              </motion.div>
            </div>

            <motion.button
              onClick={() => setMode('create')}
              className="w-full btn-romantic text-xl py-4 flex items-center justify-center gap-3"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Users className="w-6 h-6" />
              创建房间
              <span className="text-sm opacity-80">(我是房主)</span>
            </motion.button>

            <motion.button
              onClick={() => setMode('join')}
              className="w-full btn-secondary text-xl py-4 flex items-center justify-center gap-3"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Heart className="w-6 h-6" />
              加入房间
              <span className="text-sm opacity-80">(我有邀请码)</span>
            </motion.button>
          </motion.div>
        )}

        {(mode === 'create' || mode === 'join') && (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="card-romantic p-8"
          >
            <motion.button
              onClick={() => {
                setMode('select')
                setPlayerName('')
                setRoomCode('')
              }}
              className="text-rose-400 hover:text-rose-600 mb-4 flex items-center gap-2"
              whileHover={{ x: -5 }}
            >
              ← 返回
            </motion.button>

            <h2 className="text-2xl font-bold text-rose-600 mb-6 text-center">
              {mode === 'create' ? '创建专属房间' : '加入浪漫房间'}
            </h2>

            <div className="mb-6">
              <label className="block text-rose-500 mb-2 font-medium">
                你的昵称 💕
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="叫我小可爱就好~"
                className="input-romantic text-center text-lg"
                maxLength={20}
              />
            </div>

            {mode === 'join' && (
              <div className="mb-6">
                <label className="block text-rose-500 mb-2 font-medium">
                  房间号码 🔐
                </label>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  placeholder="输入6位房间码"
                  className="input-romantic text-center text-2xl tracking-widest font-bold"
                  maxLength={6}
                />
              </div>
            )}

            <motion.button
              onClick={mode === 'create' ? handleCreate : handleJoin}
              disabled={loading || !playerName || (mode === 'join' && roomCode.length !== 6)}
              className="w-full btn-romantic text-xl py-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? (
                <>
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    💭
                  </motion.span>
                  正在连接...
                </>
              ) : (
                <>
                  {mode === 'create' ? '创建房间' : '加入房间'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>

            <p className="text-center text-rose-400/70 text-sm mt-4">
              {mode === 'create' 
                ? '创建房间后，将获得专属邀请码，分享给TA即可一起游戏~' 
                : '请向你的伴侣索要6位房间号码'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
