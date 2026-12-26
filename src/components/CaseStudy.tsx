import { useEffect, useRef } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { projectById, projects, type Project, type ResultTable } from '../data/projects'
import { Diagram } from './Diagram'
import { ArrowRight, ArrowUpRight, Close, GitHub } from './Icons'

function Table({ t }: { t: ResultTable }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <div className="overflow-x-auto" data-lenis-prevent>
        <table className="w-full min-w-[520px] border-collapse text-sm">
          <caption className="border-b border-line bg-surface-2 px-4 py-3 text-left font-mono text-[11px] uppercase tracking-wider text-muted">
            {t.caption}
          </caption>
          <thead>
            <tr className="border-b border-line">
              {t.columns.map((c, i) => (
                <th key={c} scope="col" className={`px-4 py-2.5 font-medium text-muted ${i === 0 ? 'text-left' : 'text-right'}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r, ri) => {
              const hi = ri === t.highlight
              return (
                <tr key={r[0]} className={`border-b border-line last:border-0 ${hi ? 'bg-accent-soft' : ''}`}>
                  {r.map((cell, ci) =>
                    ci === 0 ? (
                      <th key={ci} scope="row" className={`px-4 py-2.5 text-left font-medium ${hi ? 'text-fg' : 'text-fg/90'}`}>
                        {cell}
                        {hi ? <span className="sr-only"> (shipped default)</span> : null}
                      </th>
                    ) : (
                      <td key={ci} className={`num px-4 py-2.5 text-right ${hi ? 'font-semibold text-fg' : 'text-muted'}`}>
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {t.note ? <p className="border-t border-line px-4 py-3 text-sm text-muted">{t.note}</p> : null}
    </div>
  )
}

function Body({ p, onNext }: { p: Project; onNext: (id: Project['id']) => void }) {
  const i = projects.findIndex((x) => x.id === p.id)
  const next = projects[(i + 1) % projects.length]!
  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-10 md:px-10">
      <p className="eyebrow">
        <span className="text-accent">{p.index}</span> · Case study
      </p>
      <h2 id="case-title" className="mt-3 text-[clamp(2.4rem,6vw,4.5rem)] font-semibold leading-none">
        {p.name}
      </h2>
      <p className="mt-3 text-xl text-muted">{p.tagline}</p>
      <p className="mt-8 max-w-3xl text-lg leading-relaxed">{p.summary}</p>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        {p.repo ? (
          <a href={p.repo} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-fg px-5 text-sm font-medium text-bg transition-opacity hover:opacity-85">
            <GitHub /> Source on GitHub <ArrowUpRight className="opacity-70" />
          </a>
        ) : null}
        <ul className="flex flex-wrap gap-1.5" aria-label="Stack">
          {p.stack.map((s) => (
            <li key={s} className="rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-muted">
              {s}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-16 grid gap-10 md:grid-cols-12">
        <section className="md:col-span-4" aria-labelledby="case-problem">
          <h3 id="case-problem" className="eyebrow">
            The problem
          </h3>
          <p className="mt-3 leading-relaxed">{p.problem}</p>
        </section>
        <section className="md:col-span-8" aria-labelledby="case-how">
          <h3 id="case-how" className="eyebrow">
            How it works
          </h3>
          <ol className="mt-3 space-y-3">
            {p.how.map((step, k) => (
              <li key={k} className="grid grid-cols-[2rem_1fr] gap-2 leading-relaxed">
                <span className="num font-mono text-sm text-accent">{String(k + 1).padStart(2, '0')}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="mt-14" aria-label="Architecture">
        <div className="rounded-3xl border border-line bg-surface p-4 md:p-6">
          <Diagram id={p.id} />
        </div>
      </section>

      {p.results.length || p.facts.length ? (
        <section className="mt-16" aria-labelledby="case-results">
          <h3 id="case-results" className="eyebrow">
            Measured results
          </h3>
          <div className="mt-4 space-y-5">
            {p.results.map((t) => (
              <Table key={t.caption} t={t} />
            ))}
          </div>
          {p.facts.length ? (
            <ul className="mt-6 grid gap-3 md:grid-cols-2">
              {p.facts.map((f) => (
                <li key={f} className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed">
                  {f}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {p.decisions.length ? (
        <section className="mt-16" aria-labelledby="case-decisions">
          <h3 id="case-decisions" className="eyebrow">
            Decisions and their cost
          </h3>
          <dl className="mt-4 divide-y divide-line rounded-2xl border border-line">
            {p.decisions.map((d) => (
              <div key={d.choice} className="grid gap-2 px-5 py-4 md:grid-cols-12 md:gap-6">
                <dt className="font-medium md:col-span-4">{d.choice}</dt>
                <dd className="text-sm leading-relaxed text-muted md:col-span-4">
                  <span className="sr-only">Why: </span>
                  {d.why}
                </dd>
                <dd className="text-sm leading-relaxed text-muted md:col-span-4">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-subtle">Cost · </span>
                  {d.cost}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section className="mt-16" aria-labelledby="case-limits">
        <h3 id="case-limits" className="eyebrow">
          Honest limits
        </h3>
        <ul className="mt-4 space-y-2">
          {p.limits.map((l) => (
            <li key={l} className="flex gap-3 leading-relaxed">
              <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
              {l}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-20 border-t border-line pt-8">
        <button type="button" onClick={() => onNext(next.id)} className="group flex w-full items-center justify-between gap-4 text-left">
          <span>
            <span className="eyebrow block">Next case study</span>
            <span className="mt-2 block text-3xl font-semibold tracking-tight transition-colors group-hover:text-accent">{next.name}</span>
          </span>
          <ArrowRight className="size-6 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  )
}

export function CaseStudy({ id, onClose, onOpen }: { id: Project['id'] | null; onClose: () => void; onOpen: (id: Project['id']) => void }) {
  const panel = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const p = id ? projectById[id] : null

  useEffect(() => {
    if (!p) return
    const opener = document.activeElement as HTMLElement | null
    const shell = document.querySelectorAll<HTMLElement>('[data-shell]')
    shell.forEach((el) => el.setAttribute('inert', ''))
    document.documentElement.style.overflow = 'hidden'
    closeBtn.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        if (!f.length) return
        const first = f[0]!
        const last = f[f.length - 1]!
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      shell.forEach((el) => el.removeAttribute('inert'))
      document.documentElement.style.overflow = ''
      opener?.focus?.({ preventScroll: true })
    }
  }, [p, onClose])

  useEffect(() => {
    panel.current?.scrollTo({ top: 0 })
  }, [id])

  return (
    <AnimatePresence>
      {p ? (
        <m.div
          key="case"
          className="fixed inset-0 z-50 flex items-end justify-center md:items-stretch"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="absolute inset-0 bg-bg/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
          <m.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-title"
            data-lenis-prevent
            className="relative mt-10 h-[calc(100svh-2.5rem)] w-full max-w-6xl overflow-y-auto overscroll-contain rounded-t-3xl border border-line bg-bg shadow-2xl md:mx-6 md:my-6 md:h-auto md:rounded-3xl"
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 32, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-bg/85 px-5 py-3 backdrop-blur-xl md:px-10">
              <p className="font-mono text-[12px] uppercase tracking-wider text-muted">
                <span className="text-accent">{p.index}</span> · {p.name}
              </p>
              <button
                ref={closeBtn}
                type="button"
                onClick={onClose}
                className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm text-muted transition-colors hover:border-fg hover:text-fg"
              >
                <Close /> Close <kbd className="hidden font-mono text-[11px] text-subtle sm:inline">Esc</kbd>
              </button>
            </div>
            <Body p={p} onNext={onOpen} />
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  )
}
