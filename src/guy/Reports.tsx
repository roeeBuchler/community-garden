import { useEffect, useState } from 'react'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  InputAdornment,
  Pagination,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { ChevronDown, MessageSquareWarning, Search } from 'lucide-react'
import { useRoute } from '../route'
import { dayLabel, formatTools, HOURS, KIND_LABEL, update, useGarden, type Kind, type Report } from '../store'
import { PageHead, useSnack } from './ui'

const PER_PAGE = 5
const when = (r: Report) => `${dayLabel(r.day, r.month)}, ${HOURS[r.kind]}`
const openNote = (r: Report) => !!r.note && r.state === 'new'
const order = (a: Report, b: Report) =>
  Number(openNote(b)) - Number(openNote(a)) || b.month * 100 + b.day - (a.month * 100 + a.day) || (a.kind === 'teens' ? -1 : 1)

export default function Reports() {
  const g = useGarden()
  const { params } = useRoute()
  const target = params.get('open')
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<'all' | Kind>('all')
  const [expanded, setExpanded] = useState<string | null>(target)
  const [page, setPage] = useState(() => {
    const i = [...g.reports].sort(order).findIndex((r) => r.id === target)
    return i < 0 ? 1 : Math.floor(i / PER_PAGE) + 1
  })
  const [snack, show] = useSnack()

  useEffect(() => {
    if (target) document.getElementById(`report-${target}`)?.scrollIntoView({ block: 'center' })
  }, [target])

  const q = query.trim()
  const list = g.reports
    .filter((r) => (kind === 'all' || r.kind === kind) && (!q || r.person.includes(q) || when(r).includes(q)))
    .sort(order)
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const current = Math.min(page, pages)
  const shown = list.slice((current - 1) * PER_PAGE, current * PER_PAGE)
  const withNote = list.filter(openNote).length

  const act = (r: Report, state: Report['state']) => {
    const before = update((d) => {
      d.reports.find((x) => x.id === r.id)!.state = state
    })
    show(state === 'handled' ? `הדיווח של ${r.person} סומן כטופל.` : `ההערה של ${r.person} הועברה לתיקון.`, before)
  }

  return (
    <>
      <PageHead title="דיווחי המשמרות" sub="כל דיווח נשלח בסוף משמרת מהטלפון של מי שהיה בגינה. דיווחים עם הערה מופיעים ראשונים." />

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 3 }}>
        <TextField
          size="small"
          placeholder="חיפוש לפי שם או תאריך, למשל 14.12"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(1)
          }}
          sx={{ width: 320, maxWidth: '100%' }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} />
                </InputAdornment>
              ),
            },
            htmlInput: { 'aria-label': 'חיפוש דיווחים' },
          }}
        />
        <ToggleButtonGroup
          size="small"
          exclusive
          value={kind}
          onChange={(_, v) => {
            if (v) {
              setKind(v)
              setPage(1)
            }
          }}
          aria-label="סוג משמרת"
          sx={{ bgcolor: '#FFFBF1', boxShadow: 'var(--shadow-tag)', borderRadius: '12px', '& .MuiToggleButton-root': { border: 0, px: 2, borderRadius: '12px !important' } }}
        >
          <ToggleButton value="all">הכול</ToggleButton>
          <ToggleButton value="teens">משמרות נערים</ToggleButton>
          <ToggleButton value="volunteers">משמרות מתנדבים</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {list.length === 0 && (
        <Typography sx={{ color: 'text.secondary', py: 6, textAlign: 'center' }}>
          אין דיווחים שמתאימים לחיפוש. אפשר לחפש לפי שם או לפי תאריך, למשל 14.12.
        </Typography>
      )}

      <Box sx={{ display: 'grid', gap: 2 }}>
        {shown.map((r, i) => {
          const prev = shown[i - 1]
          const header =
            i === 0 || openNote(prev) !== openNote(r) ? (openNote(r) ? `עם הערה (${withNote})` : `תקין (${list.length - withNote})`) : null
          return (
            <Box key={r.id}>
              {header && (
                <Typography sx={{ fontWeight: 700, color: 'text.secondary', fontSize: 15, mb: 1.5, mt: i ? 1.5 : 0 }}>{header}</Typography>
              )}
              <ReportRow r={r} open={expanded === r.id} onToggle={() => setExpanded(expanded === r.id ? null : r.id)} onAct={(s) => act(r, s)} />
            </Box>
          )
        })}
      </Box>

      {list.length > 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mt: 3 }}>
          <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
            מוצגים {shown.length} מתוך {list.length} דיווחים מהחודש האחרון
          </Typography>
          <Pagination count={pages} page={current} onChange={(_, p) => setPage(p)} color="primary" shape="rounded" />
        </Box>
      )}
      {snack}
    </>
  )
}

function ReportRow({ r, open, onToggle, onAct }: { r: Report; open: boolean; onToggle: () => void; onAct: (s: Report['state']) => void }) {
  const g = useGarden()
  const flagged = openNote(r)
  const status = flagged ? 'יש הערה' : r.state === 'handled' ? 'טופל' : r.state === 'repair' ? 'הועבר לתיקון' : 'הכול תקין'
  return (
    <Box
      id={`report-${r.id}`}
      className="sheet"
      sx={{ borderRadius: '16px', bgcolor: flagged ? 'var(--color-sun-bg) !important' : undefined, overflow: 'hidden' }}
    >
      <Accordion expanded={open} onChange={onToggle} disableGutters elevation={0} sx={{ bgcolor: 'transparent', '&:before': { display: 'none' } }}>
        <AccordionSummary expandIcon={<ChevronDown size={20} />} sx={{ px: 3, minHeight: 64 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', width: '100%' }}>
            <Typography sx={{ fontWeight: 700, minWidth: 64 }}>{r.person}</Typography>
            <Typography className="num" sx={{ color: 'text.secondary', minWidth: 190 }}>
              {when(r)}
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>{KIND_LABEL[r.kind]}</Typography>
            <Chip
              size="small"
              label={status}
              icon={flagged ? <MessageSquareWarning size={15} /> : undefined}
              sx={{
                mr: 'auto',
                bgcolor: flagged ? 'var(--color-sun)' : r.state === 'repair' ? 'var(--color-stone-bg)' : 'var(--color-sprout)',
                color: flagged ? 'var(--color-ink)' : r.state === 'repair' ? 'var(--color-pencil)' : 'var(--color-leaf-deep)',
              }}
            />
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 3, pb: 2.5 }}>
          <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 2, m: 0 }}>
            <Fact label="שעת סיום" value={r.endTime} num />
            <Fact label="השקיה ידנית" value={r.irrigation ? 'נסגרה' : 'לא נסגרה'} />
            <Fact label="כלים שהוחזרו" value={formatTools(g, r.tools)} />
            <Fact label="משימות מהצ'קליסט" value={`${r.tasksDone} מתוך ${r.tasksTotal} בוצעו`} />
          </Box>
        </AccordionDetails>
      </Accordion>
      {/* The note and what to do about it stay visible, never folded away (N11). */}
      {r.note && (
        <Box sx={{ px: 3, pb: 2.5, display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap', opacity: flagged ? 1 : 0.75 }}>
          <Box sx={{ flex: 1, minWidth: 260, bgcolor: '#FFFBF1', borderRadius: '12px', p: 2, boxShadow: 'var(--shadow-tag)' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'var(--color-sun-text)', mb: 0.5 }}>ההערה של {r.person}</Typography>
            <Typography sx={{ fontFamily: '"Gveret Levin"', fontSize: 21, lineHeight: 1.35 }}>{r.note}</Typography>
          </Box>
          {flagged && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button variant="outlined" onClick={() => onAct('repair')} sx={{ bgcolor: '#FFFBF1' }}>
                העברה לתיקון
              </Button>
              <Button variant="contained" onClick={() => onAct('handled')}>
                סימון כטופל
              </Button>
            </Box>
          )}
        </Box>
      )}
    </Box>
  )
}

function Fact({ label, value, num }: { label: string; value: string; num?: boolean }) {
  return (
    <Box>
      <Typography component="dt" sx={{ fontSize: 13, color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography component="dd" className={num ? 'num' : undefined} sx={{ m: 0, fontWeight: 600 }}>
        {value}
      </Typography>
    </Box>
  )
}
