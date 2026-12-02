import { useState } from 'react'

const services = [
  { n: '01', title: 'AI automation', copy: 'Put repetitive work on autopilot. Connect tools, route information and use AI where judgement matters.', tags: ['Workflow automation', 'AI agents', 'n8n and integrations'], tone: 'blue' },
  { n: '02', title: 'Software and web', copy: 'Fast, dependable websites and applications built around the way your team actually works.', tags: ['Web applications', 'Dashboards', 'APIs and databases'], tone: 'light' },
  { n: '03', title: 'Security testing', copy: 'Find weaknesses before someone else does. Clear assessments, practical findings and remediation guidance.', tags: ['Authorized website assessments', 'Vulnerability reviews', 'Remediation'], tone: 'dark' },
  { n: '04', title: 'Digital systems', copy: 'Bring disconnected tools together with reliable integrations, data flows and internal systems.', tags: ['System integrations', 'Internal tools', 'Data workflows'], tone: 'red' },
]
const projects = [
  { eyebrow: 'AI OPERATIONS', title: 'Request triage, without the busywork.', copy: 'A workflow that classifies incoming requests, routes them to the right place and keeps teams moving.', tag: 'Automation' },
  { eyebrow: 'EDUCATION TECHNOLOGY', title: 'Tools that make learning measurable.', copy: 'SmartPrep Axom brings practice, mock tests and exam preparation into one focused experience.', tag: 'Product systems' },
  { eyebrow: 'RESEARCH AND HARDWARE', title: 'Project Kavach.', copy: 'A CubeSat prototype exploring melanin-based radiation shielding and practical space systems.', tag: 'Research' },
]
function Arrow(){return <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none"><path d="M3.5 12.5 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
function ProjectIcon({kind}:{kind:'automation'|'education'|'research'}) {
  if(kind==='automation') return <svg aria-hidden="true" viewBox="0 0 96 96" className="work-icon"><rect x="9" y="36" width="18" height="24" rx="5"/><rect x="69" y="12" width="18" height="24" rx="5"/><rect x="69" y="60" width="18" height="24" rx="5"/><path d="M27 48h18m0 0V24h24M45 48v24h24M39 42l6 6-6 6M63 18l6 6-6 6M63 66l6 6-6 6"/></svg>
  if(kind==='education') return <svg aria-hidden="true" viewBox="0 0 96 96" className="work-icon"><path d="m8 34 40-20 40 20-40 20L8 34Z"/><path d="M24 43v20c14 12 34 12 48 0V43M88 34v28"/><circle cx="88" cy="68" r="4"/></svg>
  return <svg aria-hidden="true" viewBox="0 0 96 96" className="work-icon"><path d="M48 8 58 36 88 48 58 60 48 88 38 60 8 48 38 36 48 8Z"/><circle cx="48" cy="48" r="9"/><path d="M68 18 78 8M18 78 8 88"/></svg>
}
export function Home() {
  const [emailCopied, setEmailCopied] = useState(false)
  const copyEmail = async () => { try { await navigator.clipboard.writeText('contact@bronaxis.in'); setEmailCopied(true); window.setTimeout(() => setEmailCopied(false), 1800) } catch { window.location.href = 'mailto:contact@bronaxis.in' } }
  return <div className="site-page">
    <div className="announcement"><span>BRONAXIS STUDIO</span><span>AI automation · Software · Digital systems</span></div>
    <section className="hero shell">
      <div className="hero-copy">
        <p className="eyebrow"><span className="live-dot"/> INDEPENDENT DIGITAL SYSTEMS STUDIO</p>
        <h1>Good ideas deserve <span>better systems.</span></h1>
        <p className="hero-lede">BRONAXIS builds software, automation and digital infrastructure that helps people do meaningful work with less friction.</p>
        <div className="hero-actions"><a className="button button-dark" href="#services">Explore what we do <Arrow/></a><a className="text-link" href="#contact">Talk about a project <Arrow/></a></div>
        <div className="hero-note"><span>BUILT WITH INTENT</span><span>Designed for real work, not demos.</span></div>
      </div>
      <div className="hero-art" aria-label="BRONAXIS brand mark">
        <div className="art-glow"/><img src="/images/bronaxis-mark.png" alt="BRONAXIS geometric mark" /><div className="art-caption"><span>BRONAXIS</span><span>Ideas into infrastructure.</span></div>
      </div>
    </section>
    <section className="category-strip"><div className="shell category-inner"><span>WHAT WE BUILD</span><a href="#services">Automation</a><a href="#services">Software</a><a href="#services">Security</a><a href="#services">Integrations</a><a href="#work">Selected work</a></div></section>
    <section className="section shell" id="services">
      <div className="section-heading"><div><p className="eyebrow">CAPABILITIES</p><h2>The right tools. <span>For the work ahead.</span></h2></div><p>From a single workflow to a complete product, we build systems that solve specific problems and keep working after launch.</p></div>
      <div className="service-grid">{services.map(s=><article className={'service-card '+s.tone} key={s.n}><div className="card-top"><span>{s.n} / 04</span><span className="card-arrow" aria-hidden="true">{s.n==='03'?<svg viewBox="0 0 24 24"><path d="M12 3 20 6v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg>:s.n==='04'?<svg viewBox="0 0 24 24"><rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="8.5" y="15" width="7" height="6" rx="1"/><path d="M6.5 11v2h11v-2M12 13v2"/></svg>:<svg viewBox="0 0 24 24"><path d="M4 7h6l2 3h8M4 17h6l2-3h8"/><circle cx="4" cy="7" r="1.5"/><circle cx="4" cy="17" r="1.5"/><circle cx="20" cy="10" r="1.5"/><circle cx="20" cy="14" r="1.5"/></svg>}</span></div><div><h3>{s.title}</h3><p>{s.copy}</p></div><ul>{s.tags.map(t=><li key={t}>{t}</li>)}</ul></article>)}</div>
    </section>
    <section className="feature-band"><div className="shell feature-content"><div><p className="eyebrow">A BETTER WAY TO BUILD</p><h2>Less manual work.<br/><span>More room to think.</span></h2></div><div className="feature-side"><p>Good technology should make the complicated feel manageable. We focus on clear outcomes, thoughtful engineering and systems people can actually use.</p><a className="text-link" href="#process">How we work <Arrow/></a></div></div></section>
    <section className="section shell" id="work">
      <div className="section-heading"><div><p className="eyebrow">SELECTED WORK</p><h2>Made to work. <span>Built to matter.</span></h2></div><p>A few examples of the products, experiments and systems shaped by the studio.</p></div>
      <div className="work-rail">{projects.map((p,i)=><article className={'work-card work-'+i} key={p.title}><div className="work-visual"><span className="work-index">0{i+1}</span><ProjectIcon kind={i===0?'automation':i===1?'education':'research'} /><span className="work-tag">{p.tag}</span></div><div className="work-copy"><p className="eyebrow">{p.eyebrow}</p><h3>{p.title}</h3><p>{p.copy}</p></div></article>)}</div>
    </section>
    <section className="process-section" id="process"><div className="shell"><div className="section-heading"><div><p className="eyebrow">THE PROCESS</p><h2>Clear from day one. <span>Useful long after.</span></h2></div><p>No mystery handoffs. No unnecessary complexity. Just a focused path from problem to working system.</p></div><div className="steps"><article><span>01</span><h3>Understand</h3><p>Start with the problem, the people and the outcome that matters.</p></article><article><span>02</span><h3>Design</h3><p>Map the simplest system that can reliably do the job.</p></article><article><span>03</span><h3>Build</h3><p>Develop, test and refine with real use cases in mind.</p></article><article><span>04</span><h3>Support</h3><p>Document the work and help your team own what ships.</p></article></div></div></section>
    <section className="about-section shell" id="about"><div className="about-mark"><img src="/logo.jpg" alt="BRONAXIS logo"/></div><div className="about-copy"><p className="eyebrow">ABOUT BRONAXIS</p><h2>Small studio. <span>Serious about the details.</span></h2><p>BRONAXIS is an independent digital systems studio founded by Bivanjit Paul. The work spans AI automation, software development, security assessment and product engineering.</p><p>We value practical thinking, direct communication and technology that earns its place.</p><a className="text-link" href="https://bivan.bronaxis.in" target="_blank" rel="noreferrer">Meet the founder <Arrow/></a></div></section>
    <section className="contact-section" id="contact"><div className="shell contact-inner"><div><p className="eyebrow">HAVE SOMETHING IN MIND?</p><h2>Let's make it <span>work better.</span></h2><p>Tell us what you're trying to solve. We'll take it from there.</p></div><div className="contact-actions"><a className="button button-white" href="mailto:contact@bronaxis.in">Start a conversation <Arrow/></a><button className="copy-email" onClick={copyEmail}><span className="contact-copy-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 3h10a2 2 0 0 1 2 2v10"/></svg></span>{emailCopied?'Email copied':'contact@bronaxis.in'}</button></div></div></section>
  </div>
}
