import { createElement, type CSSProperties, type ReactNode } from 'react'
import { useReveal } from '../../lib/hooks'

type RevealTag =
  | 'div'
  | 'span'
  | 'p'
  | 'li'
  | 'ul'
  | 'ol'
  | 'dl'
  | 'section'
  | 'header'
  | 'article'
  | 'figure'
  | 'aside'

/**
 * Fades and lifts its children into place the first time they scroll into view.
 * The hidden start state is applied by CSS only when `.js` is on <html>, so the
 * prerendered markup stays visible if scripts never run.
 */
export function Reveal({
  as = 'div',
  delay = 0,
  className,
  style,
  children,
}: {
  as?: RevealTag
  delay?: number
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  const [ref, revealed] = useReveal<HTMLElement>()

  return createElement(
    as,
    {
      ref,
      className: className ? `reveal ${className}` : 'reveal',
      'data-inview': revealed ? 'true' : 'false',
      style: delay ? ({ ...style, '--reveal-delay': `${delay}ms` } as CSSProperties) : style,
    },
    children,
  )
}
