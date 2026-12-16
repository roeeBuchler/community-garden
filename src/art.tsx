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

/* ---------- onboarding illustrations: drawn in the notebook's margin ---------- */

const ink = { fill: 'none', stroke: '#2E2A24', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** 2.0.1 – a calendar page with a seedling growing out of the circled day. */
export function IllustrationCalendar(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 110" className="sketch" aria-hidden {...p}>
      <path d="M18 30h76c3 0 5 2 5 5v56c0 3-2 5-5 5H18c-3 0-5-2-5-5V35c0-3 2-5 5-5Z" {...ink} fill="#FFFBF1" />
      <path d="M13 44h86" {...ink} />
      {[30, 48, 66, 84].map((x) => (
        <path key={x} d={`M${x} 24v12`} {...ink} />
      ))}
      {[25, 43, 61, 79].flatMap((x) => [55, 71, 85].map((y) => <path key={`${x}${y}`} d={`M${x} ${y}h7`} stroke="#B9AF95" strokeWidth="2.4" strokeLinecap="round" />))}
      <ellipse cx="65" cy="71" rx="11" ry="8" fill="#DCEBD3" stroke="#2F6B3A" strokeWidth="2" />
      <path d="M65 66V40" stroke="#2F6B3A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M65 48c-9 .5-13-4-14-12 8-.3 13 4 14 12Z" fill="#8DB892" stroke="#2F6B3A" strokeWidth="2" />
      <path d="M65 43c0-8 5-12.6 13.5-13-.8 8.6-5.5 12.8-13.5 13Z" fill="#8DB892" stroke="#2F6B3A" strokeWidth="2" />
    </svg>
  )
}

/** 2.0.2 – a watering can handed from one pot to another. */
export function IllustrationHandover(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 110" className="sketch" aria-hidden {...p}>
      <path d="M12 74h26l-3 22H15Z" {...ink} fill="#E6E7E3" />
      <path d="M82 74h26l-3 22H85Z" {...ink} fill="#DCEBD3" />
      <path d="M25 74V62M25 66c-5 0-7-3-7.5-7 4.5 0 7.5 2.5 7.5 7Z" {...ink} />
      <path d="M95 74V58M95 64c-6 0-8.5-3.5-9-8.5 5.5 0 9 3 9 8.5ZM95 61c0-5 3-8 8.5-8.2-.5 5.5-3.5 8-8.5 8.2Z" stroke="#2F6B3A" fill="#8DB892" strokeWidth="2" strokeLinejoin="round" />
      <path d="M30 44c14-20 46-22 60-4" fill="none" stroke="#2F6B3A" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="1 6" />
      <path d="M84 33l7 8-10 2" fill="none" stroke="#2F6B3A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(46 10) rotate(-8)">
        <path d="M4 16h19l-1 13c0 2-1.4 3-3 3H8c-1.6 0-3-1-3-3Z" {...ink} fill="#FBEBC4" />
        <path d="M23 21l10-8M31 10l4 5" {...ink} />
        <path d="M8 16c0-5 3-7.5 6.5-7.5S21 11 20.5 16" {...ink} />
      </g>
    </svg>
  )
}

/** 2.0.3 – a clipboard with ticks and a trowel leaning on it. */
export function IllustrationClipboard(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 110" className="sketch" aria-hidden {...p}>
      <path d="M26 18h58c3 0 5 2 5 5v72c0 3-2 5-5 5H26c-3 0-5-2-5-5V23c0-3 2-5 5-5Z" {...ink} fill="#FFFBF1" />
      <path d="M43 12h24v12H43Z" {...ink} fill="#E6DCC0" />
      {[42, 60, 78].map((y, i) => (
        <g key={y}>
          <path d={`M31 ${y - 6}h10v10H31Z`} fill={i < 2 ? '#2F6B3A' : '#FFFBF1'} stroke="#2F6B3A" strokeWidth="2" strokeLinejoin="round" />
          {i < 2 && <path d={`M33 ${y - 1}l2.6 2.6L39.5 ${y - 3.5}`} fill="none" stroke="#FFFBF1" strokeWidth="2" strokeLinecap="round" />}
          <path d={`M48 ${y - 1}h${i === 1 ? 24 : 30}`} stroke="#B9AF95" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ))}
      <g transform="translate(78 46) rotate(24)">
        <path d="M10 22C3 20-2 27-1 48c13-6 16-16 11-26Z" fill="#8DB892" stroke="#2F6B3A" strokeWidth="2" strokeLinejoin="round" />
        <path d="M10 22l2-9" stroke="#2E2A24" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 13l2-11" stroke="#6B675E" strokeWidth="5" strokeLinecap="round" />
      </g>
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
