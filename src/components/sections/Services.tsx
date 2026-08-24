import { SERVICES } from '../../data/services'
import { Link } from '../../lib/router'
import { IconShield, SERVICE_GLYPHS } from '../ui/Glyphs'
import { Plate } from '../ui/Plate'
import { Reveal } from '../ui/Reveal'
import { Section, SectionHeading } from '../ui/Section'

/**
 * A ledger, not a card grid. Each service occupies one full-width row of a
 * datasheet: glyph and name on the left, capabilities listed as a spec column
 * on the right, hairlines between.
 */
export function Services() {
  return (
    <Section id="services" className="bg-haze">
      <div className="shell">
        <SectionHeading
          id="services"
          eyebrow="Services"
          title="Six services. One way of building."
          deck="Every engagement starts in the same place: the workflow you already run, and the parts of it a machine should be doing instead."
          aside={
            <Plate
              className="mt-10 max-w-[34rem]"
              src="/images/automation-hub.jpg"
              width={764}
              height={513}
              sizes="(min-width: 1024px) 34rem, 100vw"
              alt="Intake, workflow, data flow, decision, integration and action arranged around a central automation hub."
              label="Intake → decision → action"
              note="Illustrative"
            />
          }
        />

        <ul className="mt-16 md:mt-20">
          {SERVICES.map((service, index) => {
            const Glyph = SERVICE_GLYPHS[service.glyph]
            return (
              <Reveal
                as="li"
                key={service.id}
                delay={index < 3 ? index * 70 : 0}
                className="group relative border-t border-rule-2 last:border-b"
              >
                <span
                  aria-hidden
                  className="absolute top-0 left-0 h-px w-0 bg-blue transition-[width] duration-700 ease-out-expo group-hover:w-full"
                />

                <div className="grid gap-x-10 gap-y-6 py-9 md:grid-cols-12 lg:py-11">
                  <div className="flex items-start gap-5 md:col-span-6">
                    <Glyph className="mt-1 w-7 shrink-0 text-muted transition-colors duration-500 ease-out-expo group-hover:text-blue" />
                    <div>
                      <h3 className="display-md text-ink">{service.title}</h3>
                      <p className="mt-3.5 max-w-[44ch] text-[0.9375rem] leading-[1.62] text-slate">
                        {service.summary}
                      </p>
                      {service.notice ? (
                        <p className="mt-5 flex max-w-[46ch] items-start gap-2.5 border-l border-gold/40 pl-3.5 text-[0.8125rem] leading-relaxed text-muted">
                          <IconShield className="mt-0.5 w-3.5 shrink-0 text-gold" />
                          {service.notice}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <ul className="grid gap-y-2.5 sm:grid-cols-2 md:col-span-5 md:col-start-8 md:gap-x-8">
                    {service.capabilities.map((capability) => (
                      <li key={capability} className="tech flex items-baseline gap-3 text-muted">
                        <span
                          aria-hidden
                          className="h-px w-2.5 shrink-0 translate-y-[-0.3em] bg-rule-3 transition-colors duration-500 group-hover:bg-blue"
                        />
                        {capability}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )
          })}
        </ul>

        <Reveal className="mt-12">
          <p className="tech text-muted">
            Not sure where your problem fits?{' '}
            <Link href="/#contact" className="link">
              Describe the workflow
            </Link>{' '}
            and we will map it.
          </p>
        </Reveal>
      </div>
    </Section>
  )
}
