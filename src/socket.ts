import { io, type Socket } from 'socket.io-client'
import type { ClientToServer, ServerToClient } from './shared/types.ts'

// 같은 주소(개발 땐 vite 프록시, 배포 땐 같은 서버)로 붙는다
export const socket: Socket<ServerToClient, ClientToServer> = io({
  autoConnect: true,
  transports: ['websocket', 'polling'],
})
