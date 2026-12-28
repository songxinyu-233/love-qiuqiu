// Moonshot AI (Kimi) API 路由
// 部署到 Vercel 时会自动创建 /api/chat 路由

import type { VercelRequest, VercelResponse } from '@vercel/node'
import cors from 'cors'

async function handler(request: VercelRequest, response: VercelResponse) {
  // 设置 CORS
  await new Promise<void>((resolve) => {
    cors({
      origin: true,
      methods: ['POST', 'OPTIONS'],
    })(request as any, response as any, resolve)
  })

  if (request.method === 'OPTIONS') {
    return response.status(200).end()
  }

  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { messages, systemPrompt } = request.body

    if (!messages || !Array.isArray(messages)) {
      return response.status(400).json({ error: 'Invalid messages format' })
    }

    const apiKey = process.env.MOONSHOT_API_KEY

    if (!apiKey) {
      return response.status(500).json({ error: 'Moonshot API key not configured' })
    }

    // 构建完整的消息数组
    const fullMessages = [
      {
        role: 'system',
        content: systemPrompt || '你是一个温柔浪漫的情感助手，正在辅助一对异地恋情侣进行真心话游戏。请用简短、温暖、富有诗意的中文回复，字数控制在50字以内。'
      },
      ...messages
    ]

    const aiResponse = await fetch('https://api.moonshot.cn/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'moonshot-v1-8k',
        messages: fullMessages,
        temperature: 0.7,
        max_tokens: 200,
      }),
    })

    if (!aiResponse.ok) {
      const errorData = await aiResponse.json()
      console.error('Moonshot API error:', errorData)
      return response.status(aiResponse.status).json({ 
        error: 'AI API request failed',
        details: errorData 
      })
    }

    const data = await aiResponse.json()
    const content = data.choices?.[0]?.message?.content || '抱歉，我现在有点恍惚...'

    return response.status(200).json({ content })
  } catch (error) {
    console.error('Server error:', error)
    return response.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}

export default handler
