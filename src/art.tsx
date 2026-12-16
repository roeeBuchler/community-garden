import { useMemo, type CSSProperties, type SVGProps } from 'react'

/** The pencil-wobble filter used by `.sketch`. Mounted once at the root. */
export function SketchDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <filter id="sketch" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}

type IconProps = SVGProps<SVGSVGElement> & { size?: number }
function Line({ size = 22, className = '', children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`sketch ${className}`}
      aria-hidden
      {...rest}
    >
      {children}
    </svg>
  )
}

/* ---------- hand-drawn garden icons ---------- */

export const Seedling = (p: IconProps) => (
  <Line {...p}>
    <path d="M12 21.2v-8.4" />
    <path d="M12 13c-4.4.2-6.8-2.2-7.2-6.6 4.4-.1 7 2.3 7.2 6.6Z" />
    <path d="M12 10.6c.1-4.2 2.6-6.6 7.1-6.8-.4 4.5-2.9 6.7-7.1 6.8Z" />
    <path d="M6.5 21.3c3.6-.5 7.4-.5 11 0" />
  </Line>
)

export const WateringCan = (p: IconProps) => (
  <Line {...p}>
    <path d="M4.5 10.2h9.6l-.4 8.2c0 1.1-.8 1.8-1.9 1.8H6.9c-1.1 0-1.9-.7-1.9-1.8Z" />
    <path d="M14 13.4l5.6-4.6" />
    <path d="M18.6 7.2l2.6 3" />
    <path d="M6.6 10c-.2-3 1.4-4.6 3.4-4.6s3.4 1.6 3.3 4.6" />
    <path d="M4.8 12.2c-2.4.4-2.6 3.4-.2 4" />
  </Line>
)

export const Trowel = (p: IconProps) => (
  <Line {...p}>
    <path d="M13.6 10.3c-3.8-1.2-8 1.4-9.4 9.7 8.2-1.3 10.9-5.6 9.4-9.7Z" />
    <path d="M13.6 10.3l2.4-2.4" />
    <path d="M16 7.9l3.6-3.7" strokeWidth={3} />
  </Line>
)

export const Rake = (p: IconProps) => (
  <Line {...p}>
    <path d="M12 2.8v12.4" />
    <path d="M5.6 15.4c4.2-.4 8.6-.4 12.8 0" />
    <path d="M7 15.5v4.4M10.3 15.3v4.8M13.7 15.3v4.8M17 15.5v4.4" />
  </Line>
)

export const Shears = (p: IconProps) => (
  <Line {...p}>
    <circle cx="7" cy="18" r="2.6" />
    <circle cx="17" cy="18" r="2.6" />
    <path d="M8.8 16.2 16.4 3.6" />
    <path d="M15.2 16.2 7.6 3.6" />
  </Line>
)

export const Glove = (p: IconProps) => (
  <Line {...p}>
    <path d="M7.2 21v-3.6L4.6 13c-.7-1.2.8-2.4 1.8-1.4l1.8 1.9V6c0-1.4 2-1.4 2 0v4.6-6.2c0-1.4 2-1.4 2 0v6.2-5c0-1.4 2-1.4 2 0v5.4-3.6c0-1.4 2-1.4 2 0V15c0 2.6-1 4.4-2.6 6" />
  </Line>
)

export const TOOL_ICON: Record<string, (p: IconProps) => React.ReactElement> = {
  spade: Trowel,
  rake: Rake,
  shears: Shears,
  trowel: Trowel,
  gloves: Glove,
  can: WateringCan,
}

/** A pencil stroke under a handwritten title. */
export function Scribble({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 14" preserveAspectRatio="none" className={`sketch ${className}`} aria-hidden>
      <path
        d="M3 9.5C40 5 78 4.2 118 6.4c32 1.7 64 1.2 99-2.4M30 11.6c40-2.2 92-2.6 150-1"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

/* ---------- leaf confetti ---------- */

const LEAF_COLORS = ['#2F6B3A', '#8DB892', '#1F4A28', '#E9A92B', '#8DB892']

export function LeafConfetti({ count = 28 }: { count?: number }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: Math.random() * 100,
        d: Math.random() * 0.9,
        t: 2.4 + Math.random() * 1.8,
        rot: Math.random() * 720 - 360,
        dx: Math.random() * 120 - 60,
        s: 12 + Math.random() * 14,
        c: LEAF_COLORS[i % LEAF_COLORS.length],
      })),
    [count],
  )
  return (
    <div className="confetti pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden>
      {leaves.map((l, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="leaf absolute top-0"
          style={
            {
              left: `${l.x}%`,
              width: l.s,
              height: l.s,
              color: l.c,
              '--d': `${l.d}s`,
              '--t': `${l.t}s`,
              '--dx': `${l.dx}px`,
              '--rot': `${l.rot}deg`,
            } as CSSProperties
          }
        >
          <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16Z" fill="currentColor" />
          <path d="M4.5 19.5 14 10" stroke="#FFFBF1" strokeOpacity=".55" strokeWidth="1.2" fill="none" />
        </svg>
      ))}
    </div>
  )
}
