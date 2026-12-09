import { useEffect, useRef, useState } from 'react'
import type { DrawRecord, RoomView } from '../shared/types.ts'

type Show = { draw: DrawRecord; name: string; pool: number[]; mine: boolean }

const ROLL_MS = 2200
const CONFETTI = ['🎉', '✨', '🎄', '⭐', '🎁', '❄️']

/** 새 뽑기 결과가 들어오면 모두의 화면에 숫자가 돌아가다 멈추는 연출을 보여준다 */
export function DrawOverlay({ room }: { room: RoomView }) {
  const seen = useRef<number | null>(null)
  const [show, setShow] = useState<Show | null>(null)
  const [rolling, setRolling] = useState(false)
  const [face, setFace] = useState(0)

  useEffect(() => {
    // 처음 들어왔을 때(새로고침 포함) 이미 있던 결과는 연출 없이 넘김
    if (seen.current === null || room.draws.length < seen.current) {
      seen.current = room.draws.length
      return
    }
    if (room.draws.length > seen.current) {
      const idx = room.draws.length - 1
      const draw = room.draws[idx]
      const taken = new Set(room.draws.slice(0, idx).map((d) => d.number))
      const pool = Array.from({ length: room.giftCount }, (_, i) => i + 1).filter((n) => !taken.has(n))
      seen.current = room.draws.length
      setShow({
        draw,
        name: room.players.find((p) => p.id === draw.playerId)?.name ?? '',
        pool,
        mine: draw.playerId === room.me,
      })
      setRolling(true)
    }
  }, [room])

  useEffect(() => {
    if (!show || !rolling) return
    let i = 0
    let t: ReturnType<typeof setTimeout>
    const start = performance.now()
    const tick = () => {
      const elapsed = performance.now() - start
      if (elapsed >= ROLL_MS) {
        setFace(show.draw.number)
        setRolling(false)
        navigator.vibrate?.(80)
        return
      }
      setFace(show.pool[i++ % show.pool.length])
      // 점점 느려지게
      t = setTimeout(tick, 50 + (elapsed / ROLL_MS) ** 2 * 260)
    }
    tick()
    return () => clearTimeout(t)
  }, [show, rolling])

  useEffect(() => {
    if (!show || rolling) return
    const t = setTimeout(() => setShow(null), 3200)
    return () => clearTimeout(t)
  }, [show, rolling])

  if (!show) return null

  return (
    <button
      onClick={() => !rolling && setShow(null)}
      className="fixed inset-0 z-40 grid place-items-center overflow-hidden bg-ink/75 px-6 backdrop-blur-sm"
    >
      {!rolling &&
        Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className="pointer-events-none absolute top-0 text-2xl"
            style={{
              left: `${(i * 37) % 100}%`,
              animation: `fall ${1.8 + ((i * 7) % 10) / 8}s linear ${((i * 13) % 10) / 15}s both`,
            }}
          >
            {CONFETTI[i % CONFETTI.length]}
          </span>
        ))}
      <div className="text-center text-white">
        <p className="text-[17px] font-semibold text-white/80">
          {show.mine ? '내가 뽑은 선물은…' : `${show.name}님이 뽑은 선물은…`}
        </p>
        <div
          key={rolling ? 'r' : 'done'}
          className={`mx-auto mt-6 grid size-48 place-items-center rounded-[2.75rem] text-[110px] font-black leading-none ${
            rolling ? 'bg-white/10 text-white/90' : 'animate-pop bg-berry text-white shadow-[0_12px_0_var(--color-berry-dark)]'
          }`}
        >
          {face}
        </div>
        <p className={`mt-8 text-[22px] font-extrabold transition-opacity ${rolling ? 'opacity-0' : 'opacity-100'}`}>
          {face}번 선물! 🎁
        </p>
      </div>
    </button>
  )
}
