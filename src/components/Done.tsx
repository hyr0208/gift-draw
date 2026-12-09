import { Avatar, Button, Card, Label } from './ui.tsx'
import type { RoomView } from '../shared/types.ts'
import type { RoomApi } from '../useRoom.ts'

export function Done({ room, api }: { room: RoomView; api: RoomApi }) {
  const byId = Object.fromEntries(room.players.map((p) => [p.id, p]))
  const me = byId[room.me]
  const mine = room.draws.find((d) => d.playerId === room.me)

  return (
    <div className="flex flex-col gap-5 py-6">
      <Card className="text-center">
        <p className="text-[15px] font-semibold text-pine">뽑기 끝! 🎄</p>
        {mine && (
          <>
            <p className="mt-4 text-[15px] text-ink/60">내가 가져갈 선물</p>
            <p className="mt-1 text-[64px] font-black leading-none text-berry">{mine.number}번</p>
            {room.owners && (
              <p className="mt-3 animate-pop text-[16px] font-semibold">
                {room.owners[mine.number]}님이 준비한 선물이에요
              </p>
            )}
          </>
        )}
      </Card>

      <Card>
        <Label>결과</Label>
        <ul className="flex flex-col gap-1">
          {room.draws.map((d) => {
            const p = byId[d.playerId]
            return (
              <li key={d.playerId} className="flex items-center gap-3 px-1 py-2">
                <Avatar name={p?.name ?? '?'} />
                <span className="flex-1 text-[16px] font-semibold">{p?.name}</span>
                <span className="text-right">
                  <span className="rounded-full bg-berry px-3 py-1 text-sm font-bold text-white">🎁 {d.number}번</span>
                  {room.owners && (
                    <span className="mt-1 block animate-pop text-xs text-ink/50">from {room.owners[d.number]}</span>
                  )}
                </span>
              </li>
            )
          })}
        </ul>
      </Card>

      {me?.isHost && (
        <div className="flex flex-col gap-2">
          {!room.owners && <Button onClick={api.reveal}>누가 준비했는지 공개하기</Button>}
          <Button variant="secondary" onClick={api.reset}>
            처음부터 다시
          </Button>
        </div>
      )}
      {!me?.isHost && !room.owners && (
        <p className="text-center text-[14px] text-ink/50">방장이 누가 준비했는지 공개할 수 있어요</p>
      )}
    </div>
  )
}
