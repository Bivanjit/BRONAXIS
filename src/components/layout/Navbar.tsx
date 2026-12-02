import { useState } from 'react'
const links=[['Services','#services'],['Work','#work'],['Process','#process'],['About','#about'],['Contact','#contact']]
export function Navbar(){
 const [open,setOpen]=useState(false)
 return <header className="site-nav"><div className="shell nav-inner"><a className="brand-lockup" href="/" aria-label="BRONAXIS home"><img src="/images/bronaxis-mark.png" alt=""/><span>BRONAXIS</span></a><nav className={open?'nav-links nav-mobile':'nav-links'} aria-label="Main navigation">{links.map(([label,href])=><a key={label} href={href} onClick={()=>setOpen(false)}>{label}</a>)}</nav><a className="nav-cta" href="#contact">Start a project <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 12.5 12 4M5 4h7v7"/></svg></a><button className="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?'×':'☰'}</button></div></header>
}
