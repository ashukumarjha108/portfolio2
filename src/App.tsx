import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import { person } from './data/profile'
import { projectById, type Project } from './data/projects'
import { AppContext, type AppApi } from './lib/app-context'
import { copyText } from './lib/clipboard'
import { observeReveals } from './lib/reveal'
import { pauseScroll, startSmoothScroll } from './lib/scroll'
import { currentTheme, setTheme } from './lib/theme'
import { Contact, Footer } from './components/Contact'
import { EarlierWork } from './components/EarlierWork'
import { Experience } from './components/Experience'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { RaceLab } from './components/RaceLab'
import { RetrievalChart } from './components/RetrievalChart'
import { Skills } from './components/Skills'
import { Toast } from './components/Toast'
import { Work } from './components/Work'

type CaseId = Project['id']

const CaseStudy = lazy(() => import('./components/CaseStudy').then((m) => ({ default: m.CaseStudy })))
const CommandPalette = lazy(() => import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette })))
const CASE_RE = /^#case\/([a-z]+)$/

function caseFromHash(): CaseId | null {
  const m = window.location.hash.match(CASE_RE)
  return m && m[1]! in projectById ? (m[1] as CaseId) : null
}

export function App() {
  const [caseId, setCaseId] = useState<CaseId | null>(null)
  const [palette, setPalette] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  // keep a lazily loaded overlay mounted after first use so its exit animation can run
  const [caseLoaded, setCaseLoaded] = useState(false)
  const [paletteLoaded, setPaletteLoaded] = useState(false)
  const pushed = useRef(false)
  const race = useRef<(() => void) | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  // deep links: #case/<id> opens a case study; the back button closes it
  useEffect(() => {
    const sync = () => setCaseId(caseFromHash())
    sync()
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  useEffect(() => {
    ;(window as Window & { __appReady?: boolean }).__appReady = true
    observeReveals()
    void startSmoothScroll()
    // fetch the overlays once the page is idle, so the first Cmd+K never drops keystrokes
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    const preload = () => {
      void import('./components/CommandPalette')
      void import('./components/CaseStudy')
    }
    if (w.requestIdleCallback) w.requestIdleCallback(preload, { timeout: 4000 })
    else window.setTimeout(preload, 2500)
  }, [])

  useEffect(() => {
    pauseScroll(Boolean(caseId) || palette)
    if (caseId) setCaseLoaded(true)
    if (palette) setPaletteLoaded(true)
  }, [caseId, palette])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest('input, textarea, [contenteditable="true"]')
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((p) => !p)
      } else if (e.key === '/' && !typing && !palette) {
        e.preventDefault()
        setPalette(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [palette])

  const showToast = useCallback((message: string) => {
    window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(() => setToast(null), 2400)
  }, [])

  const openCase = useCallback((id: CaseId) => {
    setPalette(false)
    if (caseFromHash() === id) {
      setCaseId(id)
      return
    }
    if (caseFromHash()) history.replaceState(null, '', `#case/${id}`)
    else {
      history.pushState(null, '', `#case/${id}`)
      pushed.current = true
    }
    setCaseId(id)
  }, [])

  const closeCase = useCallback(() => {
    if (pushed.current && caseFromHash()) {
      pushed.current = false
      history.back()
    } else {
      history.replaceState(null, '', window.location.pathname + window.location.search)
      setCaseId(null)
    }
  }, [])

  const api = useMemo<AppApi>(
    () => ({
      openCase,
      openPalette: () => setPalette(true),
      toast: showToast,
      copyEmail: () => {
        void copyText(person.email).then((ok) =>
          showToast(ok ? `Copied ${person.email}` : `Couldn’t copy. The address is ${person.email}`),
        )
      },
      toggleTheme: (origin) => setTheme(currentTheme() === 'dark' ? 'light' : 'dark', origin),
      replayRace: () => race.current?.(),
      registerRace: (fn) => {
        race.current = fn
      },
    }),
    [openCase, showToast],
  )

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <AppContext.Provider value={api}>
          <a href="#main" className="sr-only-focusable">
            Skip to content
          </a>
          <div data-shell>
            <Header />
          </div>
          <main id="main" tabIndex={-1} data-shell className="outline-none">
            <Hero />
            <Work />
            <RaceLab />
            <RetrievalChart />
            <Experience />
            <Skills />
            <EarlierWork />
            <Contact />
          </main>
          <div data-shell>
            <Footer />
          </div>
          <Suspense fallback={null}>
            {caseLoaded || caseId ? <CaseStudy id={caseId} onClose={closeCase} onOpen={openCase} /> : null}
            {paletteLoaded || palette ? <CommandPalette open={palette} onClose={() => setPalette(false)} /> : null}
          </Suspense>
          <Toast message={toast} />
        </AppContext.Provider>
      </LazyMotion>
    </MotionConfig>
  )
}
