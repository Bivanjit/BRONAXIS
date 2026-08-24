import type { CSSProperties } from 'react'
import { TRANSFORM_PAIRS } from '../../data/transformation'
import { Plate } from '../ui/Plate'
import { Reveal } from '../ui/Reveal'
import { Section, SectionHeading } from '../ui/Section'

/**
 * The transformation is drawn as wiring, not as two lists. Every row is one
 * problem physically connected to the thing that replaces it: the left side
 * stays tilted and doubled, the right side is aligned and singular, and the
 * connector between them draws itself as the row scrolls into view.
 */
export function Transformation() {
  return (
    <Section id="transformation" className="bg-paper">
      <div className="shell">
        <SectionHeading
          id="transformation"
          eyebrow="From chaos to system"
          title="Same inputs. Different infrastructure."
          deck="None of this is exotic. It is the ordinary way work leaks, and the ordinary engineering that stops it."
          aside={
            <Plate
              className="mt-10 max-w-[34rem]"
              src="/images/architecture-layers.jpg"
              width={821}
              height={551}
              sizes="(min-width: 1024px) 34rem, 100vw"
              alt="Three stacked layers — frontend, API layer and database — connected in sequence."
              label="Frontend / API / data"
              note="Illustrative"
            />
          }
        />

        <div className="mt-16 md:mt-20">
          <div className="mb-8 hidden items-center gap-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:gap-8">
            <p className="label border-b border-rule pb-3 text-right text-muted">Chaos</p>
            <span aria-hidden className="w-14 lg:w-20" />
            <p className="label border-b border-rule pb-3 text-blue">System</p>
          </div>

          <ul className="grid gap-8 md:gap-6">
            {TRANSFORM_PAIRS.map((pair, index) => (
              <li
                key={pair.before}
                className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-6 lg:gap-8"
              >
                <Reveal
                  delay={index * 80}
                  className="flex justify-start md:justify-end"
                  style={{ '--rot': pair.rotation } as CSSProperties}
                >
                  <span className="relative inline-block rotate-[var(--rot)] border border-rule bg-white/[0.02] px-4 py-2.5 text-[0.9375rem] text-slate">
                    <span
                      aria-hidden
                      className="absolute inset-0 -translate-x-[5px] -translate-y-[5px] border border-rule"
                    />
                    <span className="relative">{pair.before}</span>
                  </span>
                </Reveal>

                <Reveal
                  as="span"
                  delay={index * 80 + 160}
                  className="wire h-6 w-px justify-self-center bg-rule-2 md:h-px md:w-14 lg:w-20"
                >
                  <span className="sr-only">becomes</span>
                </Reveal>

                <Reveal delay={index * 80 + 240} className="flex items-center gap-3.5">
                  <span aria-hidden className="size-1.5 shrink-0 bg-blue" />
                  <span className="text-[0.9375rem] font-medium text-ink">{pair.after}</span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
