/**
 * Single source of truth for brand facts, navigation and contact details.
 * Change SITE_URL when the production domain is attached — it is used for
 * canonical links, Open Graph URLs and the sitemap.
 */

export const SITE_URL = 'https://bronaxis.com'

export const BRAND = {
  name: 'BRONAXIS',
  tagline: 'AI Automation • Software • Digital Systems',
  trustLine: 'AI Automation • Software • Security • Growth Systems',
} as const

export const CONTACT = {
  email: 'paulbivanjit@gmail.com',
  phone: '+91 70023 03764',
  phoneHref: '+917002303764',
} as const

export type SocialLink = {
  label: string
  handle: string
  href: string
  icon: 'github' | 'linkedin' | 'x' | 'instagram'
}

export const SOCIALS: SocialLink[] = [
  { label: 'GitHub', handle: 'Bivanjit', href: 'https://github.com/Bivanjit', icon: 'github' },
  {
    label: 'LinkedIn',
    handle: 'Bivanjit Paul',
    href: 'https://www.linkedin.com/in/bivanjit-paul-29758a286/',
    icon: 'linkedin',
  },
  { label: 'X', handle: 'term.ronin', href: 'https://x.com/term.ronin', icon: 'x' },
  { label: 'Instagram', handle: 'bivan7x', href: 'https://instagram.com/bivan7x', icon: 'instagram' },
]

export const FEATURED_REPO = 'https://github.com/Bivanjit/ai-ops-request-triage'

export const NAV_LINKS = [
  { label: 'Services', href: '/#services', id: 'services' },
  { label: 'Work', href: '/#work', id: 'work' },
  { label: 'Process', href: '/#process', id: 'process' },
  { label: 'About', href: '/#about', id: 'about' },
  { label: 'Contact', href: '/#contact', id: 'contact' },
] as const

/** Repeated verbatim wherever security work is described. */
export const AUTHORIZATION_NOTICE =
  'Security testing is performed only on systems where the client has explicit authorization.'
