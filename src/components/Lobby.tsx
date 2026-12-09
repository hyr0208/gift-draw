import { useState } from 'react'
import { Avatar, Button, Card, Label } from './ui.tsx'
import { inviteLink } from '../identity.ts'
import type { RoomView } from '../shared/types.ts'
import type { RoomApi } from '../useRoom.ts'

export function Lobby({ room, api }: { room: RoomView; api: RoomApi }) {
  const [copied, setCopied] = useState(false)
  const me = room.players.find((p) => p.id === room.me)
  const link = inviteLink(room.code)

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: '연말 랜덤 선물 뽑기 🎁', text: `방 코드: ${room.code}`, url: link })
        return
      } catch { /* 취소하면 복사로 */ }
    }
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch { /* ignore */ }
  }

  return (
    <div className="flex flex-col gap-5 py-6">
      <Card className="text-center">
        <Label>방 코드</Label>
        <p className="font-mono text-[44px] font-extrabold leading-none tracking-[.2em] text-berry">{room.code}</p>
        <button
          onClick={share}
          className="mt-4 w-full rounded-2xl bg-cream py-3 text-[15px] font-semibold text-ink/80 active:bg-ink/5"
        >
          {copied ? '링크 복사됨 ✓' : '초대 링크 보내기'}
        </button>
      </Card>

      <Card>
        <div className="mb-3 flex items-baseline justify-between">
          <Label>모인 사람</Label>
          <span className="text-sm font-semibold text-ink/50">{room.players.length}명</span>
        </div>
        <ul className="flex flex-col gap-2">
          {room.players.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-2xl px-1 py-1.5">
              <Avatar name={p.name} dim={!p.connected} />
              <span className="flex-1 text-[16px] font-semibold">
                {p.name}
                {p.id === room.me && <span className="ml-1.5 text-ink/40">(나)</span>}
              </span>
              {p.isHost && <span className="rounded-full bg-gold/20 px-2.5 py-1 text-xs font-bold text-[#9a6b12]">방장</span>}
              {!p.connected && <span className="text-xs text-ink/40">연결 끊김</span>}
            </li>
          ))}
        </ul>
      </Card>

      <div className="flex flex-col gap-2">
        {me?.isHost ? (
          <>
            <Button disabled={room.players.length < 2 || api.busy} onClick={api.start}>
              {room.players.length < 2 ? '2명 이상 모이면 시작할 수 있어요' : `${room.players.length}명으로 시작하기`}
            </Button>
            <p className="text-center text-[13px] text-ink/45">시작하면 더 이상 들어올 수 없어요</p>
          </>
        ) : (
          <p className="py-4 text-center text-[15px] text-ink/60">방장이 시작하길 기다리는 중…</p>
        )}
        <Button variant="ghost" onClick={api.leave}>방 나가기</Button>
      </div>
    </div>
  )
}
