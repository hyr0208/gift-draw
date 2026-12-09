import { useState } from 'react'
import { Button, Card, Label } from './ui.tsx'
import { roomFromUrl, savedName } from '../identity.ts'
import type { RoomApi } from '../useRoom.ts'

export function Home({ api }: { api: RoomApi }) {
  const invited = roomFromUrl()
  const [name, setName] = useState(savedName())
  const [code, setCode] = useState(invited ?? '')
  const [mode, setMode] = useState<'choose' | 'join'>(invited ? 'join' : 'choose')
  const trimmed = name.trim()

  return (
    <div className="flex min-h-dvh flex-col justify-center gap-8 py-10">
      <header className="text-center">
        <div className="mb-3 inline-block text-6xl animate-wiggle [animation-duration:1.6s]">🎁</div>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight">
          연말 랜덤
          <br />
          선물 뽑기
        </h1>
        <p className="mt-2 text-[15px] text-ink/60">내가 가져온 선물은 절대 안 걸려요</p>
      </header>

      <Card>
        <Label>내 이름</Label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={12}
          placeholder="예: 예린"
          autoComplete="nickname"
          className="w-full rounded-2xl bg-cream px-4 py-4 text-[17px] font-medium outline-none ring-berry/40 placeholder:text-ink/30 focus:ring-2"
        />

        {mode === 'join' && (
          <div className="mt-5">
            <Label>방 코드</Label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={5}
              placeholder="ABCDE"
              autoCapitalize="characters"
              className="w-full rounded-2xl bg-cream px-4 py-4 text-center font-mono text-2xl font-bold tracking-[.4em] outline-none ring-berry/40 placeholder:text-ink/20 focus:ring-2"
            />
          </div>
        )}
      </Card>

      <div className="flex flex-col gap-3">
        {mode === 'choose' ? (
          <>
            <Button disabled={!trimmed || api.busy || !api.connected} onClick={() => api.create(trimmed)}>
              방 만들기
            </Button>
            <Button variant="secondary" onClick={() => setMode('join')}>
              코드로 들어가기
            </Button>
          </>
        ) : (
          <>
            <Button
              disabled={!trimmed || code.length < 5 || api.busy || !api.connected}
              onClick={() => api.join(code, trimmed)}
            >
              입장하기
            </Button>
            {!invited && (
              <Button variant="ghost" onClick={() => setMode('choose')}>
                ← 돌아가기
              </Button>
            )}
          </>
        )}
        {!api.connected && <p className="text-center text-sm text-ink/50">서버에 연결하는 중…</p>}
      </div>
    </div>
  )
}
