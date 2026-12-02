import { SocialIcon } from '../ui/Glyphs'

const socials=[
  ['LinkedIn','https://www.linkedin.com/in/bivanjit-paul-29758a286/','linkedin'],
  ['Facebook','https://www.facebook.com/share/1AMfeqm3gA/','facebook'],
  ['Instagram','https://www.instagram.com/bronaxis/','instagram'],
] as const

export function Footer(){
  return <footer className="site-footer">
    <div className="shell footer-inner">
      <a className="footer-brand" href="/" aria-label="BRONAXIS home"><img src="/images/bronaxis-mark.png" alt=""/>BRONAXIS</a>
      <nav className="footer-socials" aria-label="Social links">
        {socials.map(([label,href,icon])=><a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}><SocialIcon name={icon} className="size-5" /><span>{label}</span></a>)}
        <a href="https://bivan.bronaxis.in" target="_blank" rel="noopener noreferrer" aria-label="Portfolio"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg><span>Portfolio</span></a>
      </nav>
      <span className="footer-meta">© {new Date().getFullYear()} BRONAXIS. Built with purpose.</span>
    </div>
  </footer>
}