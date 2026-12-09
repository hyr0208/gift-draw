export type Phase = 'lobby' | 'labeling' | 'drawing' | 'done'

export interface PublicPlayer {
  id: string
  name: string
  connected: boolean
  isHost: boolean
  /** labeling 단계에서 "번호 붙였어요" 눌렀는지 */
  ready: boolean
}

export interface DrawRecord {
  playerId: string
  number: number
  at: number
}

/** 각 클라이언트에게 내려가는 방 상태 (다른 사람의 선물 번호는 공개 전까지 숨김) */
export interface RoomView {
  code: string
  phase: Phase
  me: string
  players: PublicPlayer[]
  /** 뽑는 순서 (playerId) */
  order: string[]
  turn: number
  /** 내가 준비한 선물 번호 */
  myGiftNumber: number | null
  draws: DrawRecord[]
  /** 공개 후에만: 선물 번호 -> 준비한 사람 이름 */
  owners: Record<number, string> | null
  giftCount: number
}

export interface Ack {
  ok: boolean
  error?: string
  code?: string
}

export interface ClientToServer {
  'room:create': (p: { playerId: string; name: string }, ack: (r: Ack) => void) => void
  'room:join': (p: { code: string; playerId: string; name: string }, ack: (r: Ack) => void) => void
  'room:leave': () => void
  'game:start': (ack: (r: Ack) => void) => void
  'game:ready': () => void
  'game:beginDraw': (ack: (r: Ack) => void) => void
  'game:draw': (ack: (r: Ack) => void) => void
  'game:reveal': () => void
  'game:reset': () => void
}

export interface ServerToClient {
  'room:state': (view: RoomView) => void
  'room:closed': () => void
}
