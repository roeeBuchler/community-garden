import { useEffect, useState, type ReactNode } from 'react'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'
import { IllustrationCalendar, IllustrationClipboard, IllustrationHandover } from '../art'
import { go } from '../route'
import { update, type Shift } from '../store'
import { OpenShiftCard, TaskRow, UpcomingCard } from './cards'
import { BigButton, PhoneShell } from './Shell'

// The examples are the real cards from 2.1 and 2.2, filled with the sample shift.
const upcoming: Shift = { id: 'demo-1', kind: 'volunteers', day: 16, person: 'ענבל', status: 'pending' }
const swap: Shift = { id: 'demo-2', kind: 'teens', day: 15, person: 'עומר', status: 'cancelled' }

const SLIDES: { title: string; text: string; art: ReactNode; example: ReactNode }[] = [
  {
    title: 'המשמרות שלך במקום אחד',
    text: 'המשמרת הקרובה תמיד למעלה. מאשרים הגעה בלחיצה אחת, וגיא רואה את זה מיד.',
    art: <IllustrationCalendar className="sketch h-full w-full" />,
    example: <UpcomingCard s={upcoming} demo />,
  },
  {
    title: 'לא מסתדר? לא צריך להתקשר',
    text: 'ביטול שולח בקשת החלפה למתנדבים הזמינים. מי שפנוי לוקח את המשמרת בלחיצה, בלי לעבור דרך גיא.',
    art: <IllustrationHandover className="sketch h-full w-full" />,
    example: <OpenShiftCard s={swap} demo />,
  },
  {
    title: "בסוף המשמרת, צ'קליסט קצר",
    text: 'מסמנים מה נעשה ואילו כלים חזרו למחסן. הדיווח מגיע לגיא, ואת צוברת משמרות לתגים.',
    art: <IllustrationClipboard className="sketch h-full w-full" />,
    example: (
      <div className="sheet relative divide-y divide-dashed divide-border overflow-hidden rounded-[22px]" aria-hidden>
        <span className="absolute top-1 right-4 z-10 rotate-[3deg] rounded-md bg-sun-bg px-2 py-0.5 text-xs font-semibold text-sun-text shadow-[var(--shadow-tag)]">דוגמה</span>
        <TaskRow demo label="להשקות את ערוגות 3 ו-4 החדשות" checked />
        <TaskRow demo label="לנכש את ערוגת התבלינים" checked />
        <TaskRow demo label="לנעול את המחסן בסוף המשמרת" checked={false} />
      </div>
    ),
  },
]

export default function Onboarding() {
  const [api, setApi] = useState<CarouselApi>()
  const [index, setIndex] = useState(0)
  const last = index === SLIDES.length - 1

  useEffect(() => {
    if (!api) return
    const onSelect = () => setIndex(api.selectedScrollSnap())
    api.on('select', onSelect)
    return () => {
      api.off('select', onSelect)
    }
  }, [api])

  const finish = () => {
    update((d) => {
      d.inbal.onboarded = true
    })
    go('/inbal')
  }

  return (
    <PhoneShell>
      <div className="flex justify-start">
        <button type="button" onClick={finish} className="min-h-11 px-1 text-[16px] font-semibold text-leaf">
          דילוג
        </button>
      </div>

      <Carousel setApi={setApi} opts={{ direction: 'rtl' }} className="mt-1 flex-1" aria-label="הדרכה ראשונה">
        <CarouselContent>
          {SLIDES.map((s, i) => (
            <CarouselItem key={s.title} aria-label={`${i + 1} מתוך ${SLIDES.length}`}>
              <div className="relative rounded-[28px] bg-sprout-bg px-5 pt-24 pb-7">
                {/* A small drawing in the margin, like a sticker on the page */}
                <div className="absolute top-1 left-2 z-10 h-[96px] w-[104px] -rotate-6 drop-shadow-[0_6px_6px_rgb(92_70_30/.18)]">{s.art}</div>
                {s.example}
              </div>
              <h2 className="mt-7 font-hand text-[34px] leading-tight text-ink">{s.title}</h2>
              <p className="mt-2 text-[17px] leading-relaxed text-pencil">{s.text}</p>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div className="mt-6 flex justify-center gap-2" role="tablist" aria-label="מסכי ההדרכה">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`מסך ${i + 1}: ${s.title}`}
            onClick={() => api?.scrollTo(i)}
            className="grid h-11 w-8 place-items-center"
          >
            <span className={`block h-2 rounded-full transition-all duration-300 ${i === index ? 'w-7 bg-leaf' : 'w-2 bg-leaf-light/60'}`} />
          </button>
        ))}
      </div>
      <BigButton className="mt-3" onClick={() => (last ? finish() : api?.scrollNext())}>
        {last ? 'בואי נתחיל' : 'הבא'}
      </BigButton>
    </PhoneShell>
  )
}
