import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) {
  const base =
    'w-full rounded-2xl px-5 py-4 text-[17px] font-semibold transition active:scale-[.98] disabled:opacity-40 disabled:active:scale-100'
  const styles = {
    primary: 'bg-berry text-white shadow-[0_6px_0_var(--color-berry-dark)] active:shadow-[0_2px_0_var(--color-berry-dark)] active:translate-y-1',
    secondary: 'bg-white text-ink ring-1 ring-ink/10',
    ghost: 'text-ink/60 py-3',
  }
  return <button className={`${base} ${styles[variant]} ${className}`} {...props} />
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,.04),0_8px_24px_-12px_rgba(60,30,10,.18)] ${className}`}>{children}</div>
}

export function Label({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-[13px] font-semibold tracking-wide text-ink/50">{children}</p>
}

export function Avatar({ name, dim = false, highlight = false }: { name: string; dim?: boolean; highlight?: boolean }) {
  const palette = ['bg-berry', 'bg-pine', 'bg-gold', 'bg-[#7b5ea7]', 'bg-[#3b7dd8]', 'bg-[#e0782f]']
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0)
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-full text-[15px] font-bold text-white ${palette[hash % palette.length]} ${dim ? 'opacity-35' : ''} ${highlight ? 'ring-4 ring-gold/60' : ''}`}
    >
      {name.slice(0, 1)}
    </span>
  )
}

export function ErrorToast({ message, onClose }: { message: string | null; onClose: () => void }) {
  if (!message) return null
  return (
    <button
      onClick={onClose}
      className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-md animate-pop rounded-2xl bg-ink px-5 py-4 text-left text-[15px] text-white shadow-xl"
    >
      {message}
    </button>
  )
}
