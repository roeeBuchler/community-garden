import { useState, type ReactNode } from 'react'
import { Box, Breadcrumbs, Button, Link, Paper, Snackbar, Typography, type PaperProps } from '@mui/material'
import { Scribble } from '../art'
import { go } from '../route'
import { restore, type State } from '../store'

export function PageHead({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 3, flexWrap: 'wrap', mb: 3 }}>
      <Box>
        <Breadcrumbs separator="‹" sx={{ fontSize: 14, mb: 0.5 }}>
          <Link component="button" underline="always" color="primary" onClick={() => go('/guy/board')} sx={{ fontSize: 14 }}>
            ממשק מנהל הגינה
          </Link>
          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{title}</Typography>
        </Breadcrumbs>
        <Typography variant="h1" component="h1">
          {title}
        </Typography>
        <Box sx={{ color: 'primary.light', width: 180, height: 12, mt: -0.5 }}>
          <Scribble className="h-full w-full" />
        </Box>
        {sub && (
          <Typography color="text.secondary" sx={{ mt: 1, fontSize: 15, maxWidth: 720 }}>
            {sub}
          </Typography>
        )}
      </Box>
      {actions && <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>{actions}</Box>}
    </Box>
  )
}

/** A layered paper card. */
export function Sheet({ sx, ...props }: PaperProps) {
  return <Paper elevation={0} className="sheet" sx={{ borderRadius: '16px', p: 3, ...sx }} {...props} />
}

/** A snackbar that can offer "ביטול" and restore the state from before the action. */
export function useSnack() {
  const [snack, setSnack] = useState<{ msg: string; undo?: State; key: number } | null>(null)
  const node = (
    <Snackbar
      key={snack?.key}
      open={!!snack}
      autoHideDuration={7000}
      onClose={(_, reason) => reason !== 'clickaway' && setSnack(null)}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      message={snack?.msg}
      action={
        snack?.undo && (
          <Button
            color="inherit"
            sx={{ color: 'primary.light', fontWeight: 700 }}
            onClick={() => {
              restore(snack.undo!)
              setSnack(null)
            }}
          >
            ביטול
          </Button>
        )
      }
    />
  )
  const show = (msg: string, undo?: State) => setSnack({ msg, undo, key: Date.now() })
  return [node, show] as const
}

export const cardTitle = { fontWeight: 700, fontSize: 18, mb: 1.5 } as const
