import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { defaultGameState } from './data/questions'
import type { GameState } from './data/questions'
import RoomConnection from './components/RoomConnection'
import GameInterface from './components/GameInterface'
import RomanticTitle from './components/RomanticTitle'
import ParticleBackground from './components/ParticleBackground'
import { RoomSync, generateRoomCode, type RoomState } from './lib/roomSync'

// 生成唯一的玩家ID
const generatePlayerId = () => {
  const existingId = sessionStorage.getItem('playerId')
  if (existingId) return existingId

  const newId = 'player_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9)
  sessionStorage.setItem('playerId', newId)
  return newId
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return '网络开小差了，请稍后再试'
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => ({
    ...defaultGameState,
    playerId: generatePlayerId(),
  }))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const syncRef = useRef<RoomSync | null>(null)

  const applyRoomState = useCallback((state: RoomState, sync: RoomSync) => {
    if (state.status === 'ended') {
      setGameState(prev => ({ ...defaultGameState, playerId: prev.playerId }))
      setError('游戏已结束，可以重新创建房间')
      return
    }

    setGameState(prev => ({
      ...prev,
      roomId: state.code,
      role: sync.role,
      playerName: sync.role === 'player1' ? state.player1Name : state.player2Name,
      status: state.status,
      currentTurn: state.currentTurn,
      opponentName: sync.role === 'player1' ? state.player2Name : state.player1Name,
      romanticIntro: state.romanticIntro,
      currentQuestion: state.currentQuestion,
      skipTokens: sync.role === 'player1' ? state.skipTokens1 : state.skipTokens2,
      deepDiveMode: state.deepDiveMode,
      aiSuggestion: state.aiSuggestion,
    }))
  }, [])

  useEffect(() => {
    return () => {
      syncRef.current?.close()
      syncRef.current = null
    }
  }, [])

  // 创建房间
  const handleCreateRoom = async (playerName: string) => {
    setLoading(true)
    setError(null)
    syncRef.current?.close()
    syncRef.current = null

    try {
      const code = generateRoomCode()
      const sync = await RoomSync.create(
        code,
        gameState.playerId,
        playerName,
        applyRoomState,
      )
      syncRef.current = sync
    } catch (err) {
      console.error('Error creating room:', err)
      setError(`创建房间失败：${errorMessage(err)}`)
    } finally {
      setLoading(false)
    }
  }

  // 加入房间
  const handleJoinRoom = async (playerName: string, roomCode: string) => {
    setLoading(true)
    setError(null)
    syncRef.current?.close()
    syncRef.current = null

    try {
      const sync = await RoomSync.join(
        roomCode.trim().toUpperCase(),
        gameState.playerId,
        playerName,
        applyRoomState,
      )
      syncRef.current = sync
    } catch (err) {
      console.error('Error joining room:', err)
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  // 更新游戏状态，并同步给房间里的另一个人
  const handleUpdateState = useCallback((updates: Partial<GameState>) => {
    const sync = syncRef.current
    if (!sync) {
      setGameState(prev => ({ ...prev, ...updates }))
      return
    }

    const patch: Partial<RoomState> = {}
    if (updates.status === 'waiting' || updates.status === 'playing' || updates.status === 'ended') {
      patch.status = updates.status
    }
    if (updates.currentTurn) patch.currentTurn = updates.currentTurn
    if (updates.currentQuestion !== undefined) patch.currentQuestion = updates.currentQuestion
    if (updates.deepDiveMode !== undefined) patch.deepDiveMode = updates.deepDiveMode
    if (updates.aiSuggestion !== undefined) patch.aiSuggestion = updates.aiSuggestion
    if (updates.romanticIntro !== undefined) patch.romanticIntro = updates.romanticIntro
    if (updates.skipTokens !== undefined) {
      if (sync.role === 'player1') patch.skipTokens1 = updates.skipTokens
      else patch.skipTokens2 = updates.skipTokens
    }
    sync.update(patch)
  }, [])

  // 结束游戏
  const handleEndGame = () => {
    if (!confirm('确定要结束游戏吗？')) return
    const sync = syncRef.current
    if (sync) {
      sync.update({ status: 'ended' })
    } else {
      setGameState(prev => ({ ...defaultGameState, playerId: prev.playerId }))
    }
  }

  // 渲染
  return (
    <div className="min-h-screen bg-gradient-romantic">
      <ParticleBackground />

      {/* 错误提示 */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50"
          >
            <div className="bg-red-500 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2">
              <span>❌</span>
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="ml-2 hover:scale-110 transition-transform"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 主内容 */}
      <div className="relative z-10">
        {gameState.status === 'idle' ? (
          <>
            <RomanticTitle />
            <RoomConnection
              onCreateRoom={handleCreateRoom}
              onJoinRoom={handleJoinRoom}
              loading={loading}
            />
          </>
        ) : (
          <GameInterface
            gameState={gameState}
            onEndGame={handleEndGame}
            onUpdateState={handleUpdateState}
          />
        )}
      </div>

      {/* 底部装饰 */}
      <motion.div
        className="fixed bottom-4 left-0 right-0 text-center text-rose-400/60 text-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        💕 喜欢秋秋 - 异地恋情侣专属浪漫游戏 💕
      </motion.div>
    </div>
  )
}
