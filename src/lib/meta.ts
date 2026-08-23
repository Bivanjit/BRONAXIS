import { useEffect } from 'react'
import { SITE_URL } from '../data/site'
import type { RouteMeta } from '../routes'

function setMeta(selector: string, attribute: 'content' | 'href', value: string) {
  const element = document.head.querySelector(selector)
  if (element) element.setAttribute(attribute, value)
}

/**
 * Keeps the head in sync on client-side navigation. The first paint already has
 * the right tags — the prerender step writes them into each static HTML file.
 */
export function useDocumentMeta(route: RouteMeta) {
  useEffect(() => {
    const canonical = route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`
    document.title = route.title
    setMeta('meta[name="description"]', 'content', route.description)
    setMeta('meta[property="og:title"]', 'content', route.title)
    setMeta('meta[property="og:description"]', 'content', route.ogDescription ?? route.description)
    setMeta('meta[property="og:url"]', 'content', canonical)
    setMeta('link[rel="canonical"]', 'href', canonical)
  }, [route])
}
