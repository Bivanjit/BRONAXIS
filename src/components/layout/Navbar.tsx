import { useState } from 'react'
const links=[['Services','#services'],['Work','#work'],['Process','#process'],['About','#about'],['Contact','#contact']]
export function Navbar(){
 const [open,setOpen]=useState(false)
 return <header className="site-nav"><div className="shell nav-inner"><a className="brand-lockup" href="/" aria-label="BRONAXIS home"><img src="/images/bronaxis-mark.png" alt=""/><span>BRONAXIS</span></a><nav className={open?'nav-links nav-mobile':'nav-links'} aria-label="Main navigation">{links.map(([label,href])=><a key={label} href={href} onClick={()=>setOpen(false)}>{label}</a>)}</nav><a className="nav-cta" href="#contact">Start a project ↗</a><button className="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?'×':'☰'}</button></div></header>
}
