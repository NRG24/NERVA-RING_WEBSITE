import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from './ErrorBoundary.tsx'

/* A link straight to a section (/#finish). The browser looks for the
   section before React has drawn it, finds nothing and stays at the top, so
   go there once the page exists, and again as late files settle the layout.
   The visitor's own first move ends it. On a reload or Back it only steps
   in if the browser has not put the page back where it was. */
function followHash() {
  const id = decodeURIComponent(window.location.hash.slice(1))
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (!id) return
  const fresh = !nav || nav.type === 'navigate'
  const moves = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
  let mine = true
  const stop = () => { mine = false; moves.forEach((m) => window.removeEventListener(m, stop)) }
  moves.forEach((m) => window.addEventListener(m, stop, { passive: true }))
  const go = () => { if (mine) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }) }
  if (fresh) {
    requestAnimationFrame(() => requestAnimationFrame(go))
    document.fonts?.ready.then(go)
  }
  const loaded = () => {
    if (!fresh && window.scrollY > 0) return stop()
    go()
    setTimeout(() => { go(); stop() }, 400)
  }
  if (document.readyState === 'complete') loaded()
  else window.addEventListener('load', loaded, { once: true })
}

/* every entry point mounts through here, so every page gets the boundary */
export function mount(page: ReactNode) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary>{page}</ErrorBoundary>
    </StrictMode>,
  )
  followHash()
}
