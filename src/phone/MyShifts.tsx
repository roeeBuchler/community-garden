import { useEffect, useState } from 'react'
import { CalendarCheck, Check, Minus, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Seedling } from '../art'
import { go } from '../route'
import {
  dayLabel,
  eventShortage,
  findShift,
  giveBack,
  inbalUpcoming,
  inputValue,
  NOW,
  openForInbal,
  relDay,
  restore,
  shiftLabel,
  TODAY,
  update,
  useGarden,
  type State,
} from '../store'
import { OpenShiftCard, UpcomingCard } from './cards'
import { BigButton, PhoneHeader, PhoneShell, Sheet } from './Shell'

type Pop =
  | { t: 'confirmed'; id: string }
  | { t: 'ask-cancel'; id: string }
  | { t: 'cancelled'; before: State; label: string }
  | { t: 'took'; before: State; label: string; replacing: boolean }
  | { t: 'event'; before: State }
  | null

const STEP = 'grid size-11 place-items-center rounded-xl bg-sheet text-sun-text shadow-[var(--shadow-tag)] disabled:opacity-35'

export default function MyShifts() {
  const g = useGarden()
  const [pop, setPop] = useState<Pop>(null)
  const mine = inbalUpcoming(g)
  const next = mine[0]
  const open = openForInbal(g).slice(0, 3)
  const { rows, missing } = eventShortage(g)
  const short = rows.filter((r) => r.need > r.have)
  const ev = g.event
  const close = () => setPop(null)

  // The push reminder (not a screen): shown once, like the notification that opens this screen.
  useEffect(() => {
    if (g.inbal.pushShown || !next || next.status !== 'pending') return
    update((d) => {
      d.inbal.pushShown = true
    })
    toast(`תזכורת: ${relDay(next.day) || `ביום ${dayLabel(next.day)}`} יש לך משמרת בגינה`, {
      description: `${shiftLabel(next)}. לחצי כדי לאשר שאת מגיעה.`,
      id: 'push-reminder',
      icon: <Seedling size={20} />,
      duration: 7000,
      action: { label: 'לאישור', onClick: () => document.getElementById('next-shift')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
    })
  }, [g.inbal.pushShown, next])

  return (
    <PhoneShell>
      <PhoneHeader title="שלום ענבל" sub={dayLabel(TODAY)} />

      <div id="next-shift" className="grid gap-4">
        {mine.map((s, i) => (
          <UpcomingCard
            key={s.id}
            s={s}
            title={i ? 'עוד משמרת שלך' : 'המשמרת הקרובה שלך'}
            onYes={() => {
              update((d) => {
                findShift(d, s.id).status = 'confirmed'
              })
              setPop({ t: 'confirmed', id: s.id })
            }}
            onNo={() => setPop({ t: 'ask-cancel', id: s.id })}
            onGiveBack={() => {
              const before = update((d) => giveBack(findShift(d, s.id)))
              toast(s.replacing ? 'ההחלפה בוטלה' : 'ההרשמה בוטלה', {
                description: 'המשמרת חזרה לרשימת המשמרות הפנויות.',
                action: { label: 'ביטול', onClick: () => restore(before) },
              })
            }}
            onChecklist={() => go('/inbal/checklist')}
          />
        ))}
        {!next && (
          <section className="sheet rounded-[22px] p-5">
            <p className="text-sm font-semibold text-leaf">המשמרת הקרובה שלך</p>
            <h2 className="mt-1 text-[22px] font-bold">אין לך משמרות קרובות</h2>
            <p className="mt-1 text-pencil">אפשר להירשם למשמרת פנויה כאן למטה.</p>
          </section>
        )}
      </div>

      <h2 className="mt-8 mb-3 text-[19px] font-bold">משמרות פנויות</h2>
      <div className="grid gap-4">
        {open.length === 0 && <p className="text-pencil">אין כרגע משמרות פנויות. כשמישהו יבטל, תקבלי התראה.</p>}
        {open.map((s) => (
          <OpenShiftCard
            key={s.id}
            s={s}
            onTake={() => {
              const replacing = s.status === 'cancelled'
              const before = update((d) => {
                const x = findShift(d, s.id)
                x.before = { person: x.person, status: x.status, cancelledAt: x.cancelledAt }
                if (replacing) x.replacing = x.person ?? undefined
                x.person = 'ענבל'
                x.status = 'confirmed'
                delete x.cancelledAt
              })
              setPop({ t: 'took', before, label: shiftLabel(s), replacing })
            }}
          />
        ))}
        <div className="flex items-center gap-3 rounded-[18px] bg-sprout-bg px-4 py-3.5">
          <CalendarCheck className="sketch size-6 shrink-0 text-leaf" />
          <Label htmlFor="recurring" className="block flex-1 text-[15px] leading-snug font-normal">
            <span className="block font-semibold">הרשמה קבועה לכל רביעי, 09:00–12:00</span>
            <span className="text-pencil">תשובצי מראש בכל שבוע שגיא פותח.</span>
          </Label>
          <Switch
            id="recurring"
            checked={g.inbal.recurring}
            onCheckedChange={(v) => {
              update((d) => {
                d.inbal.recurring = v
              })
              toast(v ? 'נרשמת קבוע לימי רביעי בבוקר' : 'ההרשמה הקבועה בוטלה')
            }}
            className="data-checked:bg-leaf"
          />
        </div>
      </div>

      <h2 className="mt-8 mb-3 text-[19px] font-bold">אירועים מיוחדים</h2>
      <section className="sheet rounded-[22px] !bg-sun-bg p-5">
        <h3 className="font-hand text-[28px] leading-tight">{ev.name}</h3>
        <p className="num mt-0.5 text-[15px] text-pencil">
          {dayLabel(ev.day, ev.month)}, {ev.hours}, {ev.expected} משתתפים
        </p>
        {missing > 0 && (
          <p className="mt-3 rounded-xl bg-sheet px-3 py-2 text-[15px] font-semibold text-sun-text shadow-[var(--shadow-tag)]">
            חסרים {missing} כלי שתילה, אפשר להביא מהבית
          </p>
        )}
        {missing === 0 && short.length > 0 && (
          <p className="mt-3 rounded-xl bg-sheet px-3 py-2 text-[15px] font-semibold text-leaf-deep shadow-[var(--shadow-tag)]">יש מספיק כלים לכולם</p>
        )}
        {ev.inbalJoined &&
          short.map((r) => {
            const step = (by: number) =>
              update((d) => {
                d.event.brings[r.tool.id] = r.brings + by
              })
            return (
              <div key={r.tool.id} className="mt-3 flex items-center gap-3">
                <span className="flex-1 text-[16px]">{r.tool.name} שאביא מהבית</span>
                <button type="button" aria-label={`עוד ${r.tool.name}`} disabled={!r.missing} onClick={() => step(1)} className={STEP}>
                  <Plus className="size-5" />
                </button>
                <span className="num w-7 text-center text-[20px] font-semibold" aria-live="polite">
                  {r.brings}
                </span>
                <button type="button" aria-label={`פחות ${r.tool.name}`} disabled={!r.brings} onClick={() => step(-1)} className={STEP}>
                  <Minus className="size-5" />
                </button>
              </div>
            )
          })}
        {ev.inbalJoined ? (
          <div className="mt-4 flex items-center justify-between gap-3">
            <Badge className="h-8 gap-1.5 rounded-full bg-sheet px-3 text-[15px] text-leaf-deep">
              <Check className="size-4" /> נרשמת
            </Badge>
            <button
              type="button"
              className="min-h-11 px-2 text-[15px] text-pencil underline underline-offset-4"
              onClick={() => {
                const before = update((d) => {
                  d.event.inbalJoined = false
                  d.event.expected -= 1
                  d.event.brings = {}
                })
                toast('ההרשמה לאירוע בוטלה', { action: { label: 'ביטול', onClick: () => restore(before) } })
              }}
            >
              ביטול ההרשמה
            </button>
          </div>
        ) : (
          <BigButton
            variant="outline"
            className="mt-4 !bg-sheet !text-sun-text !shadow-[inset_0_0_0_2px_var(--color-sun)]"
            onClick={() => {
              const before = update((d) => {
                d.event.inbalJoined = true
                d.event.expected += 1
              })
              setPop({ t: 'event', before })
            }}
          >
            אני מגיעה
          </BigButton>
        )}
      </section>

      {/* ---------- bottom sheets ---------- */}
      <Sheet
        open={pop?.t === 'confirmed'}
        onClose={close}
        title="תודה ענבל, אישרת הגעה"
        text={pop?.t === 'confirmed' ? `${shiftLabel(findShift(g, pop.id))}. גיא רואה שאת מגיעה, ותקבלי תזכורת כמה שעות לפני המשמרת.` : ''}
      />

      <Sheet
        open={pop?.t === 'ask-cancel'}
        onClose={close}
        title={pop?.t === 'ask-cancel' ? `לבטל את המשמרת של יום ${dayLabel(findShift(g, pop.id).day).split(' ')[0]}?` : ''}
        text="בקשת החלפה תישלח ישר למתנדבים הזמינים, בלי לעבור דרך גיא."
      >
        <BigButton
          variant="destructive"
          onClick={() => {
            if (pop?.t !== 'ask-cancel') return
            const s = findShift(g, pop.id)
            const before = update((d) => {
              const x = findShift(d, pop.id)
              x.status = 'cancelled'
              x.cancelledAt = inputValue(NOW).slice(11)
            })
            setPop({ t: 'cancelled', before, label: shiftLabel(s) })
          }}
        >
          כן, לבטל
        </BigButton>
        <BigButton variant="outline" onClick={close}>
          חזרה
        </BigButton>
      </Sheet>

      <Sheet
        open={pop?.t === 'cancelled'}
        onClose={close}
        title="המשמרת בוטלה"
        text="בקשת ההחלפה נשלחה למתנדבים שסימנו שהם זמינים. גיא יקבל עדכון רק אם אף אחד לא יחליף."
      >
        <BigButton onClick={close}>סגירה</BigButton>
        <BigButton
          variant="ghost"
          onClick={() => {
            if (pop?.t === 'cancelled') restore(pop.before)
            close()
          }}
        >
          בעצם אני מגיעה
        </BigButton>
      </Sheet>

      <Sheet
        open={pop?.t === 'took'}
        onClose={close}
        title="המשמרת שלך"
        text={pop?.t === 'took' ? `${pop.label}. גיא קיבל עדכון ש${pop.replacing ? 'את מחליפה' : 'נרשמת'}. אפשר להתחרט בכרטיס המשמרת עד שהיא מתחילה.` : ''}
      >
        <BigButton onClick={close}>סגירה</BigButton>
        <BigButton
          variant="ghost"
          onClick={() => {
            if (pop?.t === 'took') restore(pop.before)
            close()
          }}
        >
          {pop?.t === 'took' && pop.replacing ? 'ביטול ההחלפה' : 'ביטול ההרשמה'}
        </BigButton>
      </Sheet>

      <Sheet
        open={pop?.t === 'event'}
        onClose={close}
        title="נרשמת ליום השתילה"
        text={`${dayLabel(ev.day, ev.month)}, ${ev.hours}, ${ev.name}.${missing > 0 ? ` חסרים ${missing} כלי שתילה. אם יש לך בבית, אפשר לסמן בכרטיס האירוע כמה תביאי.` : ''}`}
      />
    </PhoneShell>
  )
}
