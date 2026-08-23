import { Footer } from './components/layout/Footer'
import { Navbar } from './components/layout/Navbar'
import { useDocumentMeta } from './lib/meta'
import { RouterProvider, useRouter } from './lib/router'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Privacy } from './pages/Privacy'
import { Terms } from './pages/Terms'
import { resolveRoute } from './routes'

function Page({ path }: { path: string }) {
  switch (path) {
    case '/':
      return <Home />
    case '/privacy':
      return <Privacy />
    case '/terms':
      return <Terms />
    default:
      return <NotFound />
  }
}

function Shell() {
  const { path } = useRouter()
  useDocumentMeta(resolveRoute(path))

  return (
    <>
      <a href="#main" className="sr-only-focusable btn btn-primary focus:top-4 focus:left-4 focus:z-60">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Page path={path} />
      </main>
      <Footer />
    </>
  )
}

export function App({ path }: { path: string }) {
  return (
    <RouterProvider initialPath={path}>
      <Shell />
    </RouterProvider>
  )
}
