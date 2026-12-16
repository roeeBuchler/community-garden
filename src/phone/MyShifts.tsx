import { useEffect, useState } from 'react'
import { CalendarCheck, Check, HelpCircle } from 'lucide-react'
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
  inbalNext,
  openForInbal,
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

export default function MyShifts() {
  const g = useGarden()
  const [pop, setPop] = useState<Pop>(null)
  const next = inbalNext(g)
  const open = openForInbal(g).slice(0, 3)
  const { missing } = eventShortage(g)
  const ev = g.event
  const close = () => setPop(null)

  // The push reminder (not a screen): shown once, like the notification that opens this screen.
  useEffect(() => {
    if (g.inbal.pushShown || !next || next.status !== 'pending') return
    update((d) => {
      d.inbal.pushShown = true
    })
    toast('תזכורת: מחר יש לך משמרת בגינה', {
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

      <div id="next-shift">
        {next ? (
          <UpcomingCard
            s={next}
            onYes={() => {
              update((d) => {
                findShift(d, next.id).status = 'confirmed'
              })
              setPop({ t: 'confirmed', id: next.id })
            }}
            onNo={() => setPop({ t: 'ask-cancel', id: next.id })}
            onChecklist={() => go('/inbal/checklist')}
          />
        ) : (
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
            חסרים {missing} כלי שתילה – אפשר להביא מהבית
          </p>
        )}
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

      <button type="button" onClick={() => go('/inbal/welcome')} className="mx-auto mt-8 flex min-h-11 items-center gap-2 px-3 text-[15px] text-leaf underline underline-offset-4">
        <HelpCircle className="size-4" /> איך זה עובד
      </button>

      {/* ---------- bottom sheets ---------- */}
      <Sheet
        open={pop?.t === 'confirmed'}
        onClose={close}
        title="תודה ענבל, אישרת הגעה"
        text={pop?.t === 'confirmed' ? `${shiftLabel(findShift(g, pop.id))}. גיא רואה שאת מגיעה, ותקבלי תזכורת כמה שעות לפני המשמרת.` : ''}
      >
        <BigButton onClick={() => go('/inbal/checklist')}>לצ'קליסט של המשמרת</BigButton>
        <BigButton variant="ghost" onClick={close}>
          סגירה
        </BigButton>
      </Sheet>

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
              x.cancelledAt = '09:41'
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
        text={pop?.t === 'took' ? `${pop.label}. גיא קיבל עדכון ש${pop.replacing ? 'את מחליפה' : 'נרשמת'}.` : ''}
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
        text={`${dayLabel(ev.day, ev.month)}, ${ev.hours}, ${ev.name}.${missing > 0 ? ` חסרים ${missing} כלי שתילה, ואם יש לך בבית אפשר להביא.` : ''}`}
      />
    </PhoneShell>
  )
}
