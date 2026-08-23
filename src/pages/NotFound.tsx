import { ButtonLink } from '../components/ui/Button'
import { Eyebrow } from '../components/ui/Section'
import { Link } from '../lib/router'
import { NAV_LINKS } from '../data/site'

export function NotFound() {
  return (
    <div className="shell pt-32 pb-24 md:pt-44 md:pb-36">
      <div className="max-w-[52ch]">
        <Eyebrow>Error 404</Eyebrow>
        <h1 className="display-lg mt-6 text-ink">No route to that page.</h1>
        <p className="lede mt-5">
          The address is either mistyped or no longer exists. Nothing here is broken on your end.
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
          <ButtonLink href="/" withArrow>
            Back to homepage
          </ButtonLink>
          <ButtonLink href="/#contact" variant="ghost">
            Start a Project
          </ButtonLink>
        </div>
      </div>

      <nav aria-label="Site sections" className="mt-16 border-t border-rule pt-8">
        <p className="label text-muted">Or jump to</p>
        <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3">
          {NAV_LINKS.map((link) => (
            <li key={link.id}>
              <Link
                href={link.href}
                className="text-[0.9375rem] text-slate transition-colors duration-300 hover:text-ink"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
