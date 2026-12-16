import { useEffect, useRef, useState } from 'react'
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import { ArrowDown, ArrowUp, Lock, Plus } from 'lucide-react'
import { setLeaveGuard } from '../route'
import { HOURS, update, useGarden, type Kind } from '../store'
import { cardTitle, PageHead, Sheet, useSnack } from './ui'

const MAX_TASKS = 5

export default function ChecklistEditor() {
  const g = useGarden()
  const [kind, setKind] = useState<Kind>('volunteers')
  const [draft, setDraft] = useState(g.checklists)
  const [newTask, setNewTask] = useState('')
  const [leave, setLeave] = useState<(() => void) | null>(null)
  const [snack, show] = useSnack()
  const dirty = JSON.stringify(draft) !== JSON.stringify(g.checklists)
  const tasks = draft[kind]
  const input = useRef<HTMLInputElement>(null)

  // Unsaved changes: warn before leaving the screen or closing the tab (N1).
  useEffect(() => {
    if (!dirty) return
    setLeaveGuard((proceed) => setLeave(() => proceed))
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onUnload)
    return () => {
      setLeaveGuard(null)
      window.removeEventListener('beforeunload', onUnload)
    }
  }, [dirty])

  const setTasks = (next: string[]) => setDraft({ ...draft, [kind]: next })
  const move = (i: number, by: number) => {
    const next = [...tasks]
    ;[next[i], next[i + by]] = [next[i + by], next[i]]
    setTasks(next)
  }
  const add = () => {
    const t = newTask.trim()
    if (!t || tasks.length >= MAX_TASKS) return
    setTasks([...tasks, t])
    setNewTask('')
    input.current?.focus()
  }
  const save = () => {
    const before = update((d) => {
      d.checklists = draft
    })
    show('הצ׳קליסט נשמר. המשימות יופיעו אצל מי שמשובץ למשמרות הבאות.', before)
  }

  return (
    <>
      <PageHead
        title="הצ'קליסט של המשמרת"
        sub="המשימות שיופיעו בטלפון של ענבל והנערים. כותבים פעם אחת, והן מופיעות בכל משמרת."
        actions={
          <>
            {dirty && <Chip label="יש שינויים שלא נשמרו" sx={{ bgcolor: 'var(--color-sun-bg)', color: 'var(--color-sun-text)' }} />}
            <Button variant="outlined" disabled={!dirty} onClick={() => setDraft(g.checklists)}>
              ביטול שינויים
            </Button>
            <Button variant="contained" disabled={!dirty} onClick={save}>
              שמירת השינויים
            </Button>
          </>
        }
      />

      <ToggleButtonGroup
        exclusive
        value={kind}
        onChange={(_, v) => v && setKind(v)}
        aria-label="סוג משמרת"
        sx={{ mb: 3, bgcolor: '#FFFBF1', boxShadow: 'var(--shadow-tag)', borderRadius: '12px', '& .MuiToggleButton-root': { border: 0, px: 2.5, borderRadius: '12px !important' } }}
      >
        <ToggleButton value="volunteers">משמרת בוקר, {HOURS.volunteers}</ToggleButton>
        <ToggleButton value="teens">משמרת אחר הצהריים, {HOURS.teens}</ToggleButton>
      </ToggleButtonGroup>

      <Sheet sx={{ maxWidth: 860 }}>
        <Typography sx={cardTitle} component="h2">
          משימות למשמרת
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 14, mt: -1, mb: 2 }}>
          עד {MAX_TASKS} משימות, כדי שהצ'קליסט ייקח פחות מדקה. החצים משנים את הסדר.
        </Typography>
        <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1 }}>
          {tasks.map((t, i) => (
            <Box
              component="li"
              key={`${t}-${i}`}
              sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1, pl: 2, borderRadius: '12px', bgcolor: 'var(--color-muted)' }}
            >
              <Typography className="num" sx={{ color: 'text.secondary', width: 20 }}>
                {i + 1}
              </Typography>
              <Typography sx={{ flex: 1 }}>{t}</Typography>
              <Tooltip title="למעלה">
                <span>
                  <IconButton size="small" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`להעביר למעלה: ${t}`}>
                    <ArrowUp size={17} />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title="למטה">
                <span>
                  <IconButton size="small" disabled={i === tasks.length - 1} onClick={() => move(i, 1)} aria-label={`להעביר למטה: ${t}`}>
                    <ArrowDown size={17} />
                  </IconButton>
                </span>
              </Tooltip>
              <Button color="error" size="small" onClick={() => setTasks(tasks.filter((_, j) => j !== i))} sx={{ minHeight: 34 }}>
                הסרה
              </Button>
            </Box>
          ))}
        </Box>
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault()
            add()
          }}
          sx={{ display: 'flex', gap: 1, mt: 1.5 }}
        >
          <TextField
            inputRef={input}
            fullWidth
            size="small"
            placeholder={tasks.length >= MAX_TASKS ? 'הגעתם ל-5 משימות. כדי להוסיף, מסירים אחת.' : 'משימה חדשה, למשל: לקטוף את העגבניות הבשלות'}
            disabled={tasks.length >= MAX_TASKS}
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            slotProps={{ htmlInput: { 'aria-label': 'משימה חדשה' } }}
          />
          <Button type="submit" variant="outlined" startIcon={<Plus size={16} />} disabled={!newTask.trim() || tasks.length >= MAX_TASKS} sx={{ flexShrink: 0 }}>
            הוספת משימה
          </Button>
        </Box>

        <Typography sx={{ ...cardTitle, mt: 4 }} component="h2">
          סעיפי חובה לסיום המשמרת
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 14, mt: -1, mb: 2 }}>סימון כל הסעיפים פותח את כפתור סיום המשמרת. הם קבועים בכל משמרת.</Typography>
        <Box sx={{ display: 'grid', gap: 1, p: 1.5, borderRadius: '14px', bgcolor: 'var(--color-sprout-bg)' }}>
          {['אילו כלים החזרתי למחסן', 'סגרתי את ההשקיה הידנית'].map((t) => (
            <Box key={t} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 1.25, borderRadius: '10px', bgcolor: '#FFFBF1' }}>
              <Lock size={16} color="#2F6B3A" />
              <Typography sx={{ flex: 1 }}>{t}</Typography>
              <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>חובה, קבוע</Typography>
            </Box>
          ))}
        </Box>
      </Sheet>

      <Dialog open={!!leave} onClose={() => setLeave(null)} maxWidth="xs" fullWidth>
        <DialogTitle>לצאת בלי לשמור?</DialogTitle>
        <DialogContent>
          <DialogContentText>השינויים בצ'קליסט עוד לא נשמרו. אם יוצאים עכשיו הם יימחקו, והנערים והמתנדבים יראו את הרשימה הקודמת.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            color="error"
            onClick={() => {
              setLeaveGuard(null)
              leave?.()
              setLeave(null)
            }}
          >
            יציאה בלי לשמור
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              save()
              setLeaveGuard(null)
              leave?.()
              setLeave(null)
            }}
          >
            שמירה ויציאה
          </Button>
        </DialogActions>
      </Dialog>
      {snack}
    </>
  )
}
