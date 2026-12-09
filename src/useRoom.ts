import { useCallback, useEffect, useState } from 'react'
import { socket } from './socket.ts'
import type { Ack, RoomView } from './shared/types.ts'
import {
  getPlayerId, roomFromUrl, saveName, saveRoom, savedName, savedRoom, setUrlRoom,
} from './identity.ts'

export function useRoom() {
  const [room, setRoom] = useState<RoomView | null>(null)
  const [connected, setConnected] = useState(socket.connected)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const playerId = getPlayerId()

  useEffect(() => {
    // 새로고침·화면 꺼졌다 켜짐 → 같은 방으로 자동 복귀
    const rejoin = () => {
      const code = savedRoom()
      const urlCode = roomFromUrl()
      if (code && (!urlCode || urlCode === code)) {
        socket.emit('room:join', { code, playerId, name: savedName() }, (r) => {
          if (!r.ok) {
            saveRoom(null)
            setRoom(null)
          }
        })
      }
    }
    const onConnect = () => { setConnected(true); rejoin() }
    const onDisconnect = () => setConnected(false)
    const onState = (v: RoomView) => setRoom(v)
    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('room:state', onState)
    if (socket.connected) rejoin()
    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('room:state', onState)
    }
  }, [playerId])

  const handle = useCallback((r: Ack) => {
    setBusy(false)
    if (!r.ok) setError(r.error ?? '문제가 생겼어요')
    else setError(null)
    return r
  }, [])

  const enter = (r: Ack, name: string) => {
    handle(r)
    if (r.ok && r.code) {
      saveName(name)
      saveRoom(r.code)
      setUrlRoom(r.code)
    }
  }

  return {
    room,
    connected,
    error,
    busy,
    clearError: () => setError(null),
    create(name: string) {
      setBusy(true)
      socket.emit('room:create', { playerId, name }, (r) => enter(r, name))
    },
    join(code: string, name: string) {
      setBusy(true)
      socket.emit('room:join', { code, playerId, name }, (r) => enter(r, name))
    },
    leave() {
      socket.emit('room:leave')
      saveRoom(null)
      setUrlRoom(null)
      setRoom(null)
    },
    start() {
      setBusy(true)
      socket.emit('game:start', handle)
    },
    ready: () => socket.emit('game:ready'),
    beginDraw() {
      setBusy(true)
      socket.emit('game:beginDraw', handle)
    },
    draw() {
      setBusy(true)
      socket.emit('game:draw', handle)
    },
    reveal: () => socket.emit('game:reveal'),
    reset: () => socket.emit('game:reset'),
  }
}

export type RoomApi = ReturnType<typeof useRoom>
