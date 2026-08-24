import { useId, useState, type FormEvent } from 'react'
import { SERVICES } from '../../data/services'
import { AUTHORIZATION_NOTICE, CONTACT, FEATURED_REPO, SOCIALS } from '../../data/site'
import { Button } from '../ui/Button'
import { IconShield, SocialIcon } from '../ui/Glyphs'
import { Plate } from '../ui/Plate'
import { Eyebrow } from '../ui/Section'
import { Reveal } from '../ui/Reveal'

const BUDGETS = [
  'Under $1,000',
  '$1,000 – $5,000',
  '$5,000 – $15,000',
  '$15,000+',
  'Not sure yet',
]

const TIMELINES = ['As soon as possible', 'Within a month', '1 – 3 months', 'Exploring options']

/** Field order matches the email that gets composed, so nothing is lost. */
const SUMMARY_FIELDS = [
  ['name', 'Name'],
  ['email', 'Email'],
  ['company', 'Company'],
  ['service', 'Service'],
  ['budget', 'Budget range'],
  ['timeline', 'Timeline'],
  ['description', 'Project description'],
] as const

export function Contact() {
  const uid = useId()
  const [handedOff, setHandedOff] = useState(false)

  /**
   * There is no server behind this site, so the form composes a readable brief
   * and hands it to the visitor's own mail client.
   *
   * The <form> deliberately carries no `action`, `method` or `encType`: this
   * submit never leaves the browser. A `mailto:` action would do the same job
   * without script, but a form action that is not an HTTPS URL makes the whole
   * form mixed content to Chrome — it warns "This form is not secure" and turns
   * autofill off on every field. The no-script path is the plain mailto link
   * below the fields instead.
   */
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (key: string) => String(data.get(key) ?? '').trim()

    const body = SUMMARY_FIELDS.filter(([key]) => value(key))
      .map(([key, label]) => `${label}:\n${value(key)}`)
      .join('\n\n')

    const subject = value('company')
      ? `Project brief — ${value('company')}`
      : `Project brief — ${value('name')}`

    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`
    setHandedOff(true)
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative border-t border-rule bg-haze py-20 md:py-28 lg:py-32"
    >
      <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <Reveal>
            <Eyebrow>Contact</Eyebrow>
            <h2 id="contact-title" className="display-lg mt-6 text-ink">
              Have a system worth building?
            </h2>
            <p className="lede mt-5 max-w-[46ch]">
              Describe the workflow, what it costs you today, and where it breaks. You will get a
              straight answer on whether it is worth automating.
            </p>
          </Reveal>

          <Reveal delay={90}>
            <dl className="mt-11 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <dt className="label text-muted">Email</dt>
                <dd className="mt-2.5">
                  <a href={`mailto:${CONTACT.email}`} className="link text-[1.0625rem]">
                    {CONTACT.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="label text-muted">Phone</dt>
                <dd className="mt-2.5">
                  <a href={`tel:${CONTACT.phoneHref}`} className="link text-[1.0625rem]">
                    {CONTACT.phone}
                  </a>
                </dd>
              </div>
            </dl>
          </Reveal>

          <Reveal delay={140}>
            <p className="label mt-11 text-muted">Elsewhere</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-3 text-slate transition-colors duration-300 hover:text-ink"
                  >
                    <SocialIcon name={social.icon} className="size-4 shrink-0 text-muted transition-colors duration-300 group-hover:text-blue" />
                    <span className="tech">{social.label}</span>
                    <span className="tech text-muted">{social.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={190}>
            {/* The one place on the page where security is stated as a
                commitment rather than listed as a service, so the drawing goes
                here and gives the notice under it something to sit on. */}
            <Plate
              className="mt-11 max-w-[22rem]"
              src="/images/security-assessment.jpg"
              width={779}
              height={516}
              sizes="(min-width: 1024px) 22rem, 100vw"
              alt="A shield and padlock over a network, marked threat detected and system protected."
              label="Assessment"
              note="Illustrative"
            />
            <p className="tech mt-6 flex items-start gap-3 border-l border-gold/40 pl-4 text-muted">
              <IconShield className="mt-0.5 w-4 shrink-0 text-gold" />
              {AUTHORIZATION_NOTICE}
            </p>
          </Reveal>
        </div>

        <Reveal delay={80} className="lg:col-span-7">
          <form
            onSubmit={onSubmit}
            className="border border-rule bg-paper p-6 sm:p-8 lg:p-10 lift"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-name`} className="field-label">
                  Name <span aria-hidden className="text-blue">*</span>
                </label>
                <input
                  id={`${uid}-name`}
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Bivanjit Paul"
                  className="field"
                />
              </div>

              <div>
                <label htmlFor={`${uid}-email`} className="field-label">
                  Email <span aria-hidden className="text-blue">*</span>
                </label>
                <input
                  id={`${uid}-email`}
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@company.com"
                  className="field"
                />
              </div>

              <div>
                <label htmlFor={`${uid}-company`} className="field-label">
                  Company
                </label>
                <input
                  id={`${uid}-company`}
                  name="company"
                  type="text"
                  autoComplete="organization"
                  placeholder="Optional"
                  className="field"
                />
              </div>

              <div>
                <label htmlFor={`${uid}-service`} className="field-label">
                  Service
                </label>
                <select id={`${uid}-service`} name="service" className="field field-select" defaultValue="">
                  <option value="">Select a service</option>
                  {SERVICES.map((service) => (
                    <option key={service.id} value={service.title}>
                      {service.title}
                    </option>
                  ))}
                  <option value="Not sure yet">Not sure yet</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor={`${uid}-description`} className="field-label">
                  Project description <span aria-hidden className="text-blue">*</span>
                </label>
                <textarea
                  id={`${uid}-description`}
                  name="description"
                  required
                  rows={5}
                  placeholder="What happens today, who does it by hand, and what it should do instead."
                  className="field resize-y"
                />
              </div>

              <div>
                <label htmlFor={`${uid}-budget`} className="field-label">
                  Budget range
                </label>
                <select id={`${uid}-budget`} name="budget" className="field field-select" defaultValue="">
                  <option value="">Select a range</option>
                  {BUDGETS.map((budget) => (
                    <option key={budget} value={budget}>
                      {budget}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={`${uid}-timeline`} className="field-label">
                  Timeline
                </label>
                <select id={`${uid}-timeline`} name="timeline" className="field field-select" defaultValue="">
                  <option value="">Select a timeline</option>
                  {TIMELINES.map((timeline) => (
                    <option key={timeline} value={timeline}>
                      {timeline}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="needs-js mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button type="submit" withArrow>
                Send Project Brief
              </Button>
              <p className="tech text-muted">
                <span aria-hidden className="text-blue">
                  *
                </span>{' '}
                Required
              </p>
            </div>

            {/* Shown only when scripting is off, where the button above has
                nothing to run. A link is exempt from the mixed-form check a
                `mailto:` form action would trip. */}
            <p className="no-js tech mt-8 text-muted">
              Sending the brief needs JavaScript — there is no server behind this form, so the
              browser composes the email itself. With scripts off, write to{' '}
              <a href={`mailto:${CONTACT.email}`} className="link">
                {CONTACT.email}
              </a>{' '}
              with the same details.
            </p>

            <p aria-live="polite" className="tech mt-6 border-t border-rule pt-5 text-muted">
              {handedOff
                ? 'Your mail app should now be open with the brief filled in. If it did not open, send the same details straight to the address on the left.'
                : 'This form opens your own email client — nothing is stored on this site and no third-party service sees it.'}
            </p>
          </form>

          <p className="tech mt-6 text-muted">
            Prefer to read code first?{' '}
            <a href={FEATURED_REPO} target="_blank" rel="noopener noreferrer" className="link">
              The triage system is on GitHub
            </a>
            .
          </p>
        </Reveal>
      </div>
    </section>
  )
}
