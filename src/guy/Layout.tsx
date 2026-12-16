import { useState } from 'react'
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Snackbar,
  Toolbar,
  Typography,
} from '@mui/material'
import { ArrowLeftRight, CalendarDays, ChevronDown, ClipboardCheck, LogOut, Menu as MenuIcon, NotebookPen, RotateCcw, Settings } from 'lucide-react'
import { Seedling, WateringCan } from '../art'
import { go, INTERFACES, useRoute } from '../route'
import { resetSample } from '../store'
import Board from './Board'
import ChecklistEditor from './ChecklistEditor'
import GardenData from './GardenData'
import Reports from './Reports'

const NAV = [
  { to: '/guy/board', label: 'לוח שיבוץ', Icon: CalendarDays },
  { to: '/guy/reports', label: 'דיווחי משמרות', Icon: NotebookPen },
  { to: '/guy/data', label: 'נתוני הגינה', Icon: WateringCan },
  { to: '/guy/checklist', label: "צ'קליסט משמרת", Icon: ClipboardCheck },
]
const SIDEBAR = 232

export default function GuyLayout() {
  const { path } = useRoute()
  const [mobileOpen, setMobileOpen] = useState(false)
  const page =
    path === '/guy/reports' ? <Reports /> : path === '/guy/data' ? <GardenData /> : path === '/guy/checklist' ? <ChecklistEditor /> : <Board />

  return (
    <Box sx={{ display: 'flex', height: '100dvh', overflow: 'hidden' }}>
      <Box
        component="nav"
        className="paper-deep"
        sx={{
          width: SIDEBAR,
          flexShrink: 0,
          display: { xs: 'none', md: 'block' },
          overflowY: 'auto',
          boxShadow: 'inset -1px 0 0 rgb(92 70 30 / .12), 6px 0 18px -14px rgb(92 70 30 / .5)',
        }}
      >
        <SideNav path={path} />
      </Box>

      {/* Only the content column scrolls; the sidebar stays put. */}
      <Box id="scroll-root" sx={{ flex: 1, minWidth: 0, overflow: 'auto' }}>
        <AppBar position="sticky" elevation={0} className="paper-deep" sx={{ display: { md: 'none' }, color: 'text.primary' }}>
          <Toolbar sx={{ gap: 1 }}>
            <IconButton edge="start" onClick={() => setMobileOpen(true)} aria-label="תפריט">
              <MenuIcon />
            </IconButton>
            <Brand />
          </Toolbar>
        </AppBar>
        {/* In RTL MUI mirrors the anchor, so "left" opens on the right-hand side. */}
        <Drawer anchor="left" open={mobileOpen} onClose={() => setMobileOpen(false)} slotProps={{ paper: { className: 'paper-deep', sx: { width: SIDEBAR + 24 } } }}>
          <SideNav path={path} onNavigate={() => setMobileOpen(false)} />
        </Drawer>
        <Box component="main" sx={{ px: { xs: 2, sm: 4, lg: 5 }, py: { xs: 3, md: 4 }, maxWidth: 1280 }}>
          {page}
        </Box>
      </Box>
    </Box>
  )
}

function Brand() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Box sx={{ width: 42, height: 42, borderRadius: '12px', bgcolor: 'primary.main', color: '#FFFBF1', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-tag)' }}>
        <Seedling size={26} />
      </Box>
      <Box>
        <Typography sx={{ fontFamily: '"Gveret Levin"', fontSize: 21, lineHeight: 1, whiteSpace: 'nowrap' }}>הגינה הקהילתית</Typography>
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>ממשק ניהול</Typography>
      </Box>
    </Box>
  )
}

function SideNav({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
  const item = { borderRadius: '12px', mb: 0.5, py: 1.1 }
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2 }}>
      <Box sx={{ px: 1, pt: 1, pb: 3 }}>
        <Brand />
      </Box>
      <List disablePadding>
        {NAV.map(({ to, label, Icon }) => {
          const active = path === to
          return (
            <ListItemButton
              key={to}
              selected={active}
              aria-current={active ? 'page' : undefined}
              onClick={() => {
                go(to)
                onNavigate?.()
              }}
              sx={{
                ...item,
                '&.Mui-selected, &.Mui-selected:hover': { bgcolor: '#FFFBF1', boxShadow: 'var(--shadow-tag)', color: 'primary.dark' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: active ? 'primary.main' : 'text.secondary' }}>
                <Icon size={21} className="sketch" />
              </ListItemIcon>
              <ListItemText primary={label} slotProps={{ primary: { sx: { fontWeight: active ? 700 : 500 } } }} />
            </ListItemButton>
          )
        })}
      </List>
      <Box sx={{ flex: 1 }} />
      {/* Secondary controls: shown, not implemented (Occam's razor). */}
      <List dense disablePadding>
        <ListItemButton sx={item}>
          <ListItemIcon sx={{ minWidth: 36 }}>
            <Settings size={19} className="sketch" />
          </ListItemIcon>
          <ListItemText primary="הגדרות" />
        </ListItemButton>
        <ListItemButton sx={item}>
          <ListItemIcon sx={{ minWidth: 36 }}>
            <LogOut size={19} className="sketch" />
          </ListItemIcon>
          <ListItemText primary="התנתקות" />
        </ListItemButton>
      </List>
      <InterfaceSwitch />
      <Divider sx={{ my: 1.5 }} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1 }}>
        <Avatar sx={{ bgcolor: 'var(--color-sprout)', color: 'primary.dark', fontWeight: 700, width: 38, height: 38 }}>ג</Avatar>
        <Box>
          <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>גיא</Typography>
          <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>מנהל הגינה</Typography>
        </Box>
      </Box>
    </Box>
  )
}

function InterfaceSwitch() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [done, setDone] = useState(false)
  return (
    <>
      <Button
        variant="outlined"
        onClick={(e) => setAnchor(e.currentTarget)}
        startIcon={<ArrowLeftRight size={18} />}
        endIcon={<ChevronDown size={16} />}
        sx={{ mt: 1, justifyContent: 'space-between', bgcolor: '#FFFBF1', borderColor: 'transparent', boxShadow: 'var(--shadow-tag)' }}
        aria-haspopup="menu"
      >
        מעבר בין ממשקים
      </Button>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }} transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        {INTERFACES.map((i) => (
          <MenuItem
            key={i.to}
            onClick={() => {
              setAnchor(null)
              go(i.to)
            }}
          >
            {i.label}
          </MenuItem>
        ))}
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null)
            resetSample()
            setDone(true)
          }}
          sx={{ gap: 1, color: 'text.secondary' }}
        >
          <RotateCcw size={16} /> איפוס נתוני דוגמה
        </MenuItem>
      </Menu>
      <Snackbar open={done} autoHideDuration={4000} onClose={() => setDone(false)} message="נתוני הדוגמה אופסו" anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </>
  )
}
