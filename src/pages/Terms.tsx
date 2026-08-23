import { Article, Clause } from '../components/layout/Article'
import { AUTHORIZATION_NOTICE, CONTACT } from '../data/site'

export function Terms() {
  return (
    <Article
      eyebrow="Terms"
      title="Terms of use."
      updated="22 August 2026"
      intro="These terms cover this website. Paid work is governed by the written proposal signed for that engagement — where the two differ, the signed proposal wins."
    >
      <Clause heading="This website">
        <p>
          Everything here is descriptive. Pages, diagrams and service lists explain how BRONAXIS
          works; none of it is a quote, an offer or a contract, and prices are not published here
          because scope decides them.
        </p>
      </Clause>

      <Clause heading="Work shown">
        <p>
          The projects on this site are prototypes and demonstrations built to show architecture and
          approach. They are labelled as such. No client names, revenue figures or performance
          metrics are claimed anywhere on this site, and nothing here should be read as a case study
          of a paying engagement.
        </p>
        <p>
          No testimonials or client reviews appear on this site. If any are published later they
          will be attributed and verifiable — not written in-house and not edited into looking
          real.
        </p>
      </Clause>

      <Clause heading="Security testing authorization">
        <p className="text-ink">{AUTHORIZATION_NOTICE}</p>
        <p>Before any assessment begins, the following must exist in writing:</p>
        <ul>
          <li>Authorization from the party that owns or legally controls the target system.</li>
          <li>A defined scope: the hosts, domains, applications and accounts in and out of bounds.</li>
          <li>An agreed testing window and a named contact reachable during it.</li>
          <li>Agreed limits on intrusive techniques, and no testing that degrades a live service.</li>
        </ul>
        <p>
          Third-party systems, shared platforms and vendor infrastructure are out of scope unless
          that vendor has given its own documented permission. Requests to test a system the
          requester does not control, or to work without written authorization, are declined.
        </p>
        <p>
          Deliverables are defensive: reproducible findings, impact, and the remediation steps needed
          to close them. BRONAXIS does not supply exploitation tooling, weaponised proof-of-concept
          code, or techniques for evading a third party's monitoring.
        </p>
      </Clause>

      <Clause heading="What is promised">
        <p>
          Systems are built to an agreed specification, tested, and documented. Timelines and
          estimates are honest estimates, not fixed dates, and they move when scope moves.
        </p>
        <p>
          What is not promised: a specific revenue, ranking or conversion outcome. Automation removes
          manual work reliably; it does not guarantee a business result, and any provider claiming
          otherwise is guessing.
        </p>
        <p>
          A security assessment reports what was found within the agreed scope and window. No
          assessment can prove a system has no remaining vulnerabilities.
        </p>
      </Clause>

      <Clause heading="Third-party services">
        <p>
          Most systems depend on services BRONAXIS does not own — automation platforms, model
          providers, hosting, CRMs, email infrastructure. Their terms, availability, rate limits and
          pricing are theirs. Subscription costs are the client's and are quoted separately from
          build cost.
        </p>
      </Clause>

      <Clause heading="Ownership">
        <p>
          On final payment, the client owns the deliverables built for them: source code, workflows,
          configuration and documentation. BRONAXIS keeps the right to reuse its own generic
          libraries, patterns and internal tooling — never client data, credentials or
          business-specific logic.
        </p>
      </Clause>

      <Clause heading="Confidentiality">
        <p>
          Client systems, data and documents are treated as confidential and are not discussed,
          published or used as examples without written permission. Access is requested at the
          lowest level that does the job and handed back when the work ends.
        </p>
      </Clause>

      <Clause heading="Liability and law">
        <p>
          This website is provided as is, without warranty, and BRONAXIS is not liable for decisions
          made on the basis of information published here. Liability for paid work, and the law and
          venue that govern it, are set out in the signed engagement agreement for that project.
        </p>
      </Clause>

      <Clause heading="Questions">
        <p>
          Anything unclear here is worth asking about before work starts. Write to{' '}
          <a href={`mailto:${CONTACT.email}?subject=Terms%20question`}>{CONTACT.email}</a>.
        </p>
      </Clause>
    </Article>
  )
}
