import { Avatar, Button, Card, Label } from './ui.tsx'
import type { RoomView } from '../shared/types.ts'
import type { RoomApi } from '../useRoom.ts'

export function Labeling({ room, api }: { room: RoomView; api: RoomApi }) {
  const me = room.players.find((p) => p.id === room.me)
  const readyCount = room.players.filter((p) => p.ready).length
  const allReady = readyCount === room.players.length

  return (
    <div className="flex flex-col gap-5 py-6">
      <Card className="text-center">
        <Label>내 선물 번호</Label>
        <div className="relative mx-auto my-3 grid size-44 place-items-center rounded-[2.5rem] bg-berry text-white shadow-[0_10px_0_var(--color-berry-dark)] animate-pop">
          <span className="text-[96px] font-black leading-none">{room.myGiftNumber}</span>
          <span className="absolute -top-3 left-1/2 h-6 w-10 -translate-x-1/2 rounded-full bg-gold" />
        </div>
        <p className="mt-5 text-[16px] font-semibold leading-relaxed">
          가져온 선물에 <span className="text-berry">{room.myGiftNumber}번</span>을 붙여서
          <br />
          가운데에 모아 주세요
        </p>
        <p className="mt-2 text-[13px] text-ink/50">다른 사람한테는 내 번호를 말하지 마세요 🤫</p>
      </Card>

      {me?.ready ? (
        <p className="py-2 text-center text-[15px] font-semibold text-pine">✓ 확인했어요</p>
      ) : (
        <Button onClick={api.ready}>번호 붙였어요</Button>
      )}

      <Card>
        <div className="mb-3 flex items-baseline justify-between">
          <Label>준비 현황</Label>
          <span className="text-sm font-semibold text-ink/50">
            {readyCount} / {room.players.length}
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-2">
          {room.players.map((p) => (
            <li key={p.id} className="flex items-center gap-2">
              <Avatar name={p.name} dim={!p.ready} />
              <span className={`text-[15px] font-semibold ${p.ready ? '' : 'text-ink/40'}`}>{p.name}</span>
            </li>
          ))}
        </ul>
      </Card>

      {me?.isHost && (
        <div className="flex flex-col gap-2">
          <Button variant={allReady ? 'primary' : 'secondary'} disabled={api.busy} onClick={api.beginDraw}>
            {allReady ? '뽑기 시작!' : '다 안 됐어도 뽑기 시작'}
          </Button>
        </div>
      )}
    </div>
  )
}
