/**
 * The route table drives three things: what the client renders, what the
 * prerender script writes to disk, and the head metadata for each URL.
 */
export type RouteMeta = {
  path: string
  title: string
  description: string
  /** Social cards get a shorter line when the meta description is long. */
  ogDescription?: string
  /** Keep secondary pages out of search results only when it is warranted. */
  noindex?: boolean
}

export const ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: 'BRONAXIS — AI Automation, Software & Digital Systems',
    description:
      'BRONAXIS builds AI-powered automations, software and digital systems that eliminate repetitive work and turn fragmented processes into reliable infrastructure.',
    ogDescription:
      'AI automation, software development, security assessment and growth systems. We build useful systems.',
  },
  {
    path: '/privacy',
    title: 'Privacy — BRONAXIS',
    description:
      'What BRONAXIS collects through this website, why, how long it is kept, and how to have it removed.',
  },
  {
    path: '/terms',
    title: 'Terms — BRONAXIS',
    description:
      'The terms that apply to this website and to BRONAXIS engagements, including the authorization required for security testing.',
  },
]

export const NOT_FOUND_ROUTE: RouteMeta = {
  path: '/404',
  title: 'Page not found — BRONAXIS',
  description: 'That page does not exist. Head back to the BRONAXIS homepage.',
  noindex: true,
}

export function resolveRoute(path: string): RouteMeta {
  return ROUTES.find((route) => route.path === path) ?? NOT_FOUND_ROUTE
}
