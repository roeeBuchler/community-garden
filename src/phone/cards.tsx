import { useId } from 'react'
import { Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { dayLabel, HOURS, NOW, relDay, startsAt, TODAY, type Shift } from '../store'
import { BigButton } from './Shell'

const when = (s: Shift) => {
  const rel = relDay(s.day)
  return rel ? `${rel}, ${dayLabel(s.day)}` : dayLabel(s.day)
}

export function UpcomingCard({
  s,
  title,
  onYes,
  onNo,
  onGiveBack,
  onChecklist,
}: {
  s: Shift
  title: string
  onYes?: () => void
  onNo?: () => void
  onGiveBack?: () => void
  onChecklist?: () => void
}) {
  const confirmed = s.status === 'confirmed'
  const today = s.day === TODAY
  const started = startsAt(s) <= NOW
  return (
    <section className={`sheet relative rounded-[22px] p-5`}>
      <p className="text-sm font-semibold text-leaf">{title}</p>
      <h2 className="num mt-1 text-[27px] leading-tight font-bold text-ink">{when(s)}</h2>
      <p className="num mt-0.5 text-[16px] text-pencil">
        {HOURS[s.kind]}, {s.kind === 'volunteers' ? 'משמרת בוקר בגינה' : 'משמרת אחר הצהריים בגינה'}
        {s.replacing && ` (במקום ${s.replacing})`}
      </p>
      {confirmed && (
        <Badge className="mt-3 h-8 gap-1.5 rounded-full bg-sprout px-3 text-[15px] text-leaf-deep">
          <Check className="size-4" /> אישרת הגעה
        </Badge>
      )}
      {confirmed && !today && <p className="mt-2 text-[15px] text-pencil">הצ'קליסט ייפתח כאן ביום המשמרת.</p>}
      <div className={`mt-4 grid gap-3`}>
        {!confirmed && <BigButton onClick={onYes}>מגיעה</BigButton>}
        {confirmed && today && <BigButton onClick={onChecklist}>לצ'קליסט של המשמרת</BigButton>}
        {!started && (
          <BigButton variant="outline" onClick={s.before ? onGiveBack : onNo}>
            {!s.before ? 'לא יכולה להגיע' : s.replacing ? 'ביטול ההחלפה' : 'ביטול ההרשמה'}
          </BigButton>
        )}
      </div>
    </section>
  )
}

export function OpenShiftCard({ s, onTake }: { s: Shift; onTake?: () => void }) {
  const replacing = s.status === 'cancelled'
  return (
    <div className={`sheet relative rounded-[20px] p-4`}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="num text-[17px] font-bold text-ink">{when(s)}</p>
        <p className="num text-[15px] text-pencil">{HOURS[s.kind]}</p>
      </div>
      <p className="mt-0.5 text-[15px] text-pencil">
        {replacing ? 'מישהו ביטל ומחפשים מחליף' : s.kind === 'volunteers' ? 'משמרת בוקר פנויה' : 'משמרת אחר הצהריים פנויה'}
      </p>
      <BigButton variant="outline" className={`mt-3`} onClick={onTake}>
        {replacing ? 'אני מחליפה' : 'אני נרשמת'}
      </BigButton>
    </div>
  )
}

export function TaskRow({ label, checked, onChange }: { label: string; checked: boolean; onChange?: (v: boolean) => void }) {
  const id = useId()
  return (
    <label
      htmlFor={id}
      className={`flex min-h-[58px] cursor-pointer items-center gap-3 px-4 py-2 transition-colors ${checked ? 'text-pencil' : 'text-ink'}`}
    >
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onChange?.(v === true)}
        className="size-7 rounded-lg border-2 border-leaf/50 bg-sheet data-checked:border-leaf data-checked:bg-leaf [&_svg]:!size-5"
      />
      <span className={`flex-1 text-[17px] leading-snug ${checked ? 'line-through decoration-leaf/60 decoration-2' : ''}`}>{label}</span>
    </label>
  )
}
