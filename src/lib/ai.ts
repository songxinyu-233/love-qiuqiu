export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

/**
 * Calls the same-origin serverless function (Vercel) or the endpoint configured
 * in VITE_AI_ENDPOINT. Never put an API key in frontend code.
 * Returns an empty string when no AI backend is available, so callers can use
 * a local, offline fallback suggestion.
 */
export async function askAI(messages: ChatMessage[], systemPrompt?: string): Promise<string> {
  const configuredEndpoint = import.meta.env.VITE_AI_ENDPOINT as string | undefined
  // A GitHub Pages project has no serverless /api route. Skip the request so
  // the browser console stays clean and use the local fallback hints instead.
  if (!configuredEndpoint && typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io')) {
    return ''
  }
  const endpoint = configuredEndpoint || '/api/chat'
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, systemPrompt }),
      signal: controller.signal,
    })
    if (!response.ok) return ''
    const contentType = response.headers.get('content-type') || ''
    if (!contentType.includes('application/json')) return ''
    const data = (await response.json()) as { content?: unknown }
    return typeof data.content === 'string' ? data.content.trim() : ''
  } catch {
    return ''
  } finally {
    clearTimeout(timeout)
  }
}

/** Gentle follow-up questions used when no AI backend is configured. */
export function localFollowUp(question: string): string {
  const prompts = [
    '如果把此刻的感受写成一句话，你最想告诉对方什么？',
    '这个回答里，有没有哪一部分是你之前没对 TA 说过的？',
    '听完这句话，你最想追问 TA 的一个问题是什么？',
    '想象你们此刻坐在一起，你会怎么回应 TA？',
  ]
  let hash = 0
  for (const character of question) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return prompts[hash % prompts.length]
}
