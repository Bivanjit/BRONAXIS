import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import './styles/index.css'

const container = document.getElementById('root')

if (container) {
  const app = <App path={window.location.pathname} />
  // Production HTML is prerendered, so hydrate it. During `vite dev` the root is
  // empty and there is nothing to hydrate.
  //
  // StrictMode is deliberately absent: its dev-only double mount disposes the
  // WebGL geometries the hero scene memoises, which breaks the visualisation in
  // development while telling us nothing useful about production.
  if (container.firstElementChild) hydrateRoot(container, app)
  else createRoot(container).render(app)
}
