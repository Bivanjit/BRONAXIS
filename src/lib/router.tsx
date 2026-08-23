import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
} from 'react'

/**
 * A minimal history router. The site has three static routes, so pulling in a
 * routing library would cost more than it returns. Every internal link stays a
 * real <a href> so the prerendered pages work with scripting disabled.
 */

type RouterValue = {
  path: string
  navigate: (to: string) => void
}

const RouterContext = createContext<RouterValue | null>(null)

export function normalizePath(input: string): string {
  const pathname = input.split('?')[0].split('#')[0]
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

export function RouterProvider({ initialPath, children }: { initialPath: string; children: ReactNode }) {
  const [path, setPath] = useState(() => normalizePath(initialPath))
  // Set only by navigate(): back/forward navigations let the browser restore
  // their own scroll position instead.
  const scrollIntent = useRef<{ hash: string } | null>(null)

  useEffect(() => {
    const onPopState = () => setPath(normalizePath(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    const intent = scrollIntent.current
    scrollIntent.current = null
    if (!intent) return
    const target = intent.hash ? document.getElementById(intent.hash) : null
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, left: 0 })
  }, [path])

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.href)
    const next = normalizePath(url.pathname)
    const hash = url.hash.slice(1)

    if (next === normalizePath(window.location.pathname)) {
      if (hash) {
        const target = document.getElementById(hash)
        if (target) {
          window.history.pushState({}, '', url.pathname + url.hash)
          target.scrollIntoView({ behavior: 'smooth' })
          return
        }
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
      return
    }

    scrollIntent.current = { hash }
    window.history.pushState({}, '', url.pathname + url.hash)
    setPath(next)
  }, [])

  const value = useMemo(() => ({ path, navigate }), [path, navigate])
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter(): RouterValue {
  const value = useContext(RouterContext)
  if (!value) throw new Error('useRouter must be used inside RouterProvider')
  return value
}

function isExternal(href: string) {
  return /^(?:[a-z]+:)?\/\//i.test(href) || /^(?:mailto|tel):/i.test(href)
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

/**
 * Internal links are intercepted; external links get the usual safety rel.
 * Same-page hash links are left to the browser so native smooth scrolling and
 * hash history keep working.
 */
export function Link({ href, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter()

  if (isExternal(href)) {
    const isHttp = /^(?:https?:)?\/\//i.test(href)
    return (
      <a href={href} {...(isHttp ? { target: '_blank', rel: 'noopener noreferrer' } : {})} onClick={onClick} {...rest}>
        {children}
      </a>
    )
  }

  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

        const url = new URL(href, window.location.href)
        const samePage = normalizePath(url.pathname) === normalizePath(window.location.pathname)
        if (samePage && url.hash) return // native anchor scroll

        event.preventDefault()
        navigate(href)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
