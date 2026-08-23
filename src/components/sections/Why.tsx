import { PRINCIPLES } from '../../data/principles'
import { Reveal } from '../ui/Reveal'
import { Section, SectionHeading } from '../ui/Section'

/**
 * A definition list, because that is what this is: seven terms and what each
 * one commits to. The last entry runs the full width — handoff is the one that
 * decides whether any of the rest survives us leaving.
 */
export function Why() {
  const last = PRINCIPLES.length - 1

  return (
    <Section id="why" className="bg-paper">
      <div className="shell">
        <SectionHeading
          id="why"
          eyebrow="Why BRONAXIS"
          title="How we work, stated plainly."
          deck="No rankings, no guarantees, no best-in-class. These are the standards the work is held to — hold us to them."
        />

        <dl className="mt-16 grid md:mt-20 md:grid-cols-2 md:gap-x-16 lg:gap-x-24">
          {PRINCIPLES.map((principle, index) => (
            <Reveal
              key={principle.term}
              delay={index < 4 ? index * 70 : 0}
              className={`border-t border-rule pt-7 pb-8 md:pb-9 ${
                index === last ? 'md:col-span-2' : ''
              }`}
            >
              <dt className="font-mid text-[1.0625rem] leading-snug font-semibold tracking-[-0.012em] text-ink">
                {principle.term}
              </dt>
              <dd className="mt-3 max-w-[54ch] text-[0.9375rem] leading-[1.62] text-slate">
                {principle.detail}
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </Section>
  )
}
