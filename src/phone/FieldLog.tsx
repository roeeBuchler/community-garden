import { useId, useRef, useState } from 'react'
import { Camera, ImagePlus, Minus, Plus, X } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { parseCount } from '../parse'
import { go } from '../route'
import { dayLabel, TODAY, update, useGarden } from '../store'
import { BigButton, PhoneHeader, PhoneShell, Sheet } from './Shell'

export default function FieldLog() {
  const g = useGarden()
  const [meter, setMeter] = useState('')
  const [tried, setTried] = useState(false)
  const [inCount, setIn] = useState(0)
  const [inNote, setInNote] = useState('')
  const [outCount, setOut] = useState(0)
  const [outNote, setOutNote] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [pickPhoto, setPickPhoto] = useState(false)
  const [saved, setSaved] = useState(false)
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const meterId = useId()

  const reading = parseCount(meter)
  const last = g.meter.value
  // The error stays next to the field until it is fixed (N15).
  const meterError =
    reading === null
      ? tried
        ? 'חסרה קריאת מונה. מקלידים את המספר שמופיע במונה המים.'
        : ''
      : reading < last
        ? `הקריאה נמוכה מהקריאה הקודמת (${last.toLocaleString('en-US')} מ״ק). כדאי לבדוק שוב את המספר במונה.`
        : ''

  const onPhoto = (f?: File) => {
    if (f) setPhoto(URL.createObjectURL(f))
    setPickPhoto(false)
  }

  const save = () => {
    setTried(true)
    if (reading === null || reading < last) return document.getElementById(meterId)?.focus()
    update((d) => {
      const month = d.months.find((m) => !m.closed)!
      month.water += reading - d.meter.value
      month.seedlingsIn += inCount
      month.seedlingsOut += outCount
      d.meter = { value: reading, date: dayLabel(TODAY) }
    })
    setSaved(true)
    setMeter('')
    setTried(false)
    setIn(0)
    setOut(0)
    setInNote('')
    setOutNote('')
    setPhoto(null)
  }

  return (
    <PhoneShell>
      <PhoneHeader title="תיעוד בסיבוב בגינה" sub={dayLabel(TODAY)} />

      <div className="grid gap-4">
        <Card className="gap-2 px-5 py-5">
          <label htmlFor={meterId} className="text-[17px] font-bold">
            מונה המים
          </label>
          <div
            className={`flex items-baseline gap-2 rounded-2xl bg-muted px-4 py-2 shadow-[inset_0_0_0_2px_var(--color-leaf)] ${meterError ? '!shadow-[inset_0_0_0_2px_var(--color-frost)] bg-frost-bg' : ''}`}
          >
            <Input
              id={meterId}
              value={meter}
              onChange={(e) => setMeter(e.target.value)}
              inputMode="numeric"
              placeholder={`${last.toLocaleString('en-US')}`}
              aria-invalid={!!meterError}
              aria-describedby={`${meterId}-hint`}
              className="num h-14 flex-1 border-0 bg-transparent p-0 text-[40px] font-bold shadow-none focus-visible:ring-0 md:text-[40px]"
            />
            <span className="text-[17px] text-pencil">מ״ק</span>
          </div>
          {meterError && (
            <p role="alert" className="text-[15px] font-semibold text-frost">
              {meterError}
            </p>
          )}
          <p id={`${meterId}-hint`} className="num text-[15px] text-pencil">
            קריאה קודמת: {last.toLocaleString('en-US')} מ״ק ({g.meter.date})
            <br />
            <span className="text-[13px]">אפשר להקליד עם נקודה, פסיק או רווח בין הספרות</span>
          </p>
        </Card>

        <Counter label="שתילים שהגיעו" value={inCount} onChange={setIn} note={inNote} onNote={setInNote} notePlaceholder="למשל: חסה ופטרוזיליה, מהמשתלה" />
        <Counter label="שתילים שיצאו" value={outCount} onChange={setOut} note={outNote} onNote={setOutNote} notePlaceholder="למשל: לגן, ליום השתילה" />

        {photo ? (
          <div className="sheet relative overflow-hidden rounded-[20px]">
            <img src={photo} alt="התמונה שצורפה" className="h-44 w-full object-cover" />
            <button type="button" onClick={() => setPhoto(null)} aria-label="הסרת התמונה" className="absolute top-2 left-2 grid size-11 place-items-center rounded-full bg-ink/70 text-white">
              <X className="size-5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPickPhoto(true)}
            className="flex h-[58px] items-center justify-center gap-2 rounded-[20px] bg-sheet/60 text-[16px] text-pencil shadow-[inset_0_0_0_2px_var(--color-border)]"
          >
            <Camera className="sketch size-5" /> צירוף תמונה (לא חובה)
          </button>
        )}
      </div>

      <div className="sticky bottom-0 -mx-4 mt-6 bg-gradient-to-t from-paper via-paper/95 to-transparent px-4 pt-6 pb-3">
        <BigButton onClick={save}>שמירה</BigButton>
      </div>

      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />
      <input ref={gallery} type="file" accept="image/*" hidden onChange={(e) => onPhoto(e.target.files?.[0])} />

      <Sheet open={pickPhoto} onClose={() => setPickPhoto(false)} title="צירוף תמונה" text="תמונה של המונה או של השתילים עוזרת לבדוק את הנתונים אחר כך.">
        <BigButton onClick={() => camera.current?.click()}>
          <Camera className="size-5" /> צילום
        </BigButton>
        <BigButton variant="outline" onClick={() => gallery.current?.click()}>
          <ImagePlus className="size-5" /> בחירה מהגלריה
        </BigButton>
        <BigButton variant="ghost" onClick={() => setPickPhoto(false)}>
          ביטול
        </BigButton>
      </Sheet>

      <Sheet open={saved} onClose={() => setSaved(false)} title="הנתונים נשמרו" text="מונה המים והשתילים נשמרו, והם כבר מופיעים בנתוני הגינה במחשב.">
        <BigButton onClick={() => go('/guy/data')}>לנתוני הגינה</BigButton>
        <BigButton variant="ghost" onClick={() => setSaved(false)}>
          סגירה
        </BigButton>
      </Sheet>
    </PhoneShell>
  )
}

function Counter({
  label,
  value,
  onChange,
  note,
  onNote,
  notePlaceholder,
}: {
  label: string
  value: number
  onChange: (n: number) => void
  note: string
  onNote: (s: string) => void
  notePlaceholder: string
}) {
  const id = useId()
  return (
    <Card className="gap-3 px-5 py-5">
      <label htmlFor={id} className="text-[17px] font-bold">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onChange(value + 1)} aria-label={`עוד ${label}`} className="grid size-[54px] place-items-center rounded-2xl bg-sprout text-leaf-deep">
          <Plus className="size-6" />
        </button>
        <Input
          id={id}
          value={String(value)}
          onChange={(e) => onChange(parseCount(e.target.value) ?? 0)}
          inputMode="numeric"
          className="num h-[54px] flex-1 border-0 bg-transparent text-center text-[36px] font-bold shadow-none focus-visible:ring-2 md:text-[36px]"
        />
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={!value}
          aria-label={`פחות ${label}`}
          className="grid size-[54px] place-items-center rounded-2xl bg-sprout text-leaf-deep disabled:opacity-35"
        >
          <Minus className="size-6" />
        </button>
      </div>
      <Input value={note} onChange={(e) => onNote(e.target.value)} placeholder={notePlaceholder} aria-label={`פירוט: ${label}`} className="h-11 rounded-xl border-0 bg-muted text-[15px]" />
    </Card>
  )
}
