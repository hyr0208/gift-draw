import { useRoom } from './useRoom.ts'
import { Home } from './components/Home.tsx'
import { Lobby } from './components/Lobby.tsx'
import { Labeling } from './components/Labeling.tsx'
import { Drawing } from './components/Drawing.tsx'
import { Done } from './components/Done.tsx'
import { DrawOverlay } from './components/DrawOverlay.tsx'
import { ErrorToast } from './components/ui.tsx'

const STEP = { lobby: '모이는 중', labeling: '번호 붙이기', drawing: '뽑는 중', done: '결과' } as const

export default function App() {
  const api = useRoom()
  const { room } = api

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md px-5 pt-[env(safe-area-inset-top)] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      {room && (
        <header className="sticky top-0 z-10 -mx-5 flex items-center justify-between bg-cream/90 px-5 py-3 backdrop-blur">
          <span className="text-[15px] font-bold">🎁 랜덤 선물</span>
          <span className="flex items-center gap-2 text-[13px] font-semibold text-ink/55">
            {!api.connected && <span className="text-berry">재연결 중…</span>}
            <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-ink/10">{STEP[room.phase]}</span>
            <span className="font-mono">{room.code}</span>
          </span>
        </header>
      )}

      {!room && <Home api={api} />}
      {room?.phase === 'lobby' && <Lobby room={room} api={api} />}
      {room?.phase === 'labeling' && <Labeling room={room} api={api} />}
      {room?.phase === 'drawing' && <Drawing room={room} api={api} />}
      {room?.phase === 'done' && <Done room={room} api={api} />}

      {room && <DrawOverlay room={room} />}
      <ErrorToast message={api.error} onClose={api.clearError} />
    </main>
  )
}
