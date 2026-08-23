import type { SVGProps } from 'react'

/**
 * Every service glyph is drawn on the same 24-unit grid with square caps and
 * no rounded joins, so the set reads as one schematic language rather than a
 * borrowed icon pack. Each one diagrams what the service actually does.
 */

type GlyphProps = SVGProps<SVGSVGElement>

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeLinecap: 'square',
  strokeLinejoin: 'miter',
  'aria-hidden': true,
  focusable: false,
} as const

/** One input, a decision node, three routed outputs. */
export function GlyphRouting(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2 12h6" />
      <path d="M10 8.5 13.5 12 10 15.5 6.5 12Z" />
      <path d="M13.5 12H16V4.5h5M16 12h5M16 12v7.5h5" />
      <rect x="20" y="3.5" width="2" height="2" fill="currentColor" stroke="none" />
      <rect x="20" y="11" width="2" height="2" fill="currentColor" stroke="none" />
      <rect x="20" y="18.5" width="2" height="2" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** Client, server and data tiers bound by a single spine. */
export function GlyphStack(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 5h18M3 12h18M3 19h18" />
      <path d="M6.5 5v14" />
      <rect x="5.5" y="4" width="2" height="2" fill="currentColor" stroke="none" />
      <rect x="5.5" y="11" width="2" height="2" fill="currentColor" stroke="none" />
      <rect x="5.5" y="18" width="2" height="2" fill="currentColor" stroke="none" />
      <path d="M17.5 2.5v5" />
    </svg>
  )
}

/** Probes against a perimeter: two stopped, one crossing and flagged. */
export function GlyphPerimeter(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M13 2.5v19" />
      <path d="M2.5 7h8.5M2.5 17h8.5" />
      <path d="M11 5.5v3M11 15.5v3" />
      <path d="M2.5 12h16" />
      <path d="M18.5 9.5 21.5 12l-3 2.5Z" fill="currentColor" />
    </svg>
  )
}

/** An application shell: chrome bar, sidebar, content pane. */
export function GlyphAppShell(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M3 4h18v16H3Z" />
      <path d="M3 8.5h18M9.5 8.5V20" />
      <rect x="5" y="5.5" width="1.75" height="1.75" fill="currentColor" stroke="none" />
      <path d="M12.5 12h6M12.5 15.5h4" />
    </svg>
  )
}

/** Prospects narrowing through qualification gates to one accepted record. */
export function GlyphFunnel(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2 5h6M2 10h6M2 14.5h6M2 19h6" />
      <path d="M9 3.5v17" />
      <path d="M10 7.5h5M10 12h5M10 16.5h5" />
      <path d="M16 6v12" />
      <path d="M17 12h3.5" />
      <rect x="20" y="11" width="2" height="2" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** Orthogonal traces meeting at a junction — orchestration between systems. */
export function GlyphCircuit(props: GlyphProps) {
  return (
    <svg {...base} {...props}>
      <path d="M2.5 5.5h9v8h9" />
      <path d="M11.5 13.5v7h6" />
      <path d="M2.5 18h4v-4.5h5" />
      <rect x="10.25" y="12.25" width="2.5" height="2.5" fill="currentColor" stroke="none" />
      <rect x="2" y="4.5" width="2" height="2" fill="currentColor" stroke="none" />
      <rect x="20" y="12.5" width="2" height="2" fill="currentColor" stroke="none" />
      <rect x="16.5" y="19.5" width="2" height="2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export const SERVICE_GLYPHS = {
  routing: GlyphRouting,
  stack: GlyphStack,
  perimeter: GlyphPerimeter,
  appShell: GlyphAppShell,
  funnel: GlyphFunnel,
  circuit: GlyphCircuit,
} as const

export type ServiceGlyph = keyof typeof SERVICE_GLYPHS

/* --- Brand mark ---------------------------------------------------------- */

/** A node on an axis: crosshair plus a filled decision diamond. The inner
 *  diamond is punched out in the surface colour, so the mark inverts correctly
 *  in the navy footer without a second copy of the artwork. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 22" className={className} aria-hidden focusable="false">
      <path d="M11 1v20M1 11h20" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1" />
      <path d="M11 5 17 11l-6 6-6-6Z" fill="var(--color-blue)" />
      <path d="M11 8.2 13.8 11 11 13.8 8.2 11Z" fill="var(--color-paper)" />
    </svg>
  )
}

/* --- Utility icons ------------------------------------------------------- */

export function IconArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 12" className={className} fill="none" aria-hidden focusable="false">
      <path
        d="M1 6h12M9.5 2 13.5 6l-4 4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function IconShield({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden focusable="false">
      <path
        d="M8 1.5 13.5 3.5v4.2c0 3.2-2.3 5.6-5.5 6.8-3.2-1.2-5.5-3.6-5.5-6.8V3.5Z"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <path d="M5.6 8 7.4 9.9 10.6 6.3" stroke="currentColor" strokeWidth="1.15" />
    </svg>
  )
}

/* --- Social marks -------------------------------------------------------- */

const SOCIAL_PATHS = {
  github:
    'M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.9 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a12.5 12.5 0 0 1 6 0C17.2 4 18.2 4.3 18.2 4.3c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z',
  linkedin:
    'M20.45 20.45h-3.56v-5.57c0-1.33 0-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.04c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z',
  x: 'M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.63 7.58H.47l8.6-9.83L0 1.15h7.59l5.25 6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3Z',
} as const

export function SocialIcon({ name, className }: { name: string; className?: string }) {
  if (name === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
        <path
          fillRule="evenodd"
          fill="currentColor"
          d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 1.8A3.2 3.2 0 0 0 3.8 7v10A3.2 3.2 0 0 0 7 20.2h10a3.2 3.2 0 0 0 3.2-3.2V7A3.2 3.2 0 0 0 17 3.8ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 1.8a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4Zm5.3-3.15a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Z"
        />
      </svg>
    )
  }
  const path = SOCIAL_PATHS[name as keyof typeof SOCIAL_PATHS]
  if (!path) return null
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      <path d={path} fill="currentColor" />
    </svg>
  )
}
