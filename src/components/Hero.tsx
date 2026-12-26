import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { person } from '../data/profile'
import { useApp } from '../lib/app-context'
import { scrollToId } from '../lib/scroll'
import { currentTheme, type Theme } from '../lib/theme'
import type { FieldHandle } from '../gl/field'
import { ArrowDown, ArrowRight, ArrowUpRight, Download, GitHub } from './Icons'

function Field() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let handle: FieldHandle | null = null
    let cancelled = false
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Start the shader on the first sign of a person (pointer, touch, scroll or key),
    // so it never competes with page load. Until then the CSS dot grid stands in.
    const events = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const
    const boot = () => {
      events.forEach((ev) => window.removeEventListener(ev, boot))
      import('../gl/field').then(({ createField }) => {
        if (cancelled || !ref.current) return
        handle = createField(ref.current, { reducedMotion, theme: currentTheme() })
        if (handle) setReady(true)
      })
    }
    if (!reducedMotion) events.forEach((ev) => window.addEventListener(ev, boot, { passive: true, once: true }))
    const onTheme = (e: Event) => handle?.setTheme((e as CustomEvent<Theme>).detail)
    window.addEventListener('themechange', onTheme)
    return () => {
      cancelled = true
      events.forEach((ev) => window.removeEventListener(ev, boot))
      window.removeEventListener('themechange', onTheme)
      handle?.destroy()
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent_98%)]">
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ${ready ? 'opacity-0' : 'opacity-60'}`}
        style={{
          backgroundImage: 'radial-gradient(var(--dot) 1.1px, transparent 1.7px)',
          backgroundSize: '26px 26px',
          maskImage: 'linear-gradient(to bottom, black 10%, transparent 92%)',
        }}
      />
      <canvas ref={ref} className={`absolute inset-0 size-full transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  )
}

function Clock() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = window.setInterval(tick, 15_000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <span className="num">
      IST {time || '--:--'}
    </span>
  )
}

const PROOF = [
  { id: 'flashcart', value: '0', label: 'units oversold, 2,000 concurrent buyers' },
  { id: 'citewise', value: '0.745', label: 'nDCG@10 on BEIR SciFact' },
  { id: 'shelfsense', value: '+20%', label: 'NDCG@10 from a LightGBM re-ranker' },
] as const

export function Hero() {
  const app = useApp()
  const toContact = (e: MouseEvent) => {
    e.preventDefault()
    scrollToId('contact')
  }

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col pt-16">
      <Field />
      <div className="container-x flex flex-1 flex-col justify-end pb-10 pt-16 md:pb-14">
        <div className="eyebrow rise flex flex-wrap items-center gap-x-4 gap-y-2" style={{ ['--d' as string]: '60ms' }}>
          <span className="text-fg">{person.name}</span>
          <span aria-hidden="true" className="h-px w-6 bg-line-strong" />
          <span>{person.role}</span>
          <span aria-hidden="true" className="h-px w-6 bg-line-strong" />
          <Clock />
          <span className="flex items-center gap-2 text-fg">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            Open to software engineering roles
          </span>
        </div>

        <h1
          id="hero-title"
          className="mt-7 max-w-[15ch] text-[clamp(2.7rem,7.4vw,6.9rem)] font-semibold leading-[0.95] tracking-[-0.045em]"
        >
          Backend systems and AI that hold up <span className="text-accent">under load.</span>
        </h1>

        <div className="mt-8 grid gap-8 md:grid-cols-12 md:items-end">
          <p className="rise text-lg leading-relaxed text-muted md:col-span-6 md:text-xl" style={{ ['--d' as string]: '160ms' }}>
            I’m a software engineer ({person.education}). I build Go and Python services, retrieval-augmented
            generation and recommenders, and I measure them before I call them done.
          </p>
          <div className="rise flex flex-wrap gap-3 md:col-span-6 md:justify-end" style={{ ['--d' as string]: '240ms' }}>
            <a
              href={person.resume}
              download
              className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-medium text-accent-ink transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Download /> Download résumé
            </a>
            <a
              href={person.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 font-medium transition-colors hover:border-fg"
            >
              <GitHub /> GitHub <ArrowUpRight className="opacity-60" />
            </a>
            <a
              href="#contact"
              onClick={toContact}
              className="inline-flex h-12 items-center gap-2 rounded-full px-4 font-medium text-muted transition-colors hover:text-fg"
            >
              Get in touch <ArrowRight />
            </a>
          </div>
        </div>

        <ul className="rise mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3" style={{ ['--d' as string]: '320ms' }}>
          {PROOF.map((p) => (
            <li key={p.id} className="bg-bg">
              <button
                type="button"
                onClick={() => app.openCase(p.id)}
                className="group flex w-full items-baseline gap-3 px-5 py-4 text-left transition-colors hover:bg-surface"
              >
                <span className="text-2xl font-semibold tracking-tight text-fg">{p.value}</span>
                <span className="text-sm text-muted">{p.label}</span>
                <ArrowUpRight className="ml-auto shrink-0 self-center text-subtle transition-colors group-hover:text-accent" />
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => scrollToId('work')}
          className="eyebrow mt-8 hidden items-center gap-2 self-start transition-colors hover:text-fg md:flex"
        >
          <ArrowDown /> Scroll to selected work
        </button>
      </div>
    </section>
  )
}
