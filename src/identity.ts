const PID = 'gift-draw:pid'
const NAME = 'gift-draw:name'
const ROOM = 'gift-draw:room'

function safeGet(k: string) {
  try { return localStorage.getItem(k) } catch { return null }
}
function safeSet(k: string, v: string | null) {
  try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch { /* ignore */ }
}

export function getPlayerId() {
  let id = safeGet(PID)
  if (!id) {
    id = crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36)
    safeSet(PID, id)
  }
  return id
}

export const savedName = () => safeGet(NAME) ?? ''
export const saveName = (n: string) => safeSet(NAME, n)
export const savedRoom = () => safeGet(ROOM)
export const saveRoom = (c: string | null) => safeSet(ROOM, c)

export function roomFromUrl() {
  return new URLSearchParams(location.search).get('room')?.toUpperCase() ?? null
}
export function setUrlRoom(code: string | null) {
  const url = new URL(location.href)
  if (code) url.searchParams.set('room', code)
  else url.searchParams.delete('room')
  history.replaceState(null, '', url)
}
export function inviteLink(code: string) {
  return `${location.origin}${location.pathname}?room=${code}`
}
