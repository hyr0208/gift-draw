import { randomInt } from 'node:crypto'

/** Fisher–Yates 셔플 (원본은 그대로 두고 새 배열 반환) */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * 아무도 자기 선물을 뽑지 않는 배정을 만든다 (완전순열, derangement).
 * gifts: playerId -> 그 사람이 가져온 선물 번호
 * 반환: playerId -> 뽑게 될 선물 번호
 *
 * 무작위로 섞은 뒤 자기 선물이 걸린 사람이 있으면 다시 섞는다.
 * 모든 경우가 똑같은 확률로 나오고, 5명이면 평균 3번 안쪽으로 끝난다.
 */
export function derangement(gifts: Record<string, number>): Record<string, number> {
  const ids = Object.keys(gifts)
  if (ids.length < 2) throw new Error('2명 이상 필요')
  const numbers = ids.map((id) => gifts[id])
  for (;;) {
    const picked = shuffle(numbers)
    if (ids.every((id, i) => picked[i] !== gifts[id])) {
      return Object.fromEntries(ids.map((id, i) => [id, picked[i]]))
    }
  }
}
