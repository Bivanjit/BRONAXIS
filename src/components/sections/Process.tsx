import { useRef } from 'react'
import { PROCESS } from '../../data/process'
import { useScrollProgress } from '../../lib/hooks'
import { Plate } from '../ui/Plate'
import { Reveal } from '../ui/Reveal'
import { Section, SectionHeading } from '../ui/Section'

/**
 * The only place on the page where numbering is used, because this is the only
 * content where order carries information. A single rail runs down the section
 * and fills as the reader descends it; each step's marker closes as it arrives.
 */
export function Process() {
  const railRef = useRef<HTMLSpanElement>(null)
  const trackRef = useScrollProgress<HTMLDivElement>((progress) => {
    railRef.current?.style.setProperty('--rail', String(progress))
  })

  return (
    <Section id="process" className="bg-cloud">
      <div className="shell">
        <SectionHeading
          id="process"
          eyebrow="Process"
          title="Four steps, in this order."
          deck="Nothing gets built before the workflow is understood, and nothing is handed over without the documentation needed to run it."
        />

        <div ref={trackRef} className="relative mt-16 md:mt-24">
          <div aria-hidden className="absolute top-1.5 bottom-2 left-[5px] w-px bg-rule-2">
            <span
              ref={railRef}
              className="block h-full w-px origin-top bg-blue transition-transform duration-150 ease-linear"
              style={{ transform: 'scaleY(var(--rail, 0))' }}
            />
          </div>

          <ol className="space-y-14 md:space-y-20">
            {PROCESS.map((step) => (
              <Reveal
                as="li"
                key={step.index}
                className="group relative grid gap-y-4 pl-9 md:grid-cols-12 md:gap-x-8 md:pl-16"
              >
                <span
                  aria-hidden
                  className="absolute top-0.5 left-0 size-2.5 border border-rule-3 bg-paper transition-colors duration-700 ease-out-expo group-data-[inview=true]:border-blue group-data-[inview=true]:bg-blue"
                />

                <div className="md:col-span-3">
                  <p className="label text-blue">Step {step.index}</p>
                  <h3 className="display-md mt-3 text-ink">{step.title}</h3>
                </div>

                <div className="md:col-span-8 md:col-start-5">
                  <p className="lede max-w-[52ch]">{step.description}</p>
                  <p className="label mt-7 text-muted">Output</p>
                  <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                    {step.artifacts.map((artifact) => (
                      <li key={artifact} className="tech flex items-baseline gap-2.5 text-slate">
                        <span aria-hidden className="h-px w-2.5 shrink-0 translate-y-[-0.3em] bg-rule-3" />
                        {artifact}
                      </li>
                    ))}
                  </ul>
                  {step.plate ? (
                    <Plate
                      className="mt-9 max-w-[26rem]"
                      sizes="(min-width: 768px) 26rem, 100vw"
                      {...step.plate}
                    />
                  ) : null}
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  )
}
