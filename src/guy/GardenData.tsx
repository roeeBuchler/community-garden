import { useState } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Link,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { BarChart } from '@mui/x-charts/BarChart'
import { Lock, Pencil, Plus, TriangleAlert } from 'lucide-react'
import { TOOL_ICON } from '../art'
import { parseCount, parseDayMonth } from '../parse'
import { go } from '../route'
import { dayLabel, eventShortage, update, useGarden, type State, type Tool } from '../store'
import { cardTitle, PageHead, Sheet, useSnack } from './ui'

type Dlg = 'month' | 'tools' | 'event' | null
const FEMININE = new Set(['rake', 'shears', 'trowel', 'gloves'])

export default function GardenData() {
  const g = useGarden()
  const [dlg, setDlg] = useState<Dlg>(null)
  const [snack, show] = useSnack()
  const saved = (before: State) => {
    setDlg(null)
    show('הנתונים עודכנו. הנתון הקודם נשמר, למקרה שתרצה לחזור אליו.', before)
  }
  const { rows: needs } = eventShortage(g)
  const broken = g.tools.filter((t) => t.ok < t.total)
  const chartMonths = [...g.months].reverse() // reads right-to-left: September on the right

  const editBtn = (what: Dlg, label: string) => (
    <Button size="small" startIcon={<Pencil size={15} />} onClick={() => setDlg(what)} aria-label={label} sx={{ minHeight: 36 }}>
      עריכה
    </Button>
  )

  return (
    <>
      <PageHead
        title="נתוני הגינה"
        sub="הנתונים מתמלאים מהתיעוד בטלפון (מסך 1.5). כדי לתקן נתון לוחצים על עריכה בכרטיס או על השורה עצמה. חודשים שנסגרו נעולים."
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1.4fr) minmax(0, 1fr)' }, gap: 4, alignItems: 'start' }}>
        <Sheet>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography sx={cardTitle}>כניסות ויציאות לפי חודש</Typography>
            {editBtn('month', 'עריכת נתוני החודש')}
          </Box>
          <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>חודש</TableCell>
                <TableCell>מים (מ״ק)</TableCell>
                <TableCell>שתילים שנכנסו</TableCell>
                <TableCell>שקי אדמה וקומפוסט</TableCell>
                <TableCell>שתילים שיצאו</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {g.months.map((m) => (
                <TableRow
                  key={m.key}
                  hover={!m.closed}
                  onClick={m.closed ? undefined : () => setDlg('month')}
                  tabIndex={m.closed ? undefined : 0}
                  onKeyDown={(e) => !m.closed && e.key === 'Enter' && setDlg('month')}
                  sx={{ cursor: m.closed ? 'default' : 'pointer', '& td': { py: 1.4 } }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, whiteSpace: 'nowrap' }}>
                      {m.label}
                      {m.closed && (
                        <Tooltip title="החודש נסגר, ולכן הנתונים נעולים">
                          <Lock size={14} color="#8A8F86" aria-label="חודש סגור" />
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                  {[m.water, m.seedlingsIn, m.soil, m.seedlingsOut].map((v, i) => (
                    <TableCell key={i} className="num" sx={{ fontWeight: 500 }}>
                      {v}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </Box>
        </Sheet>

        <Sheet>
          <Typography sx={cardTitle}>צריכת מים לפי חודש (מ״ק)</Typography>
          <BarChart
            height={220}
            margin={{ top: 24, bottom: 4, left: 4, right: 4 }}
            borderRadius={8}
            xAxis={[
              {
                scaleType: 'band',
                data: chartMonths.map((m) => m.short),
                categoryGapRatio: 0.45,
                colorMap: { type: 'ordinal', values: chartMonths.map((m) => m.short), colors: chartMonths.map((m) => (m.closed ? '#2F6B3A' : '#8DB892')) },
                disableTicks: true,
                tickLabelStyle: { fontFamily: 'Rubik', fontSize: 13, fill: '#6B675E' },
              },
            ]}
            yAxis={[{ position: 'none' }]}
            series={[{ data: chartMonths.map((m) => m.water), barLabel: 'value', barLabelPlacement: 'outside', label: 'מים (מ״ק)' }]}
            hideLegend
            grid={{ horizontal: false }}
            sx={{ '& .MuiBarLabel-root': { fontFamily: 'Rubik', fontWeight: 600, fill: '#2E2A24' } }}
          />
          <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>* חודש חלקי, עד 15.12</Typography>
        </Sheet>

        <Sheet>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography sx={cardTitle}>מלאי הכלים במחסן</Typography>
            {editBtn('tools', 'עריכת מלאי הכלים')}
          </Box>
          <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>כלי</TableCell>
                <TableCell>סה״כ</TableCell>
                <TableCell>תקינים</TableCell>
                <TableCell>מחוץ למחסן</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {g.tools.map((t) => {
                const Icon = TOOL_ICON[t.id]
                return (
                  <TableRow key={t.id} hover onClick={() => setDlg('tools')} sx={{ cursor: 'pointer', '& td': { py: 1.2 } }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                        <Box sx={{ color: 'primary.main', display: 'flex' }}>{Icon ? <Icon size={20} /> : null}</Box>
                        {t.name}
                      </Box>
                    </TableCell>
                    <TableCell className="num">{t.total}</TableCell>
                    <TableCell className="num" sx={{ color: t.ok < t.total ? 'error.main' : undefined, fontWeight: t.ok < t.total ? 700 : 400 }}>
                      {t.ok}
                    </TableCell>
                    <TableCell className="num">{t.out}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          </Box>
          {broken.length > 0 && (
            <Typography sx={{ mt: 1.5, fontSize: 14, color: 'error.main' }}>
              לא תקינים: {broken.map((t) => `${t.name} (${t.total - t.ok})`).join(', ')}.{' '}
              <Link component="button" onClick={() => go('/guy/reports')} sx={{ fontSize: 14, verticalAlign: 'baseline' }}>
                להערות בדיווחי המשמרות
              </Link>
            </Typography>
          )}
        </Sheet>

        <Sheet sx={{ bgcolor: 'var(--color-sun-bg) !important' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'var(--color-sun-text)' }}>האירוע המיוחד הקרוב</Typography>
            {editBtn('event', 'עריכת האירוע')}
          </Box>
          <Typography variant="h2" component="h2" sx={{ mt: 0.5 }}>
            {g.event.name}
          </Typography>
          <Typography className="num" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {dayLabel(g.event.day, g.event.month)}, {g.event.hours}, {g.event.expected} משתתפים צפויים
          </Typography>
          <Link component="button" onClick={() => go('/guy/board')} sx={{ mt: 0.5, fontSize: 14 }}>
            פתיחה בלוח השיבוץ
          </Link>
          <Box sx={{ overflowX: 'auto', mt: 1.5 }}>
          <Table size="small" sx={{ '& td, & th': { borderColor: 'rgb(138 90 0 / .15)' } }}>
            <TableHead>
              <TableRow>
                <TableCell>כלי</TableCell>
                <TableCell>צריך</TableCell>
                <TableCell>יש במחסן</TableCell>
                <TableCell>חסר</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {needs.map((r) => (
                <TableRow key={r.tool.id}>
                  <TableCell>{r.tool.name}</TableCell>
                  <TableCell className="num">{r.need}</TableCell>
                  <TableCell className="num">{r.have}</TableCell>
                  <TableCell className="num" sx={{ color: r.missing ? 'error.main' : undefined, fontWeight: r.missing ? 700 : 400 }}>
                    {r.missing}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </Box>
          {needs.some((r) => r.missing) && (
            <Box role="note" sx={{ display: 'flex', gap: 1.5, mt: 2, p: 1.75, borderRadius: '12px', bgcolor: '#FFFBF1', color: 'error.main', boxShadow: 'var(--shadow-tag)' }}>
              <TriangleAlert size={20} className="sketch" style={{ flexShrink: 0, marginTop: 2 }} />
              <Typography sx={{ fontSize: 15 }}>
                {needs
                  .filter((r) => r.missing)
                  .map((r) => `${FEMININE.has(r.tool.id) ? 'חסרות' : 'חסרים'} ${r.missing} ${r.tool.name}`)
                  .join(', ')}
                . כדאי לקנות לפני האירוע. ענבל רואה את החוסר ויכולה לסמן מה היא מביאה מהבית.
              </Typography>
            </Box>
          )}
          {needs.some((r) => r.brings) && (
            <Typography role="note" sx={{ mt: 1.5, fontSize: 15, fontWeight: 600, color: 'primary.main' }}>
              ענבל מביאה מהבית:{' '}
              {needs
                .filter((r) => r.brings)
                .map((r) => `${r.brings} ${r.tool.name}`)
                .join(', ')}
            </Typography>
          )}
        </Sheet>
      </Box>

      {dlg === 'month' && <MonthDialog onClose={() => setDlg(null)} onSaved={saved} />}
      {dlg === 'tools' && <ToolsDialog onClose={() => setDlg(null)} onSaved={saved} />}
      {dlg === 'event' && <EventDialog onClose={() => setDlg(null)} onSaved={saved} />}
      {snack}
    </>
  )
}

type DialogProps = { onClose: () => void; onSaved: (before: State) => void }

function MonthDialog({ onClose, onSaved }: DialogProps) {
  const g = useGarden()
  const m = g.months.find((x) => !x.closed)!
  const fields = [
    ['water', 'מים (מ״ק)', 'אפשר לכתוב 11 או 11 מ״ק'],
    ['seedlingsIn', 'שתילים שנכנסו', ''],
    ['soil', 'שקי אדמה וקומפוסט', ''],
    ['seedlingsOut', 'שתילים שיצאו', ''],
  ] as const
  const [v, setV] = useState<Record<string, string>>(Object.fromEntries(fields.map(([k]) => [k, String(m[k])])))
  const [tried, setTried] = useState(false)
  const bad = (k: string) => parseCount(v[k]) === null

  const save = () => {
    setTried(true)
    if (fields.some(([k]) => bad(k))) return
    onSaved(
      update((d) => {
        const x = d.months.find((y) => y.key === m.key)!
        for (const [k] of fields) x[k] = parseCount(v[k])!
      }),
    )
  }
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>עריכת נתוני החודש</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2.5 }}>
          {m.label}. הנתונים מולאו אוטומטית מהתיעוד בטלפון. אפשר לתקן כל שדה. חודשים קודמים כבר נסגרו ולכן לא מופיעים כאן.
        </DialogContentText>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          {fields.map(([k, label, hint]) => (
            <TextField
              key={k}
              label={label}
              value={v[k]}
              onChange={(e) => setV({ ...v, [k]: e.target.value })}
              error={tried && bad(k)}
              helperText={tried && bad(k) ? 'צריך מספר, למשל 11' : hint}
              slotProps={{ htmlInput: { inputMode: 'numeric', className: 'num' } }}
            />
          ))}
        </Box>
      </DialogContent>
      <Actions onClose={onClose} onSave={save} />
    </Dialog>
  )
}

function ToolsDialog({ onClose, onSaved }: DialogProps) {
  const g = useGarden()
  const [rows, setRows] = useState<(Tool & { totalText: string; okText: string })[]>(
    g.tools.map((t) => ({ ...t, totalText: String(t.total), okText: String(t.ok) })),
  )
  const [tried, setTried] = useState(false)
  const errorOf = (r: (typeof rows)[number]) => {
    const total = parseCount(r.totalText)
    const ok = parseCount(r.okText)
    if (!r.name.trim()) return 'צריך שם לכלי'
    if (total === null || ok === null) return 'צריך מספר'
    if (ok > total) return 'תקינים לא יכולים להיות יותר מהסה״כ'
    return ''
  }
  const set = (i: number, patch: Partial<(typeof rows)[number]>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const save = () => {
    setTried(true)
    if (rows.some(errorOf)) return
    onSaved(
      update((d) => {
        d.tools = rows.map(({ totalText, okText, ...t }) => ({ ...t, name: t.name.trim(), one: t.one || t.name.trim(), total: parseCount(totalText)!, ok: parseCount(okText)! }))
      }),
    )
  }
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>עריכת מלאי הכלים</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>עדכון מספר הכלים במחסן. כלי שבור מסמנים בהפחתה מהתקינים.</DialogContentText>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr', gap: 1.5, alignItems: 'start' }}>
          <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>כלי</Typography>
          <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>סה״כ</Typography>
          <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>תקינים</Typography>
          {rows.map((r, i) => {
            const err = tried ? errorOf(r) : ''
            return (
              <Box key={r.id} sx={{ display: 'contents' }}>
                <TextField size="small" value={r.name} onChange={(e) => set(i, { name: e.target.value })} error={!!err && !r.name.trim()} slotProps={{ htmlInput: { 'aria-label': 'שם הכלי' } }} />
                <TextField size="small" value={r.totalText} onChange={(e) => set(i, { totalText: e.target.value })} error={!!err} slotProps={{ htmlInput: { inputMode: 'numeric', className: 'num', 'aria-label': `סה״כ ${r.name}` } }} />
                <TextField
                  size="small"
                  value={r.okText}
                  onChange={(e) => set(i, { okText: e.target.value })}
                  error={!!err}
                  helperText={err || undefined}
                  slotProps={{ htmlInput: { inputMode: 'numeric', className: 'num', 'aria-label': `תקינים ${r.name}` } }}
                />
              </Box>
            )
          })}
        </Box>
        <Button
          startIcon={<Plus size={16} />}
          sx={{ mt: 2 }}
          onClick={() => setRows([...rows, { id: `tool-${Date.now()}`, name: '', one: '', total: 0, ok: 0, out: 0, totalText: '1', okText: '1' }])}
        >
          הוספת כלי
        </Button>
      </DialogContent>
      <Actions onClose={onClose} onSave={save} />
    </Dialog>
  )
}

function EventDialog({ onClose, onSaved }: DialogProps) {
  const g = useGarden()
  const e = g.event
  const [f, setF] = useState({
    name: e.name,
    date: `${e.day}.${e.month}.2026`,
    hours: e.hours,
    expected: String(e.expected),
    ...Object.fromEntries(Object.entries(e.needs).map(([k, n]) => [`need-${k}`, String(n)])),
  } as Record<string, string>)
  const [tried, setTried] = useState(false)
  const needKeys = Object.keys(e.needs)
  const errors: Record<string, string> = {
    name: f.name.trim() ? '' : 'צריך שם לאירוע',
    date: parseDayMonth(f.date) ? '' : 'לא הצלחנו לקרוא את התאריך. אפשר לכתוב 17/12 או 17.12',
    expected: parseCount(f.expected) === null ? 'צריך מספר' : '',
    ...Object.fromEntries(needKeys.map((k) => [`need-${k}`, parseCount(f[`need-${k}`]) === null ? 'צריך מספר' : ''])),
  }
  const field = (k: string, label: string, hint = '', num = false) => (
    <TextField
      key={k}
      label={label}
      value={f[k]}
      onChange={(ev) => setF({ ...f, [k]: ev.target.value })}
      error={tried && !!errors[k]}
      helperText={(tried && errors[k]) || hint}
      slotProps={{ htmlInput: num ? { inputMode: 'numeric', className: 'num' } : undefined }}
    />
  )
  const save = () => {
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    const dm = parseDayMonth(f.date)!
    onSaved(
      update((d) => {
        d.event = {
          ...d.event,
          name: f.name.trim(),
          day: dm.day,
          month: dm.month,
          hours: f.hours,
          expected: parseCount(f.expected)!,
          needs: Object.fromEntries(needKeys.map((k) => [k, parseCount(f[`need-${k}`])!])),
        }
      }),
    )
  }
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>עריכת האירוע הקרוב</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, pt: 1 }}>
          <Box sx={{ gridColumn: '1 / -1' }}>{field('name', 'שם האירוע')}</Box>
          {field('date', 'תאריך', 'אפשר גם 17/12 או 17.12', true)}
          {field('hours', 'שעות', '', true)}
          {field('expected', 'משתתפים צפויים', '', true)}
          {needKeys.map((k) => field(`need-${k}`, `${g.tools.find((t) => t.id === k)?.name} – צריך`, '', true))}
        </Box>
      </DialogContent>
      <Actions onClose={onClose} onSave={save} />
    </Dialog>
  )
}

function Actions({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  return (
    <DialogActions>
      <Button variant="outlined" onClick={onClose}>
        ביטול
      </Button>
      <Button variant="contained" onClick={onSave}>
        שמירה
      </Button>
    </DialogActions>
  )
}
