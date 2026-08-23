import { useCallback, useEffect, useRef, useState } from 'react'

/* ---------------------------------------------------------------------------
 * Scroll reveals share a single IntersectionObserver. Dozens of individual
 * observers would work, but one is cheaper and the behaviour is identical.
 * ------------------------------------------------------------------------ */

let revealObserver: IntersectionObserver | null = null
const revealCallbacks = new WeakMap<Element, () => void>()

function getRevealObserver(): IntersectionObserver {
  if (revealObserver) return revealObserver
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const callback = revealCallbacks.get(entry.target)
        revealCallbacks.delete(entry.target)
        revealObserver?.unobserve(entry.target)
        callback?.()
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  )
  return revealObserver
}

/** Fires once when the element first enters the viewport. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || revealed) return
    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true)
      return
    }
    revealCallbacks.set(element, () => setRevealed(true))
    getRevealObserver().observe(element)
    return () => {
      revealCallbacks.delete(element)
      revealObserver?.unobserve(element)
    }
  }, [revealed])

  return [ref, revealed] as const
}

/** Reveals an element once it first scrolls into view. */
export function useInView<T extends HTMLElement>(options?: {
  once?: boolean
  rootMargin?: string
  threshold?: number
}) {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)
  const once = options?.once ?? true
  const rootMargin = options?.rootMargin ?? '0px 0px -10% 0px'
  const threshold = options?.threshold ?? 0

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true)
            if (once) observer.disconnect()
          } else if (!once) {
            setInView(false)
          }
        }
      },
      { rootMargin, threshold },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [once, rootMargin, threshold])

  return [ref, inView] as const
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(query)
    setMatches(mq.matches)
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

/** True once the page has scrolled past `threshold` pixels. */
export function useScrolled(threshold = 12): boolean {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      setScrolled(window.scrollY > threshold)
    }
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [threshold])
  return scrolled
}

/**
 * Which of the given section ids is currently crossing the middle of the
 * viewport. Used for the navigation's current-section indicator.
 */
export function useActiveSection(ids: readonly string[], enabled = true): string | null {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) {
      setActive(null)
      return
    }
    if (typeof IntersectionObserver === 'undefined') return
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    if (elements.length === 0) return

    const visible = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        setActive(ids.find((id) => visible.has(id)) ?? null)
      },
      { rootMargin: '-45% 0px -48% 0px' },
    )
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [ids, enabled])

  return active
}

/**
 * Reports 0 → 1 as an element travels through the viewport. The callback runs
 * inside a single rAF-throttled scroll listener so consumers can write straight
 * to a CSS custom property without re-rendering.
 */
export function useScrollProgress<T extends HTMLElement>(onProgress: (progress: number) => void) {
  const ref = useRef<T | null>(null)
  const callback = useRef(onProgress)
  callback.current = onProgress

  useEffect(() => {
    const element = ref.current
    if (!element) return
    let frame = 0

    const measure = () => {
      frame = 0
      const rect = element.getBoundingClientRect()
      const viewport = window.innerHeight
      const span = rect.height + viewport * 0.35
      const travelled = viewport * 0.85 - rect.top
      callback.current(Math.min(1, Math.max(0, travelled / Math.max(span * 0.55, 1))))
    }

    const schedule = () => {
      if (frame) return
      frame = requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return ref
}

/** Locks page scrolling without the layout shift of `overflow: hidden`. */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    const { body } = document
    const previousOverflow = body.style.overflow
    const previousPadding = body.style.paddingRight
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    body.style.overflow = 'hidden'
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
    return () => {
      body.style.overflow = previousOverflow
      body.style.paddingRight = previousPadding
    }
  }, [locked])
}

/** Copy-to-clipboard with a short-lived "copied" acknowledgement. */
export function useCopy(resetAfter = 2200) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), resetAfter)
        return true
      } catch {
        return false
      }
    },
    [resetAfter],
  )

  return { copied, copy }
}
