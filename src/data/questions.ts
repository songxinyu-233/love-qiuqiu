// 浪漫问题库
export const romanticQuestions = {
  抽取问题: [
    "我们第一次见面时，你对我印象最深的是什么？",
    "你最喜欢我哪个小习惯？",
    "有没有哪一刻让你觉得特别想见我？",
    "如果可以，你最想和我去哪里旅行？",
    "我做过最让你感动的事是什么？",
    "你喜欢我叫你什么特别的昵称？",
    "我们之间最美好的回忆是什么？",
    "你有没有偷偷给我起过什么外号？",
    "你最喜欢我的哪个部位？",
    "异地期间，你最想念我什么？",
    "如果我在你身边，你最想和我一起做什么？",
    "你觉得我们之间最默契的是什么？",
    "有没有哪句话我说过让你很感动？",
    "你幻想过我们的未来是什么样子吗？",
    "我做的哪道菜（或什么事）最让你喜欢？",
    "你觉得我变老后会是什么样子？",
    "异地期间，我们每天的通话中你最期待什么？",
    "你更喜欢我粘着你，还是给你一些独立空间？",
    "有没有哪个瞬间让你觉得非我不可？",
    "如果只能选三个词形容我，你会选什么？",
    "你觉得我最大的优点和缺点分别是什么？",
    "你希望我们以后养什么宠物？",
    "我穿什么衣服最让你心动？",
    "你想和我一起尝试什么有趣的事？",
    "你觉得我认真学习或工作的样子帅不帅？",
    "异地期间，你觉得最考验我们感情的是什么？",
    "你希望我们以后住在什么样的房子里？",
    "有没有哪首歌让你想起我？",
    "你最想和我一起看什么类型的电影？",
    "你觉得我们吵架后和好的方式怎么样？",
  ],
  列表中选择: [
    {
      category: "甜蜜回忆",
      questions: [
        "我们第一次约会时你紧张吗？",
        "你最喜欢我们一起做的哪件事？",
        "有没有哪次见面让你特别难忘？",
        "我送你的礼物中，你最喜欢哪个？",
        "我们一起旅行时你最开心的是什么？",
      ]
    },
    {
      category: "内心深处",
      questions: [
        "你第一次爱上我是什么时候？",
        "你为什么会爱上我？",
        "我有什么缺点让你有点受不了但又能接受？",
        "你最怕失去我什么？",
        "如果可以改变我一件事，你会改变什么？",
      ]
    },
    {
      category: "未来憧憬",
      questions: [
        "你想什么时候和我结婚？",
        "你想生几个宝宝？",
        "你幻想过我们老了的样子吗？",
        "退休后你想和我住在哪里？",
        "你觉得我们老了还会像现在这样甜蜜吗？",
      ]
    },
    {
      category: "亲密话题",
      questions: [
        "你最喜欢我亲你的哪里？",
        "你最难忘的一次拥抱是什么时候？",
        "你希望我们在私密时尝试什么新东西？",
        "你更喜欢我在上面还是你在上面？",
        "你有没有看过我什么让你脸红的样子？",
      ]
    }
  ]
}

export interface GameState {
  roomId: string
  playerId: string
  playerName: string
  role: 'player1' | 'player2' | null
  status: 'idle' | 'waiting' | 'playing' | 'ended'
  currentTurn: 'player1' | 'player2' | null
  opponentName: string
  romanticIntro: string
  currentQuestion: string
  skipTokens: number
  deepDiveMode: boolean
  aiSuggestion: string
}

export const defaultGameState: GameState = {
  roomId: '',
  playerId: '',
  playerName: '',
  role: null,
  status: 'idle',
  currentTurn: null,
  opponentName: '',
  romanticIntro: '',
  currentQuestion: '',
  skipTokens: 3,
  deepDiveMode: false,
  aiSuggestion: '',
}

