import { PROJECTS } from '../../data/work'
import { useInView, usePrefersReducedMotion } from '../../lib/hooks'
import { ButtonLink } from '../ui/Button'
import { Reveal } from '../ui/Reveal'
import { Schematic, type SchematicSpec } from '../ui/Schematic'
import { Section, SectionHeading } from '../ui/Section'

/** Runs the trace animation only while the diagram is actually on screen. */
function LiveSchematic({
  spec,
  showLabels,
  className,
}: {
  spec: SchematicSpec
  showLabels?: boolean
  className?: string
}) {
  const reducedMotion = usePrefersReducedMotion()
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, rootMargin: '80px' })

  return (
    <div ref={ref} className={className}>
      <Schematic
        spec={spec}
        showLabels={showLabels}
        animate={inView && !reducedMotion}
        className="size-full"
      />
    </div>
  )
}

function StackList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 ${className ?? ''}`}>
      {items.map((item) => (
        <li key={item} className="label flex items-center gap-2 text-muted">
          <span aria-hidden className="h-px w-2 bg-rule-3" />
          {item}
        </li>
      ))}
    </ul>
  )
}

export function Work() {
  const [featured, ...rest] = PROJECTS

  return (
    <Section id="work" className="bg-mist">
      <div className="shell">
        <SectionHeading
          id="work"
          eyebrow="Selected work"
          title="Four systems, drawn as built."
          deck="Architecture and source, not screenshots. Everything here is a prototype or demonstration — no client names, no performance figures, nothing that cannot be inspected."
        />

        <Reveal className="mt-16 border border-rule bg-paper md:mt-20">
          <div className="grid lg:grid-cols-12">
            <div className="border-b border-rule p-5 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-10">
              <LiveSchematic
                spec={featured.schematic}
                showLabels
                className="aspect-[100/62] w-full"
              />
            </div>

            <div className="p-6 sm:p-8 lg:col-span-5 lg:p-10">
              <p className="label text-gold">Featured</p>
              <h3 className="display-md mt-5 text-ink">{featured.title}</h3>
              <p className="tech mt-3 text-muted">{featured.status}</p>
              <p className="mt-5 text-[0.9375rem] leading-[1.62] text-slate">{featured.summary}</p>
              <StackList items={featured.stack} className="mt-7" />
              {featured.link ? (
                <ButtonLink
                  href={featured.link.href}
                  variant="ghost"
                  withArrow
                  className="mt-9"
                  aria-label={`${featured.link.label} — ${featured.title}`}
                >
                  {featured.link.label}
                </ButtonLink>
              ) : null}
            </div>
          </div>
        </Reveal>

        <ul className="mt-6 grid gap-px bg-rule md:grid-cols-3">
          {rest.map((project, index) => (
            <Reveal
              as="li"
              key={project.id}
              delay={index * 90}
              className="group flex flex-col bg-paper px-5 py-8 sm:px-7 lg:px-8 lg:py-9"
            >
              <LiveSchematic
                spec={project.schematic}
                className="aspect-[100/62] w-full opacity-75 transition-opacity duration-500 ease-out-expo group-hover:opacity-100"
              />
              <h3 className="mt-8 font-mid text-[1.1875rem] leading-tight font-semibold tracking-[-0.012em] text-ink">
                {project.title}
              </h3>
              <p className="tech mt-2.5 text-muted">{project.status}</p>
              <p className="mt-4 text-[0.9375rem] leading-[1.6] text-slate">{project.summary}</p>
              <StackList items={project.stack} className="mt-6" />
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  )
}
