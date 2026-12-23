import type { ReactNode } from 'react'
import { ArrowLeftRight, CalendarClock, LogOut, RotateCcw, Settings } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { go, INTERFACES } from '../route'
import { resetSample, setShiftDay, useGarden } from '../store'

/** The phone column. On a computer it sits in the middle of the desk like a notebook. */
export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-4 pt-5 pb-8 md:my-6 md:min-h-[844px] md:rounded-[36px] md:pt-7 md:shadow-[0_30px_60px_-30px_rgb(92_70_30/.55)] md:ring-8 md:ring-[#2e2a24]/90">
      {children}
    </div>
  )
}

export function PhoneHeader({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) {
  return (
    <header className="mb-5 flex items-start gap-2">
      <div className="flex-1">
        <h1 className="font-hand text-[38px] leading-none text-ink">{title}</h1>
        <p className="num mt-1 text-[15px] text-pencil">{sub}</p>
        {children}
      </div>
      {/* Settings and log-out are shown but not implemented (secondary controls). */}
      <IconBtn label="הגדרות">
        <Settings className="sketch size-5" />
      </IconBtn>
      <IconBtn label="התנתקות">
        <LogOut className="sketch size-5" />
      </IconBtn>
      <InterfaceMenu />
    </header>
  )
}

function IconBtn({ label, children }: { label: string; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} className="grid size-11 place-items-center rounded-2xl bg-sheet text-pencil shadow-[var(--shadow-tag)]">
      {children}
    </button>
  )
}

function InterfaceMenu() {
  const { shiftDay } = useGarden()
  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label="מעבר בין ממשקים" className="grid size-11 place-items-center rounded-2xl bg-sheet text-leaf shadow-[var(--shadow-tag)]">
          <ArrowLeftRight className="size-5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-2xl bg-sheet p-1.5 shadow-[var(--shadow-sheet)]">
        <DropdownMenuLabel>מעבר בין ממשקים</DropdownMenuLabel>
        {INTERFACES.map((i) => (
          <DropdownMenuItem key={i.to} className="py-2.5 text-[15px]" onSelect={() => go(i.to)}>
            {i.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="py-2.5 text-[15px]" onSelect={() => setShiftDay(!shiftDay)}>
          <CalendarClock className="size-4" /> {shiftDay ? 'חזרה ליום שלישי 15.12, 09:41' : 'מעבר ליום המשמרת, רביעי 16.12, 11:40'}
        </DropdownMenuItem>
        <DropdownMenuItem
          className="py-2.5 text-[15px] text-pencil"
          onSelect={() => {
            resetSample()
            toast('נתוני הדוגמה אופסו')
          }}
        >
          <RotateCcw className="size-4" /> איפוס נתוני דוגמה
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Bottom sheet used for every confirmation on the phone (Jakob's law). */
export function Sheet({
  open,
  onClose,
  title,
  text,
  children,
  art,
}: {
  open: boolean
  onClose: () => void
  title: string
  text: ReactNode
  children?: ReactNode
  art?: ReactNode
}) {
  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent dir="rtl" className="pb-[env(safe-area-inset-bottom)]">
        <DrawerHeader className="px-6 pt-4 text-start">
          {art}
          <DrawerTitle className="font-hand text-[32px] leading-tight font-normal text-ink">{title}</DrawerTitle>
          <DrawerDescription className="text-base leading-relaxed text-pencil">{text}</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="gap-3 px-6 pb-6">{children ?? <BigButton onClick={onClose}>סגירה</BigButton>}</DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

/** Primary phone buttons: full width, 54px tall, within thumb reach (Fitts's law). */
export function BigButton({
  variant = 'default',
  className = '',
  ...props
}: React.ComponentProps<typeof Button>) {
  const look =
    variant === 'outline'
      ? 'bg-sheet text-leaf shadow-[inset_0_0_0_2px_var(--color-leaf)] hover:bg-sprout-bg'
      : variant === 'ghost'
        ? 'text-pencil hover:bg-muted'
        : variant === 'destructive'
          ? 'bg-frost text-white hover:bg-frost/90'
          : 'bg-leaf text-white shadow-[0_8px_16px_-10px_rgb(31_74_40/.9)] hover:bg-leaf-deep'
  return <Button {...props} variant="ghost" className={`h-[54px] w-full rounded-2xl text-[17px] font-semibold ${look} ${className}`} />
}
