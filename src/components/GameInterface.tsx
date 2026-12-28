// 游戏界面主组件
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import RomanticTitle from './RomanticTitle'
import ParticleBackground from './ParticleBackground'
import RoomInfo from './RoomInfo'
import QuestionCard from './QuestionCard'
import GameControls from './GameControls'
import QuestionPicker from './QuestionPicker'
import { romanticQuestions } from '../data/questions'
import type { GameState } from '../data/questions'
import { askAI, localFollowUp } from '../lib/ai'
import { Play, Sparkles } from 'lucide-react'

interface GameInterfaceProps {
  gameState: GameState
  onEndGame: () => void
  onUpdateState: (updates: Partial<GameState>) => void
}

export default function GameInterface({ 
  gameState, 
  onEndGame, 
  onUpdateState 
}: GameInterfaceProps) {
  const [showQuestionPicker, setShowQuestionPicker] = useState(false)

  const isMyTurn = gameState.currentTurn === gameState.role

  // 抽取随机问题
  const drawRandomQuestion = () => {
    const questions = romanticQuestions.抽取问题
    const randomQuestion = questions[Math.floor(Math.random() * questions.length)]
    handleQuestionSelected(randomQuestion)
  }

  // 选择问题后处理
  const handleQuestionSelected = (question: string) => {
    const nextTurn = gameState.currentTurn === 'player1' ? 'player2' : 'player1'
    onUpdateState({
      currentQuestion: question,
      currentTurn: nextTurn,
      deepDiveMode: false,
      aiSuggestion: ''
    })
  }

  // 跳过问题
  const handleSkip = () => {
    if (gameState.skipTokens > 0) {
      onUpdateState({ skipTokens: gameState.skipTokens - 1 })
      // 提示选择新问题
      alert(`使用了跳过卡！还剩 ${gameState.skipTokens - 1} 次机会。请选择一个新问题吧~`)
    }
  }

  // 切换深入模式
  const handleToggleDeepDive = async () => {
    if (!gameState.currentQuestion) return
    
    const newMode = !gameState.deepDiveMode
    onUpdateState({ deepDiveMode: newMode })
    
    // 如果开启深入模式，获取AI建议（没有配置 AI 后端时用本地小提示）
    if (newMode) {
      const suggestion = await askAI([
        {
          role: 'user',
          content: `针对这个问题"${gameState.currentQuestion}"，请生成一个温柔、鼓励性的后续引导问题，帮助情侣更深入地分享内心感受。要求用温暖诗意的方式表达，30字以内。`
        }
      ])
      if (suggestion) {
        onUpdateState({ aiSuggestion: suggestion })
      } else {
        onUpdateState({ aiSuggestion: localFollowUp(gameState.currentQuestion) })
      }
    }
  }

  // 初始化游戏
  const startGame = async () => {
    onUpdateState({ status: 'playing', currentTurn: gameState.role || 'player1', romanticIntro: '' })
    
    // 获取浪漫开场白
    const intro = await askAI([
      {
        role: 'user',
        content: '为一对异地恋情侣生成一个非常简短（20字以内）的浪漫游戏开场白，要温暖、甜蜜、有诗意。'
      }
    ])
    onUpdateState({ romanticIntro: intro || '距离虽远，心却紧贴。开始我们的心动时刻吧！💕' })
  }

  return (
    <div className="min-h-screen relative">
      <ParticleBackground />
      
      {/* 浪漫开场白 */}
      <AnimatePresence>
        {gameState.romanticIntro && gameState.status === 'playing' && (
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="text-center pt-8 pb-4 relative z-10"
          >
            <div className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg">
              <Sparkles className="w-5 h-5 text-rose-500" />
              <p className="text-lg text-rose-600 font-medium">
                {gameState.romanticIntro}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <RomanticTitle subtitle={gameState.opponentName ? `与 ${gameState.opponentName} 的浪漫时光` : undefined} />

      {/* 游戏状态 */}
      {gameState.status === 'waiting' ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="card-romantic p-8 max-w-md mx-auto">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-6xl mb-4"
            >
              💕
            </motion.div>
            <h2 className="text-2xl font-bold text-rose-600 mb-2">
              等待伴侣加入...
            </h2>
            <p className="text-rose-400 mb-6">
              房间号码: <span className="text-2xl font-bold tracking-widest">{gameState.roomId}</span>
            </p>
            {gameState.role === 'player1' ? (
              <motion.button
                onClick={startGame}
                disabled={!gameState.opponentName}
                className="btn-romantic text-xl py-4 px-8 flex items-center justify-center gap-2 mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={gameState.opponentName ? { scale: 1.05 } : {}}
                whileTap={gameState.opponentName ? { scale: 0.95 } : {}}
              >
                <Play className="w-6 h-6" />
                开始游戏
              </motion.button>
            ) : (
              <p className="text-rose-400">等待房主开始游戏…</p>
            )}
          </div>
        </motion.div>
      ) : (
        <>
          {/* 房间信息 */}
          <RoomInfo
            roomCode={gameState.roomId}
            playerName={gameState.playerName}
            opponentName={gameState.opponentName}
            playerRole={gameState.role || 'player1'}
          />

          {/* 游戏内容 */}
          <div className="max-w-2xl mx-auto px-4 relative z-10">
            {/* 问题卡片 */}
            <AnimatePresence mode="wait">
              {gameState.currentQuestion && (
                <QuestionCard
                  key={gameState.currentQuestion}
                  question={gameState.currentQuestion}
                  isDeepDive={gameState.deepDiveMode}
                  aiSuggestion={gameState.aiSuggestion}
                />
              )}
            </AnimatePresence>

            {/* 游戏控制 */}
            <GameControls
              isMyTurn={isMyTurn}
              skipTokens={gameState.skipTokens}
              deepDiveMode={gameState.deepDiveMode}
              onDrawQuestion={drawRandomQuestion}
              onPickFromList={() => setShowQuestionPicker(true)}
              onSkip={handleSkip}
              onToggleDeepDive={handleToggleDeepDive}
              onEndGame={onEndGame}
              deepDiveEnabled={!!gameState.currentQuestion}
            />
          </div>
        </>
      )}

      {/* 问题选择器 */}
      <QuestionPicker
        isOpen={showQuestionPicker}
        onClose={() => setShowQuestionPicker(false)}
        onSelectQuestion={handleQuestionSelected}
      />
    </div>
  )
}
