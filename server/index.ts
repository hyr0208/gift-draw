import express from 'express'
import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { Server, type Socket } from 'socket.io'
import { customAlphabet } from 'nanoid'
import type { ClientToServer, ServerToClient, Phase, RoomView } from '../src/shared/types.ts'
import { shuffle, derangement } from './random.ts'

interface Player {
  id: string
  name: string
  socketId: string | null
  ready: boolean
}

interface Room {
  code: string
  hostId: string
  phase: Phase
  players: Player[]
  order: string[]
  turn: number
  /** playerId -> 그 사람이 준비한 선물 번호 */
  gifts: Record<string, number>
  /** playerId -> 뽑게 될 선물 번호 (시작할 때 미리 정해둠, 자기 선물은 절대 안 나옴) */
  plan: Record<string, number>
  draws: { playerId: string; number: number; at: number }[]
  revealed: boolean
  touchedAt: number
}

const PORT = Number(process.env.PORT ?? 3001)
const MAX_PLAYERS = 20
const makeCode = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 5)

const app = express()
const http = createServer(app)
const io = new Server<ClientToServer, ServerToClient>(http, { cors: { origin: '*' } })

const rooms = new Map<string, Room>()
/** socket.id -> { code, playerId } */
const sessions = new Map<string, { code: string; playerId: string }>()

function viewFor(room: Room, playerId: string): RoomView {
  const owners: Record<number, string> | null = room.revealed
    ? Object.fromEntries(
        room.players.map((p) => [room.gifts[p.id], p.name] as const).filter(([n]) => n != null),
      )
    : null
  return {
    code: room.code,
    phase: room.phase,
    me: playerId,
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      connected: p.socketId !== null,
      isHost: p.id === room.hostId,
      ready: p.ready,
    })),
    order: room.order,
    turn: room.turn,
    myGiftNumber: room.gifts[playerId] ?? null,
    draws: room.draws,
    owners,
    giftCount: Object.keys(room.gifts).length,
  }
}

function broadcast(room: Room) {
  room.touchedAt = Date.now()
  for (const p of room.players) {
    if (p.socketId) io.to(p.socketId).emit('room:state', viewFor(room, p.id))
  }
}

function sessionOf(socket: Socket) {
  const s = sessions.get(socket.id)
  if (!s) return null
  const room = rooms.get(s.code)
  if (!room) return null
  const player = room.players.find((p) => p.id === s.playerId)
  if (!player) return null
  return { room, player, isHost: room.hostId === player.id }
}

function cleanName(name: unknown) {
  return String(name ?? '').trim().slice(0, 12)
}

io.on('connection', (socket) => {
  socket.on('room:create', ({ playerId, name }, ack) => {
    const n = cleanName(name)
    if (!n || !playerId) return ack({ ok: false, error: '이름을 입력해 주세요' })
    let code = makeCode()
    while (rooms.has(code)) code = makeCode()
    const room: Room = {
      code,
      hostId: playerId,
      phase: 'lobby',
      players: [{ id: playerId, name: n, socketId: socket.id, ready: false }],
      order: [],
      turn: 0,
      gifts: {},
      plan: {},
      draws: [],
      revealed: false,
      touchedAt: Date.now(),
    }
    rooms.set(code, room)
    sessions.set(socket.id, { code, playerId })
    socket.join(code)
    ack({ ok: true, code })
    broadcast(room)
  })

  socket.on('room:join', ({ code, playerId, name }, ack) => {
    const room = rooms.get(String(code ?? '').toUpperCase().trim())
    if (!room) return ack({ ok: false, error: '방을 찾을 수 없어요. 코드를 확인해 주세요' })
    const existing = room.players.find((p) => p.id === playerId)
    if (existing) {
      // 재접속 (모바일 화면 꺼짐 등)
      if (existing.socketId && existing.socketId !== socket.id) sessions.delete(existing.socketId)
      existing.socketId = socket.id
    } else {
      const n = cleanName(name)
      if (!n) return ack({ ok: false, error: '이름을 입력해 주세요' })
      if (room.phase !== 'lobby') return ack({ ok: false, error: '이미 시작된 방이에요' })
      if (room.players.length >= MAX_PLAYERS) return ack({ ok: false, error: '방이 가득 찼어요' })
      if (room.players.some((p) => p.name === n))
        return ack({ ok: false, error: '같은 이름이 이미 있어요. 다른 이름을 써 주세요' })
      room.players.push({ id: playerId, name: n, socketId: socket.id, ready: false })
    }
    sessions.set(socket.id, { code: room.code, playerId })
    socket.join(room.code)
    ack({ ok: true, code: room.code })
    broadcast(room)
  })

  socket.on('room:leave', () => {
    const s = sessionOf(socket)
    sessions.delete(socket.id)
    if (!s) return
    const { room, player } = s
    if (room.phase === 'lobby') {
      room.players = room.players.filter((p) => p.id !== player.id)
      if (room.players.length === 0) {
        rooms.delete(room.code)
        return
      }
      if (room.hostId === player.id) room.hostId = room.players[0].id
    } else {
      player.socketId = null
    }
    broadcast(room)
  })

  socket.on('game:start', (ack) => {
    const s = sessionOf(socket)
    if (!s?.isHost) return ack({ ok: false, error: '방장만 시작할 수 있어요' })
    const { room } = s
    if (room.phase !== 'lobby') return ack({ ok: false, error: '이미 시작했어요' })
    if (room.players.length < 2) return ack({ ok: false, error: '2명 이상 모여야 해요' })

    const ids = room.players.map((p) => p.id)
    const numbers = shuffle(ids.map((_, i) => i + 1))
    room.gifts = Object.fromEntries(ids.map((id, i) => [id, numbers[i]]))
    room.plan = derangement(room.gifts)
    room.order = shuffle(ids)
    room.turn = 0
    room.draws = []
    room.revealed = false
    room.players.forEach((p) => (p.ready = false))
    room.phase = 'labeling'
    ack({ ok: true })
    broadcast(room)
  })

  socket.on('game:ready', () => {
    const s = sessionOf(socket)
    if (!s || s.room.phase !== 'labeling') return
    s.player.ready = true
    broadcast(s.room)
  })

  socket.on('game:beginDraw', (ack) => {
    const s = sessionOf(socket)
    if (!s?.isHost) return ack({ ok: false, error: '방장만 시작할 수 있어요' })
    if (s.room.phase !== 'labeling') return ack({ ok: false })
    s.room.phase = 'drawing'
    ack({ ok: true })
    broadcast(s.room)
  })

  socket.on('game:draw', (ack) => {
    const s = sessionOf(socket)
    if (!s) return ack({ ok: false })
    const { room, player } = s
    if (room.phase !== 'drawing') return ack({ ok: false, error: '지금은 뽑을 수 없어요' })
    const current = room.order[room.turn]
    // 내 차례이거나, 차례인 사람이 접속이 끊겼으면 방장이 대신 뽑기 가능
    const currentPlayer = room.players.find((p) => p.id === current)
    const canProxy = s.isHost && currentPlayer && currentPlayer.socketId === null
    if (current !== player.id && !canProxy) return ack({ ok: false, error: '아직 내 차례가 아니에요' })

    room.draws.push({ playerId: current, number: room.plan[current], at: Date.now() })
    room.turn += 1
    if (room.turn >= room.order.length) room.phase = 'done'
    ack({ ok: true })
    broadcast(room)
  })

  socket.on('game:reveal', () => {
    const s = sessionOf(socket)
    if (!s?.isHost || s.room.phase !== 'done') return
    s.room.revealed = true
    broadcast(s.room)
  })

  socket.on('game:reset', () => {
    const s = sessionOf(socket)
    if (!s?.isHost) return
    const { room } = s
    room.phase = 'lobby'
    room.gifts = {}
    room.plan = {}
    room.order = []
    room.turn = 0
    room.draws = []
    room.revealed = false
    room.players = room.players.filter((p) => p.socketId !== null)
    room.players.forEach((p) => (p.ready = false))
    broadcast(room)
  })

  socket.on('disconnect', () => {
    const s = sessionOf(socket)
    sessions.delete(socket.id)
    if (!s) return
    if (s.player.socketId === socket.id) s.player.socketId = null
    broadcast(s.room)
  })
})

// 6시간 넘게 아무 일 없는 방 정리
setInterval(() => {
  const cutoff = Date.now() - 6 * 60 * 60 * 1000
  for (const [code, room] of rooms) if (room.touchedAt < cutoff) rooms.delete(code)
}, 10 * 60 * 1000)

// 배포 시: 빌드된 프론트를 같이 서빙
const here = path.dirname(fileURLToPath(import.meta.url))
const dist = [process.env.DIST_DIR, path.join(here, 'dist'), path.resolve(here, '../dist')].find(
  (d): d is string => !!d && existsSync(d),
)
if (dist) {
  app.use(express.static(dist))
  app.get(/^(?!\/socket\.io).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')))
}

http.listen(PORT, () => {
  console.log(`🎁 gift-draw server on http://localhost:${PORT}`)
})
