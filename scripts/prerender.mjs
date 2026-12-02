/**
 * Static site generation.
 *
 * `vite build` produces dist/index.html with hashed asset links; `vite build
 * --ssr` produces dist-ssr/entry-server.js. This script renders every route with
 * the server bundle, rewrites the per-route head tags in the template, and
 * writes one complete HTML file per URL.
 *
 * Every rewrite is asserted. If a tag in index.html is renamed or reformatted,
 * the build fails here instead of silently shipping the homepage's metadata on
 * every page.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const dist = join(root, 'dist')

const serverEntry = pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href
const { render, ROUTES, NOT_FOUND_ROUTE, SITE_URL } = await import(serverEntry)

const template = await readFile(join(dist, 'index.html'), 'utf8')

const escape = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** Replaces exactly one match, or throws with the pattern that went stale. */
function replaceOnce(html, pattern, replacement, label) {
  const matches = html.match(pattern)
  if (!matches) throw new Error(`prerender: no match for ${label} — check index.html`)
  return html.replace(pattern, () => replacement)
}

function buildPage(route, appHtml) {
  const canonical = route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`
  const title = escape(route.title)
  const description = escape(route.description)
  const ogDescription = escape(route.ogDescription ?? route.description)

  let html = template
  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`, '<title>')
  html = replaceOnce(
    html,
    /<meta name="description" content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="${description}" />`,
    'meta description',
  )
  html = replaceOnce(
    html,
    /<meta property="og:title" content="[\s\S]*?"\s*\/>/,
    `<meta property="og:title" content="${title}" />`,
    'og:title',
  )
  html = replaceOnce(
    html,
    /<meta property="og:description" content="[\s\S]*?"\s*\/>/,
    `<meta property="og:description" content="${ogDescription}" />`,
    'og:description',
  )
  html = replaceOnce(
    html,
    /<meta property="og:url" content="[\s\S]*?"\s*\/>/,
    `<meta property="og:url" content="${canonical}" />`,
    'og:url',
  )
  html = replaceOnce(
    html,
    /<link rel="canonical" href="[\s\S]*?"\s*\/>/,
    `<link rel="canonical" href="${canonical}" />`,
    'canonical',
  )
  html = replaceOnce(
    html,
    /<!--head-->/,
    route.noindex ? '<meta name="robots" content="noindex, follow" />' : '',
    'head marker',
  )
  html = replaceOnce(html, /<!--app-->/, appHtml, 'app marker')

  return html
}

/** '/' → dist/index.html, '/privacy' → dist/privacy/index.html (clean URLs). */
function outputPath(path) {
  if (path === '/') return join(dist, 'index.html')
  return join(dist, path.replace(/^\//, ''), 'index.html')
}

const pages = [...ROUTES, { ...NOT_FOUND_ROUTE, file: join(dist, '404.html') }]

for (const route of pages) {
  const appHtml = render(route.path)
  if (!appHtml.includes('</main>')) {
    throw new Error(`prerender: ${route.path} rendered without a <main> element`)
  }
  const file = route.file ?? outputPath(route.path)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, buildPage(route, appHtml), 'utf8')
  console.log(`prerendered ${route.path.padEnd(9)} → ${file.slice(root.length + 1)}`)
}

// Generated from the same route table, so it cannot drift from what was built.
// public/robots.txt points crawlers here.
const lastmod = new Date().toISOString().slice(0, 10)
const indexable = ROUTES.filter((route) => !route.noindex)
const urls = indexable
  .map((route) => {
    const loc = route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`
    const priority = route.path === '/' ? '1.0' : '0.4'
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`
  })
  .join('\n')

await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  'utf8',
)
console.log(`sitemap      → dist/sitemap.xml (${indexable.length} urls)`)
