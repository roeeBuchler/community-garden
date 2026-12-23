import { useState } from 'react'
import { ChevronRight, Minus, Plus } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { LeafConfetti, Seedling, TOOL_ICON } from '../art'
import { go } from '../route'
import { dayLabel, findShift, HOURS, inbalShiftsThisMonth, inbalUpcoming, NOW, startsAt, TODAY, update, useGarden } from '../store'
import { TaskRow } from './cards'
import { BigButton, PhoneShell, Sheet } from './Shell'

const ORDINAL = ['הראשונה', 'השנייה', 'השלישית', 'הרביעית', 'החמישית', 'השישית', 'השביעית', 'השמינית', 'התשיעית', 'העשירית']

export default function ShiftChecklist() {
  const g = useGarden()
  const [shiftId] = useState(() => inbalUpcoming(g).find((s) => s.day === TODAY)?.id)
  const shift = shiftId ? findShift(g, shiftId) : undefined
  const tasks = shift ? g.checklists[shift.kind] : []
  const [done, setDone] = useState<boolean[]>(() => tasks.map(() => false))
  const [tools, setTools] = useState<Record<string, number>>({})
  const [noTools, setNoTools] = useState(false)
  const [irrigation, setIrrigation] = useState(false)
  const [note, setNote] = useState('')
  const [finished, setFinished] = useState<number | null>(null)

  const toolsDone = noTools || Object.values(tools).some((n) => n > 0)
  const total = tasks.length + 2
  const checked = done.filter(Boolean).length + Number(toolsDone) + Number(irrigation)
  const started = !!shift && startsAt(shift) <= NOW
  const ready = toolsDone && irrigation && started
  const next = inbalUpcoming(g)[0]

  const back = (
    <button type="button" onClick={() => go('/inbal')} className="-ms-1 flex min-h-11 items-center gap-1 text-[15px] font-semibold text-leaf">
      <ChevronRight className="size-5" /> המשמרות שלי
    </button>
  )

  if (!shift)
    return (
      <PhoneShell>
        {back}
        <h1 className="mt-2 font-hand text-[36px] leading-none">הצ'קליסט של המשמרת</h1>
        <p className="mt-4 text-[17px] text-pencil">
          {next ? `הצ'קליסט ייפתח ביום המשמרת, ${dayLabel(next.day)}.` : "אין לך משמרת היום. הצ'קליסט ייפתח ביום המשמרת הבאה שלך."}
        </p>
      </PhoneShell>
    )

  const submit = () => {
    const count = inbalShiftsThisMonth(g) + 1
    update((d) => {
      const id = `r${Date.now()}`
      d.reports.unshift({
        id,
        day: shift.day,
        month: 12,
        kind: shift.kind,
        person: 'ענבל',
        endTime: shift.kind === 'volunteers' ? '11:55' : '17:55',
        irrigation: true,
        tools: noTools ? {} : tools,
        tasksDone: done.filter(Boolean).length,
        tasksTotal: tasks.length,
        note: note.trim() || undefined,
        state: 'new',
      })
      const x = findShift(d, shift.id)
      x.status = 'reported'
      x.reportId = id
    })
    setFinished(count)
  }

  return (
    <PhoneShell>
      {back}
      <h1 className="mt-1 font-hand text-[36px] leading-none">הצ'קליסט של המשמרת</h1>
      <p className="num mt-1 text-[15px] text-pencil">
        {dayLabel(shift.day)}, {HOURS[shift.kind]}
      </p>

      <div className="sticky top-0 z-10 -mx-4 mt-3 bg-paper/90 px-4 py-2.5 backdrop-blur-sm" aria-live="polite">
        <p className="num mb-1.5 text-[14px] font-semibold text-leaf-deep">
          {checked} מתוך {total} סומנו
        </p>
        <Progress value={(checked / total) * 100} className="h-2.5 bg-sprout" aria-label="התקדמות הצ'קליסט" />
      </div>

      <section className="sheet mt-3 divide-y divide-dashed divide-border overflow-hidden rounded-[22px]">
        {tasks.map((t, i) => (
          <TaskRow key={t} label={t} checked={done[i]} onChange={(v) => setDone(done.map((x, j) => (j === i ? v : x)))} />
        ))}
      </section>

      {/* Common region: the required items sit together on their own green patch. */}
      <section className="mt-6 rounded-[22px] bg-sprout-bg p-3" aria-labelledby="required">
        <h2 id="required" className="px-2 pt-1 pb-2 text-[17px] font-bold text-leaf-deep">
          חובה לפני סיום
        </h2>
        <div className="sheet rounded-[18px] p-4">
          <p className="text-[17px] font-semibold">אילו כלים החזרתי למחסן</p>
          <ul className="mt-2 grid gap-1">
            {g.tools.map((t) => {
              const Icon = TOOL_ICON[t.id] ?? Seedling
              const n = tools[t.id] ?? 0
              const step = (by: number) => {
                setTools((prev) => ({ ...prev, [t.id]: Math.max(0, Math.min(t.total, (prev[t.id] ?? 0) + by)) }))
                setNoTools(false)
              }
              return (
                <li key={t.id} className="flex items-center gap-3 py-1">
                  <Icon size={22} className="shrink-0 text-leaf" />
                  <span className={`flex-1 text-[16px] ${n ? 'font-semibold' : 'text-pencil'}`}>{t.name}</span>
                  <button type="button" aria-label={`עוד ${t.name}`} onClick={() => step(1)} className="grid size-11 place-items-center rounded-xl bg-sprout text-leaf-deep">
                    <Plus className="size-5" />
                  </button>
                  <span className="num w-7 text-center text-[20px] font-semibold" aria-live="polite">
                    {n}
                  </span>
                  <button type="button" aria-label={`פחות ${t.name}`} disabled={!n} onClick={() => step(-1)} className="grid size-11 place-items-center rounded-xl bg-sprout text-leaf-deep disabled:opacity-35">
                    <Minus className="size-5" />
                  </button>
                </li>
              )
            })}
          </ul>
          <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 border-t border-dashed pt-2 text-[16px] text-pencil">
            <Checkbox
              checked={noTools}
              onCheckedChange={(v) => {
                setNoTools(v === true)
                if (v === true) setTools({})
              }}
              className="size-6 rounded-md border-2 border-leaf/50 data-checked:border-leaf data-checked:bg-leaf"
            />
            לא לקחתי כלים מהמחסן
          </label>
        </div>
        <div className="sheet mt-3 overflow-hidden rounded-[18px]">
          <TaskRow label="סגרתי את ההשקיה הידנית" checked={irrigation} onChange={setIrrigation} />
        </div>
      </section>

      <Textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="משהו שגיא צריך לדעת? (לא חובה)"
        className="sheet mt-6 min-h-24 rounded-[18px] border-0 p-4 text-[16px]"
        aria-label="הערה לגיא"
      />

      <div className="sticky bottom-0 -mx-4 mt-6 bg-gradient-to-t from-paper via-paper/95 to-transparent px-4 pt-6 pb-3">
        <BigButton disabled={!ready} onClick={submit}>
          סיום משמרת ושליחת דיווח לגיא
        </BigButton>
        {!ready && <p className="mt-2 text-center text-[13px] text-pencil">{started ? 'הכפתור נפתח רק אחרי סימון סעיפי החובה' : `אפשר לסיים את המשמרת רק אחרי שהיא מתחילה, ב-${HOURS[shift.kind].slice(0, 5)}`}</p>}
      </div>

      {finished !== null && finished >= 4 && <LeafConfetti />}
      <Sheet
        open={finished !== null}
        onClose={() => go('/inbal')}
        title="המשמרת הסתיימה"
        text={`הדיווח נשלח לגיא, כולל הכלים שהוחזרו למחסן. זו המשמרת ${ORDINAL[(finished ?? 1) - 1] ?? ''} שלך החודש.`}
        art={
          finished !== null &&
          finished >= 4 && (
            <div className="mb-3 flex items-center gap-4 rounded-2xl bg-sprout-bg p-3">
              <div className="stamp grid size-20 shrink-0 place-items-center rounded-full border-[3px] border-dashed border-leaf bg-sheet text-leaf">
                <Seedling size={40} />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-leaf">קיבלת תג</p>
                <p className="font-hand text-[30px] leading-none text-leaf-deep">ידיים ירוקות</p>
                <p className="mt-1 text-[14px] text-pencil">{finished} משמרות בחודש אחד. תודה ענבל!</p>
              </div>
            </div>
          )
        }
      >
        <BigButton onClick={() => go('/inbal')}>חזרה למשמרות שלי</BigButton>
      </Sheet>
    </PhoneShell>
  )
}
