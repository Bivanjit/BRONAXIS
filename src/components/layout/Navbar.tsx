import { useEffect, useId, useRef, useState } from 'react'
import { BRAND, CONTACT, NAV_LINKS, SOCIALS } from '../../data/site'
import { useActiveSection, useScrollLock, useScrolled } from '../../lib/hooks'
import { Link, useRouter } from '../../lib/router'
import { ButtonLink } from '../ui/Button'
import { LogoMark, IconArrow, SocialIcon } from '../ui/Glyphs'

const SECTION_IDS = NAV_LINKS.map((link) => link.id)

const FOCUSABLE = 'a[href], button:not([disabled])'

export function Navbar() {
  const { path } = useRouter()
  const scrolled = useScrolled(14)
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const onHome = path === '/'
  const activeSection = useActiveSection(SECTION_IDS, onHome && !open)

  useScrollLock(open)

  useEffect(() => {
    setOpen(false)
  }, [path])

  // Escape to dismiss, Tab kept inside the panel while it is open.
  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        data-compact={scrolled || open}
        className="border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-500 ease-out-expo data-[compact=true]:border-rule data-[compact=true]:bg-paper/85 data-[compact=true]:backdrop-blur-xl"
      >
        <div
          data-compact={scrolled || open}
          className="shell flex h-[4.25rem] items-center justify-between transition-[height] duration-500 ease-out-expo data-[compact=true]:h-14 md:h-[5.25rem] md:data-[compact=true]:h-[3.875rem]"
        >
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-ink"
            aria-label={`${BRAND.name} — home`}
          >
            <LogoMark className="w-[1.375rem] shrink-0 text-ink transition-transform duration-500 ease-out-expo group-hover:rotate-90" />
            <span className="font-mid text-[0.9375rem] font-semibold tracking-[0.16em]">
              {BRAND.name}
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {NAV_LINKS.map((link) => {
                const isActive = onHome && activeSection === link.id
                return (
                  <li key={link.id}>
                    <Link
                      href={link.href}
                      data-active={isActive}
                      aria-current={isActive ? 'true' : undefined}
                      className="group label flex items-center gap-2 py-2 text-muted transition-colors duration-300 hover:text-ink data-[active=true]:text-ink"
                    >
                      <span
                        aria-hidden
                        className="size-1 bg-blue opacity-0 transition-opacity duration-300 group-data-[active=true]:opacity-100"
                      />
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <ButtonLink href="/#contact" className="hidden px-4 py-2.5 text-[0.6875rem] sm:inline-flex">
              Start a Project
            </ButtonLink>

            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="relative -mr-2 grid size-11 place-items-center text-ink lg:hidden"
            >
              <span aria-hidden className="relative block h-[13px] w-6">
                <span
                  data-open={open}
                  className="absolute inset-x-0 top-0 h-px bg-current transition-transform duration-400 ease-out-expo data-[open=true]:translate-y-[6px] data-[open=true]:rotate-45"
                />
                <span
                  data-open={open}
                  className="absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-400 ease-out-expo data-[open=true]:-translate-y-[6px] data-[open=true]:-rotate-45"
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 top-14 flex flex-col overflow-y-auto bg-paper/97 backdrop-blur-xl lg:hidden"
        >
          <nav aria-label="Primary" className="shell flex-1 pt-6">
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.id} className="border-b border-rule">
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="group flex items-center justify-between py-5 text-ink"
                  >
                    <span className="display-md">{link.label}</span>
                    <IconArrow className="w-4 text-muted transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>

            <ButtonLink
              href="/#contact"
              withArrow
              onClick={() => setOpen(false)}
              className="mt-8 w-full"
            >
              Start a Project
            </ButtonLink>
          </nav>

          <div className="shell flex flex-wrap items-center justify-between gap-4 py-8">
            <a href={`mailto:${CONTACT.email}`} className="tech text-slate transition-colors hover:text-ink">
              {CONTACT.email}
            </a>
            <ul className="flex items-center gap-4">
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-muted transition-colors hover:text-ink"
                    aria-label={`${social.label} — ${social.handle}`}
                  >
                    <SocialIcon name={social.icon} className="size-[1.125rem]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </header>
  )
}
