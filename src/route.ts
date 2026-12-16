import { useSyncExternalStore } from 'react'

// Hash routing: GitHub Pages only serves static files, so every screen lives after the #.
const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const read = () => window.location.hash.slice(1)

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, read)
  const [path, query = ''] = hash.split('?')
  return { path, params: new URLSearchParams(query) }
}

type Guard = (proceed: () => void) => void
let guard: Guard | null = null
/** A screen with unsaved changes registers a guard; it decides whether navigation goes ahead. */
export const setLeaveGuard = (g: Guard | null) => {
  guard = g
}

export function go(to: string) {
  const nav = () => {
    window.location.hash = to
    window.scrollTo(0, 0)
    document.getElementById('scroll-root')?.scrollTo(0, 0)
  }
  if (guard) guard(nav)
  else nav()
}

export const INTERFACES = [
  { label: 'גיא – מחשב', to: '/guy/board' },
  { label: 'גיא – טלפון', to: '/guy-phone' },
  { label: 'ענבל והנערים – טלפון', to: '/inbal' },
]
