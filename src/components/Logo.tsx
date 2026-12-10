import { useId } from 'react'

type Props = { size?: number; className?: string }

/** The BRIEFED glyph: a B that is also a chat bubble, with two text lines as its counters. */
export function Glyph({ id, color = '#fff' }: { id: string; color?: string }) {
  return (
    <>
      <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
        <rect width="64" height="64" fill="#000" />
        <rect x="15" y="9" width="30" height="21" rx="10.5" fill="#fff" />
        <rect x="15" y="27" width="34" height="26" rx="13" fill="#fff" />
        <rect x="15" y="9" width="14" height="44" fill="#fff" />
        <path d="M15 44 L15 60 L28 52 Z" fill="#fff" />
        <rect x="25.5" y="17" width="11" height="5" rx="2.5" fill="#000" />
        <rect x="25.5" y="37.5" width="15" height="5" rx="2.5" fill="#000" />
      </mask>
      <rect width="64" height="64" fill={color} mask={`url(#m${id})`} />
    </>
  )
}

/** Brand mark: the glyph on a deep-petrol tile. */
export function Logo({ size = 28, className }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b7685" />
          <stop offset="1" stopColor="#163f48" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#t${id})`} />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="14.25" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="1.5" />
      <g transform="translate(10.2 9.4) scale(0.68)">
        <Glyph id={id} />
      </g>
    </svg>
  )
}

/** Bare glyph, no tile (for inline use on coloured backgrounds). */
export function Mark({ size = 28, className, color = 'currentColor' }: Props & { color?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
      <Glyph id={id} color={color} />
    </svg>
  )
}

/** Wordmark: mark + lowercase name, matching the header lockup. */
export function Wordmark({ size = 28, light = false }: { size?: number; light?: boolean }) {
  return (
    <span
      className={`flex items-center gap-2.5 font-[family-name:var(--font-bricolage)] text-[22px] font-extrabold tracking-[-0.03em] ${light ? 'wordmark-light' : 'text-fg'}`}
    >
      <Logo size={size} className="flex-none" />
      briefed
    </span>
  )
}
