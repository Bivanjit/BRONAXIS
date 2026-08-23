# BRONAXIS

Marketing site for BRONAXIS — AI automation, software development and digital systems.

Static, prerendered, no backend. Three URLs, one 404 page, four production dependencies.

## Stack

| | |
| --- | --- |
| Build | Vite 8, TypeScript 5.9 |
| UI | React 19 |
| Styles | Tailwind CSS v4 (CSS-first `@theme` in `src/styles/index.css`) |
| Type | Instrument Serif / Plus Jakarta Sans / Inter, self-hosted woff2 |
| 3D | React Three Fiber + three, lazy-loaded |
| Routing | `src/lib/router.tsx` — the History API, ~130 lines |
| Motion | One shared `IntersectionObserver` + CSS transitions |

No animation library, no router library, no UI kit, no icon package. Every glyph in
`src/components/ui/Glyphs.tsx` is drawn on the same 24-unit grid.

## Commands

```bash
npm install
npm run dev        # vite dev server
npm run build      # typecheck, bundle, then prerender every route to static HTML
npm run preview    # serve ./dist exactly as it will be deployed
npm run typecheck
npm run fonts      # re-download the self-hosted woff2 subsets
npm run images     # redraw the OG card and icons, prepare the About portrait
```

`npm run build` runs four steps: `tsc -b`, a client build, an SSR build into
`dist-ssr/`, and `scripts/prerender.mjs`, which renders each route and writes its own
`<title>`, description, Open Graph tags and canonical URL. Every rewrite is asserted —
if a tag in `index.html` is reformatted, the build fails instead of shipping the
homepage's metadata on every page. `dist/sitemap.xml` is generated from the same route
table.

Deploy `dist/` to any static host. Clean URLs are real directories (`/privacy` →
`privacy/index.html`), so no rewrite rules are needed; point the host's 404 handler at
`404.html`.

## Content

Everything a non-developer would want to change lives in `src/data/`:

| File | Holds |
| --- | --- |
| `site.ts` | brand, contact details, socials, `SITE_URL`, nav, the security authorization notice |
| `services.ts` | the six services and their capability lists |
| `work.ts` | featured projects and their labels |
| `process.ts` | the four process steps |
| `../routes.ts` | the URL list and per-page `<title>` / description |

### Changing the domain

`SITE_URL` in `src/data/site.ts` is the single source for canonical URLs, Open Graph
URLs and the sitemap. Change it there, then update the absolute `https://bronaxis.com`
URLs in `index.html` (the `og:image` and the JSON-LD block) and the `Sitemap:` line in
`public/robots.txt`.

### Typography

Three faces, one job each, declared as tokens in `src/styles/index.css` so no component
names a family directly:

| Token | Face | Used for |
| --- | --- | --- |
| `--font-display` | Instrument Serif 400 | `.display-xl` / `.display-lg` headlines |
| `--font-mid` | Plus Jakarta Sans 400–700 | wordmark, subheads, labels, buttons, nav |
| `--font-sans` | Inter 400–600 | body copy, form fields, everything quiet |

`npm run fonts` re-downloads the latin subsets from Google Fonts into `public/fonts/` and
rewrites `src/styles/fonts.css`. To swap a face, edit the `FACES` array in
`scripts/fetch-fonts.mjs`, run the script, and point the matching token at the new family.

`font-synthesis-weight: none` is set globally, so a weight that is not inside a declared
axis will render at the nearest real weight instead of being faked. Instrument Serif ships
one weight — do not ask for a bold display headline without downloading one.

Soria was considered for the display role and dropped: it is not on Google Fonts and has
no free licence, so it cannot be self-hosted here. Instrument Serif is the substitute.

### The About portrait

`src/components/sections/About.tsx` loads `public/images/bivanjit-paul.jpg` — 640 × 800,
a 4:5 crop the frame reserves exactly, so there is no layout shift while it loads.

That file is generated, not hand-cropped. `npm run images` looks for a source photograph
at `bivanjit-paul.jpg` beside `package.json` (or wherever `BRONAXIS_PORTRAIT` points),
centre-crops it to 4:5, and re-encodes it as a real progressive JPEG. To change the
photograph, replace the source and run the script again:

```bash
npm run images
```

The crop keeps the full height of a wide photograph and trims the sides; a photograph
taller than 4:5 is trimmed from the bottom instead, so a head is never cut off. With no
source and no file already in `public/images/`, the script draws a labelled *PORTRAIT
PENDING* plate rather than inventing a face — and it never overwrites a real photograph
with that placeholder.

### Regenerating the images

`public/og.png`, the icon PNGs and the About portrait are generated, not hand-drawn. The
Open Graph card redraws the hero's own node graph, so the link preview and the page it
opens are the same object.

```bash
npm run images
```

Needs Python with Pillow. Pillow cannot read woff2, so the card falls back to the closest
installed faces — Georgia Bold and Consolas on Windows — which keeps the headline an
editorial serif rather than a grotesque. Text is measured and shrunk to fit, so a
different face changes the size but never overflows the layout. Override the faces with
`BRONAXIS_DISPLAY_FONT` and `BRONAXIS_MONO_FONT`:

```bash
BRONAXIS_DISPLAY_FONT=/path/to/InstrumentSerif-Regular.ttf npm run images
```

The RGB constants at the top of `scripts/make-images.py` are transcribed from the
`@theme` tokens by name, so a palette change on the site can be copied across without
translation.

`public/favicon.svg` is hand-written and is what modern browsers actually use; the PNGs
cover older browsers, iOS and the web manifest. All of them draw a navy diamond on white
with the brand red at its centre, which survives both a light and a dark browser chrome.

## The project form

`src/components/sections/Contact.tsx` has no backend. Submitting composes a `mailto:`
from the field values and hands it to the visitor's own mail client. Nothing is stored on
the site and no third-party service sees it, which is what `/privacy` says.

The `<form>` carries no `action`, `method` or `encType` — the submit never leaves the
browser, so there is nothing for those attributes to describe. A `mailto:` action would
work as a no-script fallback, but Chrome treats a form action that is not an HTTPS URL as
mixed content: it warns *"This form is not secure"* and turns autofill off on every field.
With scripting unavailable the send button is swapped for a plain `mailto:` link instead,
using the same `html.js` switch as the scroll reveals (`.needs-js` / `.no-js` in
`src/styles/index.css`).

If a real endpoint is ever added it must be `https://`, `onSubmit` is the only function
that has to change — and `/privacy` has to change with it.

## Ground rules in the code

Three constraints are enforced structurally rather than by remembering them:

- **No unverifiable claims.** No client names, revenue figures or performance numbers
  appear anywhere. Personal and demo projects in `work.ts` carry a
  *Prototype / Demonstration* label.
- **No fabricated testimonials.** There is no reviews section and no review data file.
  Nothing on the site quotes a client, rates the studio or aggregates a score, and
  `/terms` says so in as many words. If real feedback is ever published it needs an
  attributable source, not a component that can be filled with placeholder text.
- **Security work requires authorization.** `AUTHORIZATION_NOTICE` in `site.ts` is one
  string rendered in the service listing, beside the contact form and in `/terms`:
  *"Security testing is performed only on systems where the client has explicit
  authorization."* The site describes assessment and remediation reporting. It contains
  no exploitation tooling or technique.

## Accessibility and motion

Semantic landmarks, a skip link, `aria-labelledby` on every section, visible focus rings
and AA contrast throughout. `prefers-reduced-motion: reduce` drops the reveals to plain
opacity and stops the schematic's flow animation.

The hero's WebGL visual is only mounted above 640px, only once it has scrolled into view,
and never under reduced motion — the SVG schematic takes its place, which is the same
diagram at a lower price. Every page's content is in the prerendered HTML, so nothing
depends on JavaScript to be readable.
