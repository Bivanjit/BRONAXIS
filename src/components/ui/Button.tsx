import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from '../../lib/router'
import { IconArrow } from './Glyphs'

type Variant = 'primary' | 'ghost'

const VARIANTS: Record<Variant, string> = {
  primary: 'btn btn-primary',
  ghost: 'btn btn-ghost',
}

type SharedProps = {
  variant?: Variant
  className?: string
  withArrow?: boolean
  children: ReactNode
}

export function ButtonLink({
  href,
  variant = 'primary',
  className,
  withArrow,
  children,
  ...rest
}: SharedProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <Link href={href} className={`group ${VARIANTS[variant]} ${className ?? ''}`} {...rest}>
      {children}
      {withArrow ? (
        <IconArrow className="w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
      ) : null}
    </Link>
  )
}

export function Button({
  variant = 'primary',
  className,
  withArrow,
  children,
  ...rest
}: SharedProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`group ${VARIANTS[variant]} ${className ?? ''}`} {...rest}>
      {children}
      {withArrow ? (
        <IconArrow className="w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
      ) : null}
    </button>
  )
}
