import { useState, type CSSProperties } from 'react'
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from '@mui/material'
import { CalendarClock, TriangleAlert } from 'lucide-react'
import { go } from '../route'
import {
  AVAILABLE,
  dayLabel,
  eventShortage,
  findShift,
  formatDateTime,
  gx,
  HOURS,
  KIND_LABEL,
  inputValue,
  NOW,
  PEOPLE,
  shiftLabel,
  startsAt,
  statusText,
  TODAY,
  update,
  useGarden,
  WEEK,
  type Kind,
  type NextWeek,
  type Shift,
  type State,
} from '../store'
import { PageHead, Sheet, useSnack } from './ui'

type Look = { bg: string; strip: string; text: string }
const LOOK: Record<string, Look> = {
  confirmed: { bg: 'var(--color-sprout)', strip: 'var(--color-leaf)', text: 'var(--color-leaf-deep)' },
  reported: { bg: 'var(--color-sprout)', strip: 'var(--color-leaf)', text: 'var(--color-leaf-deep)' },
  pending: { bg: 'var(--color-stone-bg)', strip: 'var(--color-stone)', text: 'var(--color-pencil)' },
  cancelled: { bg: 'var(--color-frost-bg)', strip: 'var(--color-frost)', text: 'var(--color-frost)' },
  event: { bg: 'var(--color-sun-bg)', strip: 'var(--color-sun)', text: 'var(--color-sun-text)' },
}

type Dlg =
  | { t: 'cell'; id: string }
  | { t: 'assign'; id?: string }
  | { t: 'remove'; id: string }
  | { t: 'wizard'; editOnly?: boolean }
  | { t: 'opened' }
  | null

const ROWS: { kind: Kind; title: string; sub: string }[] = [
  { kind: 'teens', title: 'משמרות נערים', sub: `אחרי בית הספר, ${HOURS.teens}` },
  { kind: 'volunteers', title: 'משמרות מתנדבים', sub: `בוקר, ${HOURS.volunteers}` },
]

export default function Board() {
  const g = useGarden()
  const [dlg, setDlg] = useState<Dlg>(null)
  const [snack, show] = useSnack()
  const close = () => setDlg(null)
  const cancelled = g.shifts.filter((s) => s.status === 'cancelled' && startsAt(s) > NOW)
  const { missing } = eventShortage(g)

  const openCell = (s: Shift) => {
    if (s.status === 'reported') return go(`/guy/reports?open=${s.reportId}`)
    if (s.status === 'open') return startsAt(s) > NOW && setDlg({ t: 'assign', id: s.id })
    setDlg({ t: 'cell', id: s.id })
  }

  return (
    <>
      <PageHead
        title="לוח השיבוץ השבועי"
        sub={`שבוע 13–17 בדצמבר 2026, היום: ${dayLabel(TODAY)}`}
        actions={
          g.nextWeek ? (
            <>
              <Chip
                icon={<CalendarClock size={16} />}
                label={`ההרשמה לשבוע 20–24.12 פתוחה עד ${formatDateTime(g.nextWeek.close)}`}
                sx={{ bgcolor: 'var(--color-sprout)', color: 'primary.dark', height: 36, px: 0.5 }}
              />
              <Button onClick={() => setDlg({ t: 'wizard', editOnly: true })}>שינוי מועד הסגירה</Button>
            </>
          ) : (
            <Button variant="contained" size="large" onClick={() => setDlg({ t: 'wizard' })}>
              פתיחת השיבוצים לשבוע הבא (20–24.12)
            </Button>
          )
        }
      />

      {cancelled.length > 0 && (
        <Box
          role="alert"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            bgcolor: 'var(--color-frost-bg)',
            color: 'var(--color-frost)',
            borderRadius: '16px',
            p: 2,
            pl: 2.5,
            mb: 3,
            boxShadow: 'var(--shadow-tag), inset -4px 0 0 var(--color-frost)',
          }}
        >
          <TriangleAlert size={22} className="sketch" style={{ flexShrink: 0 }} />
          <Typography sx={{ flex: 1, fontWeight: 500 }}>
            {cancelled.map((s) => (
              <span key={s.id} style={{ display: 'block' }}>
                משמרת בוטלה ואין לה מחליף: {shiftLabel(s)}. {s.person} {gx(s.person, 'ביטל', 'ביטלה')}
                {s.cancelledAt ? ` ב-${s.cancelledAt}` : ''}, בקשת ההחלפה נשלחה {s.kind === 'teens' ? 'לנערים הזמינים' : 'למתנדבים הזמינים'} ואף אחד עוד לא לקח אותה.
              </span>
            ))}
          </Typography>
          <Button variant="contained" onClick={() => setDlg({ t: 'assign', id: cancelled[0].id })} sx={{ flexShrink: 0 }}>
            שיבוץ ידני
          </Button>
        </Box>
      )}

      <Sheet sx={{ p: { xs: 1.5, md: 2 }, overflowX: 'auto' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '168px repeat(5, minmax(148px, 1fr))', minWidth: 920 }} role="table" aria-label="לוח השיבוץ השבועי">
          <HeadCell>סוג משמרת</HeadCell>
          {WEEK.map((d) => (
            <HeadCell key={d} today={d === TODAY}>
              {dayLabel(d)}
              {d === TODAY && ' (היום)'}
            </HeadCell>
          ))}

          {ROWS.map((row, r) => (
            <Row key={row.kind}>
              <RowTitle title={row.title} sub={row.sub} />
              {WEEK.map((d, c) => {
                const s = g.shifts.find((x) => x.kind === row.kind && x.day === d)!
                return (
                  <Slot key={d} today={d === TODAY}>
                    <BoardCell s={s} i={c * 3 + r} onClick={() => openCell(s)} />
                  </Slot>
                )
              })}
            </Row>
          ))}

          <Row last>
            <RowTitle title="אירועים מיוחדים" sub="לפי תיאום" />
            {WEEK.map((d, c) => (
              <Slot key={d} today={d === TODAY}>
                {g.event.day === d && g.event.month === 12 && (
                  <Tag look={LOOK.event} i={c * 3 + 2} onClick={() => go('/guy/data')} label={`${g.event.name}, ${g.event.hours}`}>
                    <Typography sx={{ fontWeight: 700 }}>{g.event.name}</Typography>
                    <Typography className="num" sx={{ fontSize: 14, color: LOOK.event.text }}>
                      {g.event.hours}
                    </Typography>
                    {missing > 0 && <Typography sx={{ fontSize: 14, color: LOOK.event.text }}>חסרים {missing} כלי שתילה</Typography>}
                  </Tag>
                )}
              </Slot>
            ))}
          </Row>
        </Box>
      </Sheet>

      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'center', mt: 2.5, fontSize: 14, color: 'text.secondary' }}>
        <b style={{ color: 'var(--color-ink)' }}>צבע המשבצת:</b>
        {[
          ['אישר / הגיע', LOOK.confirmed],
          ['טרם אישר', LOOK.pending],
          ['בוטל ואין מחליף – צריך להתערב', LOOK.cancelled],
          ['אירוע מיוחד', LOOK.event],
        ].map(([label, look]) => (
          <Box key={label as string} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 18, height: 14, borderRadius: '4px', bgcolor: (look as Look).bg, boxShadow: `inset -3px 0 0 ${(look as Look).strip}` }} />
            {label as string}
          </Box>
        ))}
      </Box>
      <Typography sx={{ mt: 1.5, fontSize: 14, color: 'text.secondary' }}>
        רק מנהל הגינה יכול לשנות או למחוק שיבוץ של מישהו אחר. נערים ומתנדבים נרשמים ומבטלים רק את עצמם.
      </Typography>

      {dlg?.t === 'cell' && (
        <CellDialog
          s={findShift(g, dlg.id)}
          onClose={close}
          onAssign={() => setDlg({ t: 'assign', id: dlg.id })}
          onRemove={() => setDlg({ t: 'remove', id: dlg.id })}
          onReminder={(name) => {
            close()
            show(`התזכורת נשלחה ל${name}. ${gx(name, 'תקבל עדכון כשהוא יאשר או יבטל.', 'תקבל עדכון כשהיא תאשר או תבטל.')}`)
          }}
        />
      )}
      {dlg?.t === 'assign' && (
        <AssignDialog
          shiftId={dlg.id}
          onClose={close}
          onDone={(msg, before) => {
            close()
            show(msg, before)
          }}
        />
      )}
      {dlg?.t === 'remove' && (
        <RemoveDialog
          s={findShift(g, dlg.id)}
          onClose={close}
          onDone={(msg, before) => {
            close()
            show(msg, before)
          }}
        />
      )}
      {dlg?.t === 'wizard' && (
        <Wizard
          editOnly={dlg.editOnly}
          onClose={close}
          onOpened={() => setDlg({ t: 'opened' })}
          onSaved={(msg, before) => {
            close()
            show(msg, before)
          }}
        />
      )}
      {dlg?.t === 'opened' && g.nextWeek && (
        <Dialog open onClose={close} maxWidth="xs" fullWidth>
          <DialogTitle>השיבוצים לשבוע 20–24.12 נפתחו</DialogTitle>
          <DialogContent>
            <DialogContentText>
              הנערים והמתנדבים קיבלו התראה. ההרשמה נסגרת ביום {formatDateTime(g.nextWeek.close)}, ומשמרת שתישאר פנויה תסומן לך בלוח.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button variant="contained" onClick={close}>
              סגירה
            </Button>
          </DialogActions>
        </Dialog>
      )}
      {snack}
    </>
  )
}

/* ---------- grid pieces ---------- */

function HeadCell({ children, today }: { children: React.ReactNode; today?: boolean }) {
  return (
    <Box
      role="columnheader"
      sx={{
        px: 1.5,
        py: 1.5,
        fontWeight: today ? 700 : 500,
        color: today ? 'primary.main' : 'text.secondary',
        bgcolor: today ? 'var(--color-sprout-bg)' : 'transparent',
        borderRadius: '12px 12px 0 0',
        fontSize: 15,
      }}
    >
      {children}
    </Box>
  )
}

function Row({ children, last }: { children: React.ReactNode; last?: boolean }) {
  return (
    <Box role="row" sx={{ display: 'contents', '& > *': { borderTop: '1px dashed #E3D8BC' }, ...(last && { '& > *': { borderTop: '1px dashed #E3D8BC', minHeight: 112 } }) }}>
      {children}
    </Box>
  )
}

function RowTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <Box role="rowheader" sx={{ px: 1.5, py: 2 }}>
      <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
      <Typography className="num" sx={{ fontSize: 14, color: 'text.secondary' }}>
        {sub}
      </Typography>
    </Box>
  )
}

function Slot({ children, today }: { children?: React.ReactNode; today?: boolean }) {
  return (
    <Box role="cell" sx={{ p: 0.75, minHeight: 112, bgcolor: today ? 'var(--color-sprout-bg)' : 'transparent' }}>
      {children}
    </Box>
  )
}

function Tag({ look, i, onClick, label, children }: { look: Look; i: number; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      aria-label={label}
      className="rise"
      style={{ '--i': i } as CSSProperties}
      sx={{
        width: '100%',
        height: '100%',
        minHeight: 100,
        textAlign: 'start',
        display: 'flex',
        flexDirection: 'column',
        gap: 0.25,
        p: 1.5,
        pl: 2,
        borderRadius: '10px',
        bgcolor: look.bg,
        boxShadow: `var(--shadow-tag), inset -4px 0 0 ${look.strip}`,
        cursor: 'pointer',
        transition: 'transform .15s, box-shadow .15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 10px 18px -10px rgb(92 70 30 / .55), inset -4px 0 0 ${look.strip}` },
      }}
    >
      {children}
    </Box>
  )
}

function BoardCell({ s, i, onClick }: { s: Shift; i: number; onClick: () => void }) {
  if (s.status === 'open') {
    const future = startsAt(s) > NOW
    return (
      <Box
        component={future ? 'button' : 'div'}
        type={future ? 'button' : undefined}
        onClick={future ? onClick : undefined}
        aria-label={future ? `${shiftLabel(s)}, פנוי. שיבוץ ידני` : undefined}
        className="rise"
        style={{ '--i': i } as CSSProperties}
        sx={{
          width: '100%',
          height: '100%',
          minHeight: 100,
          textAlign: 'start',
          p: 1.5,
          borderRadius: '10px',
          color: 'text.secondary',
          fontSize: 14,
          ...(future && {
            cursor: 'pointer',
            '&:hover, &:focus-visible': { bgcolor: 'rgb(255 251 241 / .8)', color: 'primary.main' },
            '&:hover .add, &:focus-visible .add': { opacity: 1 },
          }),
        }}
      >
        פנוי
        {future && (
          <Box className="add" sx={{ opacity: 0, fontWeight: 600, mt: 0.5, transition: 'opacity .15s' }}>
            + שיבוץ
          </Box>
        )}
      </Box>
    )
  }
  const look = LOOK[s.status]
  return (
    <Tag look={look} i={i} onClick={onClick} label={`${shiftLabel(s)}, ${s.person}, ${statusText(s)}`}>
      <Typography sx={{ fontWeight: 700 }}>{s.person}</Typography>
      <Typography sx={{ fontSize: 14, color: look.text }}>{statusText(s)}</Typography>
    </Tag>
  )
}

/* ---------- dialogs ---------- */

type Done = (msg: string, before: State) => void

function CellDialog({ s, onClose, onAssign, onRemove, onReminder }: { s: Shift; onClose: () => void; onAssign: () => void; onRemove: () => void; onReminder: (name: string) => void }) {
  const p = s.person!
  const removable = s.status === 'pending' || s.status === 'confirmed'
  const content =
    s.status === 'cancelled'
      ? {
          title: `המשמרת של ${p} פנויה`,
          text: `${p} ${gx(p, 'ביטל', 'ביטלה')} את משמרת ${shiftLabel(s)}. בקשת החלפה נשלחה ל${s.kind === 'teens' ? 'נערים הזמינים' : 'מתנדבים הזמינים'}, ועדיין אף אחד לא לקח אותה.`,
        }
      : s.status === 'pending'
        ? {
            title: `${p} עוד לא ${gx(p, 'אישר', 'אישרה')} הגעה`,
            text: `${shiftLabel(s)}. אפשר לשלוח ${gx(p, 'לו', 'לה')} תזכורת, ואם ${gx(p, 'לא יאשר', 'לא תאשר')} עד הבוקר המשמרת תיפתח ל${s.kind === 'teens' ? 'נערים אחרים' : 'מתנדבים אחרים'}.`,
          }
        : {
            title: `${p} ${s.replacing ? gx(p, 'מחליף את', 'מחליפה את') + ' ' + s.replacing : gx(p, 'אישר הגעה', 'אישרה הגעה')}`,
            text: `${shiftLabel(s)}. הדיווח ${gx(p, 'שלו', 'שלה')} יופיע בדיווחי המשמרות בסוף המשמרת.`,
          }
  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{content.title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{content.text}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
        {removable && (
          <Button color="error" onClick={onRemove} sx={{ mr: 'auto' }}>
            הסרה מהשיבוץ
          </Button>
        )}
        <Button variant={s.status === 'confirmed' ? 'contained' : 'outlined'} onClick={onClose}>
          סגירה
        </Button>
        {s.status === 'cancelled' && (
          <Button variant="contained" onClick={onAssign}>
            שיבוץ ידני
          </Button>
        )}
        {s.status === 'pending' && (
          <Button variant="contained" onClick={() => onReminder(p)}>
            שליחת תזכורת
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

function AssignDialog({ shiftId, onClose, onDone }: { shiftId?: string; onClose: () => void; onDone: Done }) {
  const g = useGarden()
  const slots = g.shifts.filter((s) => (s.status === 'open' || s.status === 'cancelled') && startsAt(s) > NOW)
  const [slot, setSlot] = useState(shiftId ?? slots[0]?.id ?? '')
  const [person, setPerson] = useState<string | null>(null)
  const s = slots.find((x) => x.id === slot)
  const avail = s ? AVAILABLE[s.kind].filter((n) => n !== s.person) : []
  const names = PEOPLE.map((p) => p.name)
    .filter((n) => n !== s?.person)
    .sort((a, b) => Number(avail.includes(b)) - Number(avail.includes(a)))

  const save = () => {
    if (!s || !person) return
    const before = update((d) => {
      const x = findShift(d, s.id)
      if (x.status === 'cancelled') x.replacing = x.person ?? undefined
      x.person = person
      delete x.before
      x.status = 'pending'
      delete x.cancelledAt
    })
    onDone(`${person} ${gx(person, 'שובץ', 'שובצה')} למשמרת ${shiftLabel(s)}. ${gx(person, 'הוא קיבל', 'היא קיבלה')} התראה, והמשמרת כבר לא מסומנת כפנויה.`, before)
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>שיבוץ ידני למשמרת פנויה</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2.5, pt: '8px !important' }}>
        <TextField select label="משמרת" value={slot} onChange={(e) => setSlot(e.target.value)}>
          {slots.map((x) => (
            <MenuItem key={x.id} value={x.id}>
              {KIND_LABEL[x.kind]}, {shiftLabel(x)}
              {x.status === 'cancelled' && ` (${x.person} ${gx(x.person, 'ביטל', 'ביטלה')})`}
            </MenuItem>
          ))}
        </TextField>
        <Autocomplete
          options={names}
          groupBy={(n) => (avail.includes(n) ? 'סימנו שהם זמינים' : 'כל הנערים והמתנדבים')}
          value={person}
          onChange={(_, v) => setPerson(v)}
          noOptionsText="אין שם כזה ברשימה"
          renderInput={(params) => <TextField {...params} label="מי ישובץ?" helperText="בוחרים מהרשימה. אפשר להקליד כדי לחפש." />}
        />
        {s && (
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
            {s.kind === 'teens' ? 'נערים' : 'מתנדבים'} שסימנו שהם זמינים: {avail.join(', ') || 'אין כרגע'}.
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={onClose}>
          ביטול
        </Button>
        <Button variant="contained" disabled={!person || !s} onClick={save}>
          {person ? `שיבוץ ${person}` : 'שיבוץ'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

function RemoveDialog({ s, onClose, onDone }: { s: Shift; onClose: () => void; onDone: Done }) {
  const p = s.person!
  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        להסיר את {p} מהמשמרת?
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          {p} {gx(p, 'יקבל', 'תקבל')} הודעה שהמשמרת של {shiftLabel(s)} בוטלה, והמשמרת תסומן כפנויה.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={onClose}>
          חזרה
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={() => {
            const before = update((d) => {
              const x = findShift(d, s.id)
              x.person = null
              x.status = 'open'
              delete x.replacing
              delete x.before
            })
            onDone(`${p} ${gx(p, 'הוסר', 'הוסרה')} מהמשמרת של ${shiftLabel(s)}.`, before)
          }}
        >
          כן, להסיר
        </Button>
      </DialogActions>
    </Dialog>
  )
}

const STEPS = ['בחירת משמרות', 'סגירת ההרשמה', 'סיכום ושליחה']
const REMINDERS = ['יום לפני', '3 שעות לפני', 'בבוקר המשמרת']
const FIRST_SHIFT = new Date(2026, 11, 20, 9)

function Wizard({ editOnly, onClose, onOpened, onSaved }: { editOnly?: boolean; onClose: () => void; onOpened: () => void; onSaved: Done }) {
  const g = useGarden()
  const [step, setStep] = useState(editOnly ? 1 : 0)
  const [f, setF] = useState<NextWeek>(
    g.nextWeek ?? { close: '2026-12-20T08:00', reminders: ['יום לפני', '3 שעות לפני'], teens: true, volunteers: true, copyLast: true },
  )
  const [touched, setTouched] = useState(false)
  const set = (patch: Partial<NextWeek>) => setF((x) => ({ ...x, ...patch }))

  const kindsError = !f.teens && !f.volunteers ? 'צריך לבחור לפחות סוג משמרת אחד.' : ''
  const when = new Date(f.close)
  const closeError = !f.close
    ? 'צריך לבחור מועד לסגירת ההרשמה.'
    : when <= NOW
      ? `המועד הזה כבר עבר. בוחרים מועד אחרי היום, ${formatDateTime(inputValue(NOW))}.`
      : when >= FIRST_SHIFT
        ? 'ההרשמה צריכה להיסגר לפני המשמרת הראשונה בשבוע, ראשון 20.12 ב-09:00.'
        : ''
  const summary = [f.teens && '5 משמרות נערים', f.volunteers && '5 משמרות מתנדבים'].filter(Boolean).join(' ו-')

  const next = () => {
    setTouched(true)
    if (step === 0 && kindsError) return
    if (step === 1 && closeError) return
    setTouched(false)
    setStep(step + 1)
  }

  const closeField = (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <Typography variant="h6" component="h3">
        מתי נסגרת ההרשמה?
      </Typography>
      <TextField
        type="datetime-local"
        label="סגירת ההרשמה"
        value={f.close}
        onChange={(e) => set({ close: e.target.value })}
        onBlur={() => setTouched(true)}
        error={touched && !!closeError}
        helperText={(touched && closeError) || 'אחרי הסגירה משמרת שנשארה פנויה תסומן לך באדום בלוח. אפשר לשנות את המועד גם אחרי הפתיחה.'}
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: inputValue(new Date(+NOW + 60000)), max: '2026-12-20T08:59', className: 'num' } }}
      />
      {!editOnly && (
        <Box>
          <Typography sx={{ fontWeight: 600, mb: 1 }}>תזכורת למשובצים</Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {REMINDERS.map((r) => {
              const on = f.reminders.includes(r)
              return (
                <Chip
                  key={r}
                  label={r}
                  clickable
                  aria-pressed={on}
                  color={on ? 'primary' : 'default'}
                  variant={on ? 'filled' : 'outlined'}
                  onClick={() => set({ reminders: on ? f.reminders.filter((x) => x !== r) : [...f.reminders, r] })}
                />
              )
            })}
          </Box>
        </Box>
      )}
    </Box>
  )

  if (editOnly)
    return (
      <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>שינוי מועד סגירת ההרשמה</DialogTitle>
        <DialogContent sx={{ pt: '8px !important' }}>{closeField}</DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={onClose}>
            ביטול
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setTouched(true)
              if (closeError) return
              const before = update((d) => {
                d.nextWeek = f
              })
              onSaved(`ההרשמה תיסגר ביום ${formatDateTime(f.close)}. הנערים והמתנדבים קיבלו עדכון.`, before)
            }}
          >
            שמירה
          </Button>
        </DialogActions>
      </Dialog>
    )

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth aria-labelledby="wizard-title">
      <DialogTitle id="wizard-title">פתיחת השיבוצים לשבוע 20–24.12</DialogTitle>
      <DialogContent>
        <Stepper activeStep={step} alternativeLabel sx={{ mb: 3, mt: 1 }}>
          {STEPS.map((label, i) => (
            <Step key={label} completed={i < step}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {step === 0 && (
          <Box sx={{ display: 'grid', gap: 1 }}>
            <Typography variant="h6" component="h3">
              אילו משמרות לפתוח להרשמה?
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: 14, mb: 1 }}>המשמרות הקבועות כבר מסומנות. אפשר להוסיף אירוע מיוחד לשבוע הזה.</Typography>
            <Choice checked={f.teens} onChange={(v) => set({ teens: v })} label="משמרות נערים" sub={`ראשון עד חמישי, ${HOURS.teens}`} />
            <Choice checked={f.volunteers} onChange={(v) => set({ volunteers: v })} label="משמרות מתנדבים" sub={`ראשון עד חמישי, ${HOURS.volunteers}`} />
            <Choice checked={false} disabled onChange={() => {}} label="אירוע מיוחד" sub="לא נקבע אירוע לשבוע הזה" />
            <Choice
              checked={f.copyLast}
              onChange={(v) => set({ copyLast: v })}
              label="להעתיק את השיבוצים הקבועים מהשבוע הקודם"
              sub={g.inbal.recurring ? 'ענבל רשומה קבוע לימי רביעי, 09:00–12:00, ותשובץ מראש.' : 'מי שנרשם קבוע ישובץ מראש, והשאר נשאר פתוח להרשמה.'}
            />
            {touched && kindsError && (
              <Typography role="alert" sx={{ color: 'error.main', fontSize: 14 }}>
                {kindsError}
              </Typography>
            )}
          </Box>
        )}
        {step === 1 && closeField}
        {step === 2 && (
          <Box sx={{ display: 'grid', gap: 2 }}>
            <Typography variant="h6" component="h3">
              לפתוח את השיבוצים?
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>אחרי הפתיחה כל הנערים והמתנדבים יקבלו התראה בטלפון.</Typography>
            <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: 1.25, m: 0, p: 2, borderRadius: '14px', bgcolor: 'var(--color-sprout-bg)' }}>
              <Typography component="dt" sx={{ color: 'text.secondary' }}>משמרות</Typography>
              <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}>{summary}</Typography>
              <Typography component="dt" sx={{ color: 'text.secondary' }}>סגירת ההרשמה</Typography>
              <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}>{formatDateTime(f.close)}</Typography>
              <Typography component="dt" sx={{ color: 'text.secondary' }}>תזכורות</Typography>
              <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}>{f.reminders.length ? f.reminders.join(' ו-') + ' המשמרת' : 'בלי תזכורות'}</Typography>
              <Typography component="dt" sx={{ color: 'text.secondary' }}>שיבוצים קבועים</Typography>
              <Typography component="dd" sx={{ m: 0, fontWeight: 600 }}>{f.copyLast ? 'מועתקים מהשבוע הקודם' : 'לא מועתקים'}</Typography>
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={step === 0 ? onClose : () => setStep(step - 1)}>
          {step === 0 ? 'ביטול' : 'חזרה'}
        </Button>
        {step < 2 ? (
          <Button variant="contained" onClick={next}>
            {step === 0 ? 'המשך לסגירת ההרשמה' : 'המשך לסיכום'}
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={() => {
              update((d) => {
                d.nextWeek = f
              })
              onOpened()
            }}
          >
            פתיחת השיבוצים
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

function Choice({ checked, onChange, label, sub, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; sub: string; disabled?: boolean }) {
  return (
    <FormControlLabel
      disabled={disabled}
      control={<Checkbox checked={checked} onChange={(e) => onChange(e.target.checked)} />}
      sx={{ alignItems: 'flex-start', m: 0, p: 1.25, borderRadius: '12px', bgcolor: checked ? 'var(--color-sprout-bg)' : 'transparent', '& .MuiCheckbox-root': { mt: -0.75 } }}
      label={
        <Box>
          <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>{sub}</Typography>
        </Box>
      }
    />
  )
}
