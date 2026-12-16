import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { CacheProvider } from '@emotion/react'
import { ThemeProvider } from '@mui/material/styles'
import { DirectionProvider } from '@/components/ui/direction'
import { Toaster } from '@/components/ui/sonner'
import { SketchDefs } from './art'
import GuyLayout from './guy/Layout'
import FieldLog from './phone/FieldLog'
import MyShifts from './phone/MyShifts'
import Onboarding from './phone/Onboarding'
import ShiftChecklist from './phone/ShiftChecklist'
import { useRoute } from './route'
import { rtlCache, theme } from './theme'
import './index.css'

const PAGES: Record<string, () => React.ReactElement> = {
  '/guy-phone': FieldLog,
  '/inbal': MyShifts,
  '/inbal/checklist': ShiftChecklist,
  '/inbal/welcome': Onboarding,
}

function App() {
  const { path } = useRoute()
  const known = path.startsWith('/guy/') || path in PAGES

  // A computer opens on Guy's board, a phone on Inbal's screen.
  useEffect(() => {
    if (!known) window.location.replace(`#${matchMedia('(max-width: 767px)').matches ? '/inbal' : '/guy/board'}`)
  }, [known])

  if (!known) return null
  if (path.startsWith('/guy/')) return <GuyLayout />
  const Page = PAGES[path]
  return <Page key={path} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CacheProvider value={rtlCache}>
      <ThemeProvider theme={theme}>
        <DirectionProvider dir="rtl">
          <SketchDefs />
          <App />
          <Toaster />
        </DirectionProvider>
      </ThemeProvider>
    </CacheProvider>
  </StrictMode>,
)
