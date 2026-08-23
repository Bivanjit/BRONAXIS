import type { ReactNode } from 'react'
import { Eyebrow } from '../ui/Section'
import { Reveal } from '../ui/Reveal'

/**
 * Layout for the two text pages. Clause headings sit in the left margin like
 * annotations, matching the spec-sheet structure used across the site, so the
 * legal pages read as part of the same document rather than a bolted-on page.
 */
export function Article({
  eyebrow,
  title,
  updated,
  intro,
  children,
}: {
  eyebrow: string
  title: string
  updated: string
  intro: ReactNode
  children: ReactNode
}) {
  return (
    <div className="shell pt-32 pb-24 md:pt-40 md:pb-32">
      <header className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-3">
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>
        <Reveal delay={80} className="lg:col-span-8 lg:col-start-5">
          <h1 id="page-title" className="display-lg text-ink">
            {title}
          </h1>
          <p className="tech mt-5 text-muted">Last updated {updated}</p>
          <p className="lede mt-6 max-w-[62ch]">{intro}</p>
        </Reveal>
      </header>

      <div className="mt-16 md:mt-20">{children}</div>
    </div>
  )
}

export function Clause({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-rule py-9 lg:grid-cols-12 lg:gap-8">
      <h2 className="font-mid text-[1.0625rem] leading-snug font-semibold tracking-[-0.012em] text-ink lg:col-span-3">
        {heading}
      </h2>
      <div className="max-w-[68ch] space-y-4 text-[0.9375rem] leading-[1.65] text-slate lg:col-span-8 lg:col-start-5 [&_a]:text-ink [&_a]:underline [&_a]:decoration-rule-3 [&_a]:underline-offset-4 [&_a:hover]:decoration-blue [&_ul]:space-y-2.5 [&_li]:relative [&_li]:pl-5 [&_li]:before:absolute [&_li]:before:top-[0.78em] [&_li]:before:left-0 [&_li]:before:h-px [&_li]:before:w-2.5 [&_li]:before:bg-rule-3 [&_li]:before:content-['']">
        {children}
      </div>
    </section>
  )
}
