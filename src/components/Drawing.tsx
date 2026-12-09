import { Avatar, Button, Card, Label } from './ui.tsx'
import type { RoomView } from '../shared/types.ts'
import type { RoomApi } from '../useRoom.ts'

export function GiftShelf({ room }: { room: RoomView }) {
  const taken = new Set(room.draws.map((d) => d.number))
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {Array.from({ length: room.giftCount }, (_, i) => i + 1).map((n) => (
        <span
          key={n}
          className={`grid size-12 place-items-center rounded-2xl text-lg font-extrabold transition ${
            taken.has(n) ? 'bg-ink/5 text-ink/20 line-through' : 'bg-berry/10 text-berry'
          }`}
        >
          {n}
        </span>
      ))}
    </div>
  )
}

export function Drawing({ room, api }: { room: RoomView; api: RoomApi }) {
  const byId = Object.fromEntries(room.players.map((p) => [p.id, p]))
  const currentId = room.order[room.turn]
  const current = byId[currentId]
  const me = byId[room.me]
  const myTurn = currentId === room.me
  const canProxy = me?.isHost && current && !current.connected && !myTurn
  const drawOf = Object.fromEntries(room.draws.map((d) => [d.playerId, d.number]))

  return (
    <div className="flex flex-col gap-5 py-6">
      <Card className="text-center">
        {myTurn ? (
          <>
            <p className="text-[15px] font-semibold text-berry">내 차례예요!</p>
            <div className="my-5 text-[88px] leading-none animate-wiggle [animation-duration:.9s]">🎁</div>
            <Button disabled={api.busy} onClick={api.draw}>
              뽑기!
            </Button>
          </>
        ) : (
          <>
            <Label>지금 차례</Label>
            <div className="my-3 flex items-center justify-center gap-3">
              {current && <Avatar name={current.name} highlight />}
              <span className="text-[26px] font-extrabold">{current?.name}</span>
            </div>
            <p className="text-[14px] text-ink/50">
              {current && !current.connected ? '연결이 끊겼어요' : '뽑는 중…'}
            </p>
            {canProxy && (
              <Button variant="secondary" className="mt-4" disabled={api.busy} onClick={api.draw}>
                {current?.name} 대신 뽑기
              </Button>
            )}
          </>
        )}
      </Card>

      <Card>
        <Label>남은 선물</Label>
        <GiftShelf room={room} />
      </Card>

      <Card>
        <Label>뽑는 순서</Label>
        <ol className="flex flex-col gap-1">
          {room.order.map((id, i) => {
            const p = byId[id]
            const done = drawOf[id] != null
            const now = i === room.turn
            return (
              <li
                key={id}
                className={`flex items-center gap-3 rounded-2xl px-2 py-2 ${now ? 'bg-gold/15' : ''}`}
              >
                <span className="w-5 text-center text-sm font-bold text-ink/35">{i + 1}</span>
                <Avatar name={p?.name ?? '?'} dim={!done && !now} />
                <span className={`flex-1 text-[16px] font-semibold ${!done && !now ? 'text-ink/45' : ''}`}>
                  {p?.name}
                  {id === room.me && <span className="ml-1 text-ink/40">(나)</span>}
                </span>
                {done ? (
                  <span className="rounded-full bg-berry px-3 py-1 text-sm font-bold text-white">🎁 {drawOf[id]}번</span>
                ) : now ? (
                  <span className="text-sm font-semibold text-[#9a6b12]">차례</span>
                ) : null}
              </li>
            )
          })}
        </ol>
      </Card>
    </div>
  )
}
