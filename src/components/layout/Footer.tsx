import { BRAND, CONTACT, SOCIALS } from '../../data/site'
import { Link } from '../../lib/router'
import { LogoMark, SocialIcon } from '../ui/Glyphs'

/** Evaluated once per build and once per page load; the two can only differ
 *  across a new year, so the copyright line opts out of hydration warnings. */
const YEAR = new Date().getFullYear()

const SECTION_LINKS = [
  { label: 'Services', href: '/#services' },
  { label: 'Work', href: '/#work' },
  { label: 'Process', href: '/#process' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
]

const SITE_LINKS = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
]

function LinkColumn({
  heading,
  links,
}: {
  heading: string
  links: { label: string; href: string }[]
}) {
  return (
    <div>
      <h2 className="label text-muted">{heading}</h2>
      <ul className="mt-5 space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="text-[0.9375rem] text-slate transition-colors duration-300 hover:text-ink"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="tone-dark bg-navy">
      <div className="shell grid gap-12 py-16 md:grid-cols-2 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Link href="/" className="group inline-flex items-center gap-2.5 text-ink">
            <LogoMark className="w-[1.375rem] shrink-0 transition-transform duration-500 ease-out-expo group-hover:rotate-90" />
            <span className="font-mid text-[0.9375rem] font-semibold tracking-[0.16em]">
              {BRAND.name}
            </span>
          </Link>

          <p className="tech mt-5 max-w-[34ch] text-muted">{BRAND.tagline}</p>

          <a
            href={`mailto:${CONTACT.email}`}
            className="link mt-8 inline-block text-[0.9375rem] text-slate"
          >
            {CONTACT.email}
          </a>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 md:col-span-2 lg:col-span-5 lg:col-start-7">
          <LinkColumn heading="Sections" links={SECTION_LINKS} />
          <LinkColumn heading="Site" links={SITE_LINKS} />
        </nav>
      </div>

      <div className="shell flex flex-col gap-5 border-t border-rule py-7 sm:flex-row sm:items-center sm:justify-between">
        <p className="tech text-muted" suppressHydrationWarning>
          © {YEAR} {BRAND.name}
        </p>

        <ul className="flex items-center gap-5">
          {SOCIALS.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${social.label} — ${social.handle}`}
                className="block text-muted transition-colors duration-300 hover:text-blue"
              >
                <SocialIcon name={social.icon} className="size-[1.0625rem]" />
              </a>
            </li>
          ))}
        </ul>

        <p className="tech text-muted">Built with React, TypeScript and Three.js</p>
      </div>
    </footer>
  )
}
