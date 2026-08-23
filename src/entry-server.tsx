import { renderToString } from 'react-dom/server'
import { App } from './App'

/**
 * Build-time entry. `scripts/prerender.mjs` imports this bundle, renders every
 * route to HTML and writes the files, so each URL is a complete document before
 * any JavaScript runs. The route table is re-exported so the script has a single
 * source of truth for paths and metadata.
 */
export { NOT_FOUND_ROUTE, ROUTES } from './routes'
export { SITE_URL } from './data/site'

export function render(path: string): string {
  return renderToString(<App path={path} />)
}
