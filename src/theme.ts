import createCache from '@emotion/cache'
import { createTheme } from '@mui/material/styles'
import { prefixer } from 'stylis'
import rtlPlugin from 'stylis-plugin-rtl'

// MUI styles get flipped for Hebrew by this cache.
export const rtlCache = createCache({ key: 'muirtl', stylisPlugins: [prefixer, rtlPlugin] })

const hand = '"Gveret Levin", "Heebo", cursive'
const sheetShadow = 'var(--shadow-sheet)'

export const theme = createTheme({
  direction: 'rtl',
  palette: {
    primary: { main: '#2F6B3A', dark: '#1F4A28', light: '#8DB892', contrastText: '#FFFBF1' },
    error: { main: '#B42318' },
    warning: { main: '#E9A92B', contrastText: '#2E2A24' },
    success: { main: '#2F6B3A' },
    background: { default: '#F1EAD6', paper: '#FFFBF1' },
    text: { primary: '#2E2A24', secondary: '#6B675E' },
    divider: '#E3D8BC',
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Heebo", system-ui, sans-serif',
    h1: { fontFamily: hand, fontSize: 44, lineHeight: 1.05, fontWeight: 400 },
    h2: { fontFamily: hand, fontSize: 30, lineHeight: 1.1, fontWeight: 400 },
    h3: { fontFamily: hand, fontSize: 26, lineHeight: 1.15, fontWeight: 400 },
    h6: { fontWeight: 700, fontSize: 18 },
    button: { textTransform: 'none', fontWeight: 600, fontSize: 15 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 12, paddingInline: 20, minHeight: 44 } },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 24, boxShadow: sheetShadow, padding: 8 },
      },
    },
    MuiDialogTitle: { styleOverrides: { root: { fontFamily: hand, fontSize: 30, fontWeight: 400 } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 16, boxShadow: sheetShadow } } },
    MuiSnackbarContent: {
      styleOverrides: { root: { background: '#2E2A24', color: '#FFFBF1', borderRadius: 14, fontSize: 15 } },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: '#EDE4CC', fontSize: 15 },
        head: { color: '#6B675E', fontWeight: 500, fontSize: 13, whiteSpace: 'nowrap' },
      },
    },
    MuiOutlinedInput: { styleOverrides: { root: { background: '#FFFDF7', borderRadius: 12 } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiStepIcon: { styleOverrides: { text: { fontFamily: '"Rubik", sans-serif' } } },
  },
})
