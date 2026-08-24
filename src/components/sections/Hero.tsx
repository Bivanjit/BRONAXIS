import { Suspense, lazy, useEffect, useState, type CSSProperties } from 'react'
import { BRAND } from '../../data/site'
import { useInView, usePrefersReducedMotion } from '../../lib/hooks'
import { Boundary } from '../ui/Boundary'
import { ButtonLink } from '../ui/Button'
import { Schematic, type SchematicSpec } from '../ui/Schematic'

const SystemGraph = lazy(() => import('./HeroVisual3D'))

/**
 * Static counterpart to the 3D graph. It ships in the prerendered HTML, so the
 * hero is complete before any script runs, and it stays in the accessibility
 * tree as the text alternative once the canvas fades in over it.
 */
const HERO_SPEC: SchematicSpec = {
  description:
    'System diagram: three inbound sources feed an API gateway, an AI router assigns each request to one of three workers, results are written to a data store and an application, and rejected work returns to the router for a retry.',
  nodes: [
    { id: 'in-a', kind: 'source', x: 8, y: 12 },
    { id: 'in-b', kind: 'source', x: 8, y: 31 },
    { id: 'in-c', kind: 'source', x: 8, y: 50 },
    { id: 'gateway', kind: 'gate', x: 27, y: 31, label: 'Gateway' },
    { id: 'router', kind: 'ai', x: 48, y: 31, label: 'AI router' },
    { id: 'work-a', kind: 'worker', x: 68, y: 12 },
    { id: 'work-b', kind: 'worker', x: 68, y: 31 },
    { id: 'work-c', kind: 'worker', x: 68, y: 50 },
    { id: 'store', kind: 'store', x: 89, y: 17, label: 'Store' },
    { id: 'app', kind: 'app', x: 88, y: 45, label: 'App' },
  ],
  edges: [
    { from: 'in-a', to: 'gateway' },
    { from: 'in-b', to: 'gateway' },
    { from: 'in-c', to: 'gateway' },
    { from: 'gateway', to: 'router' },
    { from: 'router', to: 'work-a' },
    { from: 'router', to: 'work-b' },
    { from: 'router', to: 'work-c' },
    { from: 'work-a', to: 'store' },
    { from: 'work-b', to: 'store' },
    { from: 'work-b', to: 'app' },
    { from: 'work-c', to: 'app' },
    { from: 'app', to: 'router', via: 60, dashed: true },
  ],
}

const FLOW = ['Ingress', 'Gateway', 'AI routing', 'Workers', 'Store / App']

/** The label above the headline. Split on its own separator so a narrow phone
 *  wraps between disciplines instead of stranding a bullet at the start of a
 *  line — and so it states what the studio does rather than an availability
 *  status that would need maintaining to stay true. */
const DISCIPLINES = BRAND.tagline.split('•').map((part) => part.trim())

export function Hero() {
  const reducedMotion = usePrefersReducedMotion()
  const [visualRef, visualInView] = useInView<HTMLDivElement>({ once: false, rootMargin: '160px' })
  const [entered, setEntered] = useState(false)
  const [seen, setSeen] = useState(false)
  const [canvasReady, setCanvasReady] = useState(false)

  // three.js is a real download, and data saver is the one signal a browser
  // gives that is actually about cost rather than guesswork. Everything else is
  // handled downstream: a device that cannot initialise WebGL never reports a
  // frame, so the schematic below simply stays visible.
  const [dataSaver] = useState(
    () =>
      typeof navigator !== 'undefined' &&
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ===
        true,
  )

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (visualInView) setSeen(true)
  }, [visualInView])

  const show3D = seen && !reducedMotion && !dataSaver

  return (
    <section aria-labelledby="hero-title" className="relative isolate grain overflow-hidden">
      {/* One wash, no grid: a cool tint at the crown settling to white behind
          the copy. It gives the fold depth without a pattern competing with
          the headline or the topology. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--color-cloud)_0%,var(--color-paper)_58%)]"
      />

      <div className="shell pt-28 pb-16 sm:pt-32 md:pt-36 lg:pt-44 lg:pb-24">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div
            data-ready={entered}
            className="hero-stagger lg:col-span-6 xl:col-span-5 xl:col-start-1"
          >
            <p
              className="label inline-flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border border-rule-2 px-3 py-2 text-slate"
              style={{ '--stagger': '40ms' } as CSSProperties}
            >
              {DISCIPLINES.map((discipline, index) => (
                <span key={discipline} className="flex items-center gap-2.5">
                  {index > 0 ? (
                    <span aria-hidden className="text-rule-3">
                      •
                    </span>
                  ) : null}
                  {discipline}
                </span>
              ))}
            </p>

            <h1
              id="hero-title"
              className="display-xl mt-7 text-ink"
              style={{ '--stagger': '120ms' } as CSSProperties}
            >
              Build systems that work while you sleep.
            </h1>

            <p
              className="lede mt-6 max-w-[48ch]"
              style={{ '--stagger': '200ms' } as CSSProperties}
            >
              BRONAXIS builds AI-powered automations, software, and digital systems that eliminate
              repetitive work and turn fragmented processes into reliable infrastructure.
            </p>

            <div
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ '--stagger': '280ms' } as CSSProperties}
            >
              <ButtonLink href="/#contact" withArrow>
                Start a Project
              </ButtonLink>
              <ButtonLink href="/#services" variant="ghost">
                Explore Services
              </ButtonLink>
            </div>

            <p
              className="tech mt-12 border-t border-rule pt-5 text-muted"
              style={{ '--stagger': '360ms' } as CSSProperties}
            >
              {BRAND.trustLine}
            </p>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 xl:col-span-7 xl:col-start-6">
            <div
              ref={visualRef}
              className="frame lift relative aspect-[4/3] w-full bg-paper sm:aspect-[16/9] lg:aspect-[7/6] xl:aspect-[13/10]"
            >
              <div
                data-swapped={canvasReady}
                className="absolute inset-0 transition-opacity duration-1000 ease-out-expo data-[swapped=true]:opacity-0"
              >
                <Schematic
                  spec={HERO_SPEC}
                  animate={!reducedMotion}
                  className="size-full px-5 py-8 sm:px-8 sm:py-10"
                />
              </div>

              {show3D ? (
                <Boundary>
                  <Suspense fallback={null}>
                    <SystemGraph active={visualInView} onReady={() => setCanvasReady(true)} />
                  </Suspense>
                </Boundary>
              ) : null}

              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-3.5 sm:px-5"
              >
                <span className="font-mid text-[0.625rem] tracking-[0.16em] text-muted uppercase">
                  System topology
                </span>
                <span className="font-mid text-[0.625rem] tracking-[0.16em] text-muted uppercase">
                  Illustrative
                </span>
              </div>
            </div>

            <p className="tech mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-muted">
              {FLOW.map((step, index) => (
                <span key={step} className="flex items-center gap-2.5">
                  {index > 0 ? (
                    <span aria-hidden className="text-rule-3">
                      →
                    </span>
                  ) : null}
                  {step}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
