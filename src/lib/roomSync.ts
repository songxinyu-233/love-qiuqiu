import mqtt, { type MqttClient } from 'mqtt'

export type RoomRole = 'player1' | 'player2'
export type RoomStatus = 'waiting' | 'playing' | 'ended'

export interface RoomState {
  code: string
  rev: number
  createdAt: number
  updatedAt: number
  player1Id: string
  player1Name: string
  player2Id: string
  player2Name: string
  status: RoomStatus
  currentTurn: RoomRole
  currentQuestion: string
  deepDiveMode: boolean
  aiSuggestion: string
  romanticIntro: string
  skipTokens1: number
  skipTokens2: number
}

export type RoomStateListener = (state: RoomState, sync: RoomSync) => void

type WireMessage =
  | { type: 'state'; state: RoomState }
  | { type: 'join'; code: string; selfId: string; name: string }
  | { type: 'leave'; code: string; role: RoomRole; selfId: string }
  | { type: 'reject'; code: string; to: string; reason: string }

interface WillOptions {
  topic: string
  payload: string
}

// 公共 MQTT Broker，无需注册。房间数据通过 wss 传输，页面本身仍部署在 HTTPS 上。
const BROKER_URL =
  (import.meta.env.VITE_MQTT_URL as string | undefined) ||
  'wss://broker.emqx.io:8084/mqtt'
const TOPIC_PREFIX = 'loveqiuqiu/v1/'
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateRoomCode(): string {
  const bytes = new Uint8Array(6)
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256)
  }
  return Array.from(bytes, byte => ROOM_CODE_ALPHABET[byte % ROOM_CODE_ALPHABET.length]).join('')
}

function topicFor(code: string): string {
  return TOPIC_PREFIX + code
}

function makeClientId(): string {
  return `lq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

function connectClient(will?: WillOptions): Promise<MqttClient> {
  return new Promise((resolve, reject) => {
    let settled = false
    let client: MqttClient
    try {
      client = mqtt.connect(BROKER_URL, {
        clientId: makeClientId(),
        clean: true,
        keepalive: 30,
        reconnectPeriod: 2000,
        connectTimeout: 12000,
        resubscribe: true,
        ...(will
          ? {
              will: {
                topic: will.topic,
                payload: will.payload,
                qos: 1,
                retain: false,
              },
            }
          : {}),
      })
    } catch (error) {
      reject(error instanceof Error ? error : new Error(String(error)))
      return
    }

    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      client.end(true)
      reject(new Error('连接同步服务超时，请检查网络后重试'))
    }, 16000)

    client.once('connect', () => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(client)
    })

    client.on('error', (error: Error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      client.end(true)
      reject(error)
    })
  })
}

function parseWireMessage(payload: { toString(): string }): WireMessage | null {
  try {
    const message = JSON.parse(payload.toString()) as WireMessage
    if (
      message &&
      (message.type === 'state' ||
        message.type === 'join' ||
        message.type === 'leave' ||
        message.type === 'reject')
    ) {
      return message
    }
  } catch {
    // Ignore malformed messages.
  }
  return null
}

export class RoomSync {
  readonly code: string
  readonly role: RoomRole
  readonly topic: string

  private client: MqttClient
  private state: RoomState
  private listener: RoomStateListener
  private selfId: string
  private name: string
  private closed = false

  private constructor(
    client: MqttClient,
    state: RoomState,
    role: RoomRole,
    selfId: string,
    name: string,
    listener: RoomStateListener,
  ) {
    this.client = client
    this.state = state
    this.role = role
    this.code = state.code
    this.topic = topicFor(state.code)
    this.selfId = selfId
    this.name = name
    this.listener = listener
    this.client.on('message', this.handleMessage)
    this.client.on('connect', this.handleConnect)
  }

  static async create(
    code: string,
    selfId: string,
    name: string,
    listener: RoomStateListener,
  ): Promise<RoomSync> {
    const client = await connectClient()
    const now = Date.now()
    const initial: RoomState = {
      code,
      rev: 1,
      createdAt: now,
      updatedAt: now,
      player1Id: selfId,
      player1Name: name,
      player2Id: '',
      player2Name: '',
      status: 'waiting',
      currentTurn: 'player1',
      currentQuestion: '',
      deepDiveMode: false,
      aiSuggestion: '',
      romanticIntro: '',
      skipTokens1: 3,
      skipTokens2: 3,
    }
    const sync = new RoomSync(client, initial, 'player1', selfId, name, listener)
    try {
      await sync.subscribe()
      await sync.publishState(initial)
    } catch (error) {
      sync.close()
      throw error
    }
    listener(initial, sync)
    return sync
  }

  static async join(
    code: string,
    selfId: string,
    name: string,
    listener: RoomStateListener,
  ): Promise<RoomSync> {
    const topic = topicFor(code)
    const willPayload: WireMessage = { type: 'leave', code, role: 'player2', selfId }
    const client = await connectClient({ topic, payload: JSON.stringify(willPayload) })

    try {
      const existing = await new Promise<RoomState>((resolve, reject) => {
        let lastReject = ''
        let finished = false
        let resendTimer: ReturnType<typeof setInterval> | undefined

        const finish = (error?: Error) => {
          if (finished) return
          finished = true
          cleanup()
          if (error) reject(error)
        }

        const cleanup = () => {
          clearTimeout(timeout)
          if (resendTimer) clearInterval(resendTimer)
          client.off('message', onMessage)
          client.off('connect', onReconnect)
        }

        const subscribe = () => {
          client.subscribe(topic, { qos: 1 }, error => {
            if (error) finish(error)
          })
        }

        const sendJoinRequest = () => {
          const joinMessage: WireMessage = { type: 'join', code, selfId, name }
          client.publish(topic, JSON.stringify(joinMessage), { qos: 1 }, () => {})
        }

        const onMessage = (receivedTopic: string, payload: { toString(): string }) => {
          if (receivedTopic !== topic) return
          const message = parseWireMessage(payload)
          if (!message) return
          if (message.type === 'state') {
            if (message.state.code === code && message.state.player2Id === selfId) {
              finish()
              resolve(message.state)
            }
          } else if (message.type === 'reject' && message.to === selfId) {
            lastReject = message.reason
          }
        }

        const onReconnect = () => {
          subscribe()
          sendJoinRequest()
        }

        const timeout = setTimeout(() => {
          finish(new Error(lastReject || '房间不存在或房主不在线，请确认房间号'))
        }, 12000)

        client.on('message', onMessage)
        client.on('connect', onReconnect)
        subscribe()
        sendJoinRequest()
        resendTimer = setInterval(sendJoinRequest, 2000)
      })

      if (existing.status === 'ended') {
        throw new Error('这个房间已经结束啦，请让房主重新创建')
      }

      const sync = new RoomSync(client, existing, 'player2', selfId, name, listener)
      // Ask once more now that the real listener is attached, in case the host
      // changed the game state between the first response and this point.
      sync.publishJoinRequest()
      listener(existing, sync)
      return sync
    } catch (error) {
      client.end(true)
      throw error
    }
  }

  getState(): RoomState {
    return this.state
  }

  update(patch: Partial<RoomState>): void {
    if (this.closed) return
    const next: RoomState = {
      ...this.state,
      ...patch,
      code: this.state.code,
      rev: this.state.rev + 1,
      updatedAt: Date.now(),
    }
    this.state = next
    void this.publishState(next).catch(() => {
      // The next successful publish / reconnect will carry the newest state.
    })
    this.listener(next, this)
  }

  close(): void {
    if (this.closed) return
    this.closed = true
    this.client.off('message', this.handleMessage)
    this.client.off('connect', this.handleConnect)
    this.client.end(true)
  }

  private handleConnect = () => {
    if (this.closed) return
    void this.subscribe().then(() => {
      if (this.closed) return
      if (this.role === 'player1') {
        return this.publishState(this.state)
      }
      this.publishJoinRequest()
    }).catch(() => {
      // Reconnect can fail; MQTT.js will retry again automatically.
    })
  }

  private subscribe(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client.subscribe(this.topic, { qos: 1 }, error => {
        if (error) reject(error)
        else resolve()
      })
    })
  }

  private publishState(state: RoomState): Promise<void> {
    const message: WireMessage = { type: 'state', state }
    return new Promise((resolve, reject) => {
      this.client.publish(
        this.topic,
        JSON.stringify(message),
        { qos: 1, retain: false },
        error => {
          if (error) reject(error)
          else resolve()
        },
      )
    })
  }

  private publishJoinRequest(): void {
    const message: WireMessage = {
      type: 'join',
      code: this.code,
      selfId: this.selfId,
      name: this.name,
    }
    this.client.publish(this.topic, JSON.stringify(message), { qos: 1 }, () => {})
  }

  private handleMessage = (topic: string, payload: { toString(): string }) => {
    if (this.closed || topic !== this.topic) return
    const message = parseWireMessage(payload)
    if (!message) return

    if (message.type === 'join') {
      if (this.role !== 'player1' || message.code !== this.code) return
      if (this.state.status === 'ended') {
        const reject: WireMessage = {
          type: 'reject',
          code: this.code,
          to: message.selfId,
          reason: '这个房间已经结束啦，请让房主重新创建',
        }
        this.client.publish(this.topic, JSON.stringify(reject), { qos: 1 }, () => {})
        return
      }
      if (this.state.player2Id && this.state.player2Id !== message.selfId) {
        const reject: WireMessage = {
          type: 'reject',
          code: this.code,
          to: message.selfId,
          reason: '房间已满，只能有两个人一起玩',
        }
        this.client.publish(this.topic, JSON.stringify(reject), { qos: 1 }, () => {})
        return
      }
      if (this.state.player2Id === message.selfId && this.state.player2Name === message.name) {
        void this.publishState(this.state)
        return
      }
      const next: RoomState = {
        ...this.state,
        player2Id: message.selfId,
        player2Name: message.name,
        rev: this.state.rev + 1,
        updatedAt: Date.now(),
      }
      this.state = next
      void this.publishState(next)
      this.listener(next, this)
      return
    }

    if (message.type === 'leave') {
      if (
        this.role === 'player1' &&
        message.code === this.code &&
        message.role === 'player2' &&
        this.state.player2Id === message.selfId
      ) {
        const next: RoomState = {
          ...this.state,
          player2Id: '',
          player2Name: '',
          rev: this.state.rev + 1,
          updatedAt: Date.now(),
        }
        this.state = next
        void this.publishState(next)
        this.listener(next, this)
      }
      return
    }

    if (message.type === 'state') {
      const incoming = message.state
      if (!incoming || incoming.code !== this.code) return
      if (incoming.rev < this.state.rev) return
      if (incoming.rev === this.state.rev && incoming.updatedAt <= this.state.updatedAt) return
      this.state = incoming
      this.listener(incoming, this)
    }
  }
}
