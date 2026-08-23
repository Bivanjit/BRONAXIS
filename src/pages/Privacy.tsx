import { Article, Clause } from '../components/layout/Article'
import { CONTACT } from '../data/site'

export function Privacy() {
  return (
    <Article
      eyebrow="Privacy"
      title="What this site collects."
      updated="22 August 2026"
      intro="Short version: this website has no analytics, no cookies, no trackers and no backend. It cannot collect anything about you. The only data BRONAXIS holds is what you choose to send by email or phone."
    >
      <Clause heading="No cookies or analytics">
        <p>
          This site sets no cookies and loads no analytics, advertising or session-recording
          scripts. Nothing is stored in your browser beyond the normal HTTP cache.
        </p>
        <p>
          Fonts are self-hosted and served from this domain, so viewing a page does not send a
          request to a font provider or CDN.
        </p>
      </Clause>

      <Clause heading="The project form">
        <p>
          The project intake form does not submit anywhere. When you press <em>Send Project Brief</em>,
          your browser composes an email in your own mail application with the details you typed.
          Nothing is transmitted until you send that email yourself, and nothing you type is stored
          by this site.
        </p>
      </Clause>

      <Clause heading="Server logs">
        <p>
          The host serving these files may record standard request logs — IP address, user agent,
          requested URL, timestamp — for reliability and abuse prevention. That is infrastructure
          logging kept by the hosting provider under its own retention policy. BRONAXIS adds no
          logging of its own and does not link those records to a person.
        </p>
      </Clause>

      <Clause heading="If you get in touch">
        <p>
          When you email or call, BRONAXIS keeps your message and contact details for one reason:
          to reply and, if we work together, to run the project. Depending on the engagement, that
          can also include documents, credentials and system access you provide.
        </p>
        <p>
          Project material is kept while the engagement is active and for a reasonable period
          afterwards for support and record-keeping. Credentials and access are revoked or handed
          back at the end of the work.
        </p>
        <p>Your details are never sold, rented or shared for marketing.</p>
      </Clause>

      <Clause heading="Security assessments">
        <p>
          Findings from a security assessment are confidential to the client. Reports are shared
          only with the people the client names, and are never used as public marketing material —
          including on this site.
        </p>
      </Clause>

      <Clause heading="Links out">
        <p>
          Links to GitHub, LinkedIn, X and Instagram lead to services BRONAXIS does not control.
          Once you follow one, that service's own privacy policy applies.
        </p>
      </Clause>

      <Clause heading="Your requests">
        <p>
          Ask for a copy of what is held about you, a correction, or deletion, and it will be
          actioned. Write to{' '}
          <a href={`mailto:${CONTACT.email}?subject=Privacy%20request`}>{CONTACT.email}</a> — you
          will get a reply, and where deletion would conflict with a legal or accounting obligation,
          you will be told exactly what has to be kept and why.
        </p>
      </Clause>

      <Clause heading="Changes">
        <p>
          If this policy changes, the date at the top changes with it. There is no mailing list to
          notify, because there is no mailing list.
        </p>
      </Clause>
    </Article>
  )
}
