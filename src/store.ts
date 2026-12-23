import { useSyncExternalStore } from 'react'

// Everything lives in the browser (localStorage), so every visitor starts from the same sample data.

export type Kind = 'teens' | 'volunteers'
export type ShiftStatus = 'open' | 'pending' | 'confirmed' | 'cancelled' | 'reported'

export interface Shift {
  id: string
  kind: Kind
  day: number // December 2026
  person: string | null
  status: ShiftStatus
  cancelledAt?: string
  replacing?: string
  reportId?: string
  /** How the shift looked before Inbal took it, so she can give it back until it starts. */
  before?: { person: string | null; status: ShiftStatus; cancelledAt?: string }
}
export interface Tool {
  id: string
  name: string
  one: string
  total: number
  ok: number
  out: number
}
export interface Month {
  key: string
  label: string
  short: string
  water: number
  seedlingsIn: number
  soil: number
  seedlingsOut: number
  closed: boolean
}
export interface GardenEvent {
  name: string
  day: number
  month: number
  hours: string
  expected: number
  needs: Record<string, number>
  inbalJoined: boolean
  /** Tools Inbal said she will bring from home, by tool id. */
  brings: Record<string, number>
}
export interface Report {
  id: string
  day: number
  month: number
  kind: Kind
  person: string
  endTime: string
  irrigation: boolean
  tools: Record<string, number>
  tasksDone: number
  tasksTotal: number
  note?: string
  state: 'new' | 'handled' | 'repair'
}
export interface NextWeek {
  close: string // datetime-local value
  reminders: string[]
  teens: boolean
  volunteers: boolean
  copyLast: boolean
}
export interface State {
  v: 2
  shiftDay: boolean // the demo clock: false = Tuesday 15.12 09:41, true = Wednesday 16.12 11:40
  shifts: Shift[]
  tools: Tool[]
  months: Month[]
  event: GardenEvent
  reports: Report[]
  checklists: Record<Kind, string[]>
  meter: { value: number; date: string }
  nextWeek: NextWeek | null
  inbal: { recurring: boolean; pushShown: boolean }
}

/* ---------- calendar helpers: the prototype lives on Tuesday 15.12.2026, 09:41 ---------- */

export let TODAY = 15
export let NOW = new Date(2026, 11, 15, 9, 41)
/** The demo menu can jump to Wednesday 16.12, 11:40: the end of Inbal's shift, when the report opens. */
function syncClock(s: State) {
  TODAY = s.shiftDay ? 16 : 15
  NOW = s.shiftDay ? new Date(2026, 11, 16, 11, 40) : new Date(2026, 11, 15, 9, 41)
}
export const WEEK = [13, 14, 15, 16, 17]
const DAY_NAMES = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']

export const dayName = (day: number, month = 12) => DAY_NAMES[new Date(2026, month - 1, day).getDay()]
export const dayLabel = (day: number, month = 12) => `${dayName(day, month)} ${day}.${month}`
export const relDay = (day: number) => (day === TODAY ? 'היום' : day === TODAY + 1 ? 'מחר' : '')
export const HOURS: Record<Kind, string> = { teens: '16:00–18:00', volunteers: '09:00–12:00' }
export const KIND_LABEL: Record<Kind, string> = { teens: 'משמרת נערים', volunteers: 'משמרת מתנדבים' }
export const shiftLabel = (s: Pick<Shift, 'day' | 'kind'>) => `${dayLabel(s.day)}, ${HOURS[s.kind]}`
export const startsAt = (s: Shift) => new Date(2026, 11, s.day, s.kind === 'teens' ? 16 : 9)

export function formatDateTime(value: string) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${DAY_NAMES[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}, ${hh}:${mm}`
}

/* ---------- people ---------- */

export const PEOPLE = [
  { name: 'נועה', kind: 'teens' as Kind, f: true },
  { name: 'איתי', kind: 'teens' as Kind, f: false },
  { name: 'עומר', kind: 'teens' as Kind, f: false },
  { name: 'שירה', kind: 'teens' as Kind, f: true },
  { name: 'יונתן', kind: 'teens' as Kind, f: false },
  { name: 'ענבל', kind: 'volunteers' as Kind, f: true },
]
/** Teens and volunteers who marked themselves available this week. */
export const AVAILABLE: Record<Kind, string[]> = { teens: ['נועה', 'יונתן'], volunteers: ['ענבל'] }
/** Pick the masculine or feminine form for a person's name. */
export const gx = (name: string | null | undefined, m: string, f: string) =>
  PEOPLE.find((p) => p.name === name)?.f ? f : m

export function statusText(s: Shift) {
  const p = s.person
  switch (s.status) {
    case 'open':
      return 'פנוי'
    case 'pending':
      return gx(p, 'טרם אישר', 'טרם אישרה')
    case 'confirmed':
      return s.replacing ? `${gx(p, 'מחליף את', 'מחליפה את')} ${s.replacing}` : gx(p, 'אישר הגעה', 'אישרה הגעה')
    case 'cancelled':
      return gx(p, 'ביטל, אין מחליף', 'ביטלה, אין מחליף')
    case 'reported':
      return gx(p, 'הגיע, דיווח נשלח', 'הגיעה, דיווח נשלח')
  }
}

export function formatTools(g: State, counts: Record<string, number>) {
  const parts = g.tools
    .filter((t) => (counts[t.id] ?? 0) > 0)
    .map((t) => (counts[t.id] === 1 ? t.one : `${counts[t.id]} ${t.name}`))
  return parts.length ? parts.join(', ') : 'לא נלקחו כלים'
}

export function eventShortage(g: State) {
  const rows = Object.entries(g.event.needs).map(([id, need]) => {
    const tool = g.tools.find((t) => t.id === id)!
    const brings = g.event.brings[id] ?? 0
    return { tool, need, have: tool.ok, brings, missing: Math.max(0, need - tool.ok - brings) }
  })
  return { rows, missing: rows.reduce((n, r) => n + r.missing, 0) }
}

/** A local date and time as datetime-local inputs expect it. */
export const inputValue = (d: Date) => new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
/** Inbal's shifts from today on, the closest first. */
export const inbalUpcoming = (g: State) =>
  g.shifts
    .filter((s) => s.person === 'ענבל' && (s.status === 'pending' || s.status === 'confirmed') && s.day >= TODAY)
    .sort((a, b) => +startsAt(a) - +startsAt(b))

export const openForInbal = (g: State) =>
  g.shifts
    .filter((s) => (s.status === 'open' || s.status === 'cancelled') && s.person !== 'ענבל' && startsAt(s) > NOW)
    .sort((a, b) => (a.status === 'cancelled' ? 0 : 1) - (b.status === 'cancelled' ? 0 : 1) || +startsAt(a) - +startsAt(b))

export const inbalShiftsThisMonth = (g: State) =>
  g.reports.filter((r) => r.person === 'ענבל' && r.month === 12).length

/* ---------- sample data ---------- */

function seed(): State {
  const S = (kind: Kind, day: number, person: string | null, status: ShiftStatus, extra: Partial<Shift> = {}): Shift => ({
    id: `${kind}-${day}`,
    kind,
    day,
    person,
    status,
    ...extra,
  })
  const R = (id: string, day: number, month: number, kind: Kind, person: string, extra: Partial<Report> = {}): Report => ({
    id,
    day,
    month,
    kind,
    person,
    endTime: kind === 'teens' ? '17:55' : '11:50',
    irrigation: true,
    tools: kind === 'teens' ? { spade: 2, rake: 1 } : { trowel: 1, gloves: 1 },
    tasksDone: 3,
    tasksTotal: 3,
    state: 'new',
    ...extra,
  })
  return {
    v: 2,
    shiftDay: false,
    shifts: [
      S('teens', 13, 'נועה', 'reported', { reportId: 'r3' }),
      S('teens', 14, 'איתי', 'reported', { reportId: 'r1' }),
      S('teens', 15, 'עומר', 'cancelled', { cancelledAt: '08:40' }),
      S('teens', 16, 'שירה', 'confirmed'),
      S('teens', 17, 'יונתן', 'pending'),
      S('volunteers', 13, null, 'open'),
      S('volunteers', 14, 'ענבל', 'reported', { reportId: 'r2' }),
      S('volunteers', 15, null, 'open'),
      S('volunteers', 16, 'ענבל', 'pending'),
      S('volunteers', 17, null, 'open'),
    ],
    tools: [
      { id: 'spade', name: 'אתים', one: 'את', total: 8, ok: 8, out: 0 },
      { id: 'rake', name: 'מגרפות', one: 'מגרפה', total: 6, ok: 6, out: 0 },
      { id: 'shears', name: 'מזמרות', one: 'מזמרה', total: 4, ok: 3, out: 0 },
      { id: 'trowel', name: 'כפות שתילה', one: 'כף שתילה', total: 8, ok: 8, out: 0 },
      { id: 'gloves', name: 'כפפות (זוגות)', one: 'זוג כפפות', total: 20, ok: 20, out: 0 },
      { id: 'can', name: 'מזלפים', one: 'מזלף', total: 5, ok: 5, out: 0 },
    ],
    months: [
      { key: '09', label: 'ספטמבר', short: 'ספט׳', water: 42, seedlingsIn: 40, soil: 10, seedlingsOut: 25, closed: true },
      { key: '10', label: 'אוקטובר', short: 'אוק׳', water: 36, seedlingsIn: 120, soil: 16, seedlingsOut: 70, closed: true },
      { key: '11', label: 'נובמבר', short: 'נוב׳', water: 24, seedlingsIn: 60, soil: 8, seedlingsOut: 45, closed: true },
      { key: '12', label: 'דצמבר (עד 15.12)', short: 'דצמ׳*', water: 11, seedlingsIn: 30, soil: 4, seedlingsOut: 12, closed: false },
    ],
    event: {
      name: 'יום שתילה עם הגן',
      day: 17,
      month: 12,
      hours: '10:00–12:00',
      expected: 22,
      needs: { trowel: 15, gloves: 15, can: 4 },
      inbalJoined: false,
      brings: {},
    },
    reports: [
      R('r1', 14, 12, 'teens', 'איתי', {
        tools: { spade: 2, rake: 1, shears: 1 },
        tasksDone: 4,
        tasksTotal: 4,
        note: 'הידית של המזמרה הגדולה נשברה באמצע העבודה. השארתי אותה ליד דלת המחסן.',
      }),
      R('r2', 14, 12, 'volunteers', 'ענבל'),
      R('r3', 13, 12, 'teens', 'נועה'),
      R('r4', 10, 12, 'teens', 'שירה'),
      R('r5', 9, 12, 'volunteers', 'ענבל'),
      R('r6', 9, 12, 'teens', 'יונתן'),
      R('r7', 8, 12, 'teens', 'עומר'),
      R('r8', 7, 12, 'teens', 'איתי'),
      R('r9', 6, 12, 'teens', 'נועה'),
      R('r10', 3, 12, 'teens', 'שירה'),
      R('r11', 2, 12, 'volunteers', 'ענבל'),
      R('r12', 2, 12, 'teens', 'יונתן'),
      R('r13', 1, 12, 'teens', 'עומר'),
      R('r14', 30, 11, 'teens', 'איתי'),
      R('r15', 30, 11, 'volunteers', 'ענבל'),
      R('r16', 29, 11, 'teens', 'נועה'),
      R('r17', 26, 11, 'teens', 'שירה'),
    ],
    checklists: {
      volunteers: ['להשקות את ערוגות 3 ו-4 החדשות', 'לנכש את ערוגת התבלינים', 'לנעול את המחסן בסוף המשמרת'],
      teens: ['להשקות את הערוגות החדשות', 'לאסוף עלים יבשים לקומפוסט', 'לנעול את המחסן בסוף המשמרת'],
    },
    meter: { value: 1241, date: 'שני 14.12' },
    nextWeek: null,
    inbal: { recurring: false, pushShown: false },
  }
}

/* ---------- the store ---------- */

const KEY = 'garden-notebook-v2'
const listeners = new Set<() => void>()

function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (s?.v === 2) return s
  } catch {
    /* fall through to fresh sample data */
  }
  return seed()
}
let state = load()
syncClock(state)

function set(next: State) {
  state = next
  syncClock(next)
  localStorage.setItem(KEY, JSON.stringify(next))
  listeners.forEach((l) => l())
}

export function useGarden() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}

/** Change a copy of the state; returns the state from before, for "undo". */
export function update(change: (draft: State) => void): State {
  const before = state
  const draft = structuredClone(state)
  change(draft)
  set(draft)
  return before
}
export const restore = (s: State) => set(s)
export const resetSample = () => set(seed())
/** Give back a shift Inbal took: it looks exactly as it did before, so Guy does not see a cancellation by her. */
export function giveBack(s: Shift) {
  if (!s.before) return
  Object.assign(s, s.before)
  delete s.before
  delete s.replacing
}
/** Demo only: move between the day before the shift and the shift itself. */
export const setShiftDay = (on: boolean) =>
  update((d) => {
    d.shiftDay = on
    const own = findShift(d, 'volunteers-16')
    if (on && own.person === 'ענבל' && own.status === 'pending') own.status = 'confirmed'
  })
export const findShift = (g: State, id: string) => g.shifts.find((s) => s.id === id)!
