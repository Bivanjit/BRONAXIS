import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={`label flex items-center gap-3 text-muted ${className ?? ''}`}>
      <span aria-hidden className="h-px w-7 bg-rule-3" />
      {children}
    </p>
  )
}

/**
 * Section headers follow a spec-sheet structure: the label sits in the margin
 * like an annotation, the statement occupies the main column.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  deck,
  aside,
}: {
  id: string
  eyebrow: string
  title: ReactNode
  deck?: ReactNode
  aside?: ReactNode
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <Reveal className="lg:col-span-3">
        <Eyebrow>{eyebrow}</Eyebrow>
      </Reveal>
      <Reveal delay={90} className="lg:col-span-8 lg:col-start-5">
        <h2 id={`${id}-title`} className="display-lg max-w-[22ch] text-ink">
          {title}
        </h2>
        {deck ? <p className="lede mt-5 max-w-[58ch]">{deck}</p> : null}
        {aside}
      </Reveal>
    </div>
  )
}

/**
 * Consistent vertical rhythm, and one hairline at every band boundary.
 *
 * The page steps paper → haze → paper → mist → cloud → paper → mist → haze →
 * navy. Some of those steps are deliberately a whisper (mist against paper is
 * a 1.06 contrast ratio), so the surface change alone cannot be trusted to
 * mark the boundary — the hairline does that, and the tint does the mood. Each
 * caller states its own background so the rhythm reads in one grep.
 */
export function Section({
  id,
  className,
  children,
}: {
  id: string
  className?: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative border-t border-rule py-20 md:py-28 lg:py-32 ${className ?? ''}`}
    >
      {children}
    </section>
  )
}
