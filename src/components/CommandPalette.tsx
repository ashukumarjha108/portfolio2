import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { person } from '../data/profile'
import { projects } from '../data/projects'
import { useApp } from '../lib/app-context'
import { scrollToId } from '../lib/scroll'
import { ArrowRight, ArrowUpRight, Copy, Download, GitHub, LinkedIn, Moon, Play, Search } from './Icons'

type Cmd = { id: string; group: string; label: string; hint?: string; keywords?: string; icon: ReactNode; run: () => void }

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const app = useApp()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const commands = useMemo<Cmd[]>(() => {
    const go = (id: string) => () => scrollToId(id)
    const ext = (url: string) => () => window.open(url, '_blank', 'noopener')
    return [
      { id: 'n-top', group: 'Go to', label: 'Top', keywords: 'home hero start', icon: <ArrowRight />, run: go('top') },
      { id: 'n-work', group: 'Go to', label: 'Selected work', keywords: 'projects bento', icon: <ArrowRight />, run: go('work') },
      { id: 'n-lab', group: 'Go to', label: 'Lab: the flash-sale race', keywords: 'flashcart concurrency oversell sql', icon: <ArrowRight />, run: go('lab') },
      { id: 'n-ret', group: 'Go to', label: 'Lab: retrieval results', keywords: 'citewise ndcg beir rag chart', icon: <ArrowRight />, run: go('retrieval') },
      { id: 'n-exp', group: 'Go to', label: 'Experience', keywords: 'jobs scale hostiggo llumo timeline education', icon: <ArrowRight />, run: go('experience') },
      { id: 'n-skills', group: 'Go to', label: 'Skills', keywords: 'stack tools languages', icon: <ArrowRight />, run: go('skills') },
      { id: 'n-earlier', group: 'Go to', label: 'Earlier work', keywords: 'stackify chat weatherly bigstep stick hero', icon: <ArrowRight />, run: go('earlier') },
      { id: 'n-contact', group: 'Go to', label: 'Contact', keywords: 'email hire', icon: <ArrowRight />, run: go('contact') },
      ...projects.map((p) => ({
        id: `c-${p.id}`,
        group: 'Case studies',
        label: p.name,
        hint: p.tagline,
        keywords: p.stack.join(' '),
        icon: <ArrowUpRight />,
        run: () => app.openCase(p.id),
      })),
      { id: 'a-copy', group: 'Actions', label: 'Copy email address', hint: person.email, keywords: 'mail contact', icon: <Copy />, run: app.copyEmail },
      {
        id: 'a-resume',
        group: 'Actions',
        label: 'Download résumé (PDF)',
        keywords: 'cv resume',
        icon: <Download />,
        run: () => {
          const a = document.createElement('a')
          a.href = person.resume
          a.download = ''
          a.click()
        },
      },
      { id: 'a-theme', group: 'Actions', label: 'Switch light / dark theme', keywords: 'mode color appearance', icon: <Moon />, run: () => app.toggleTheme() },
      { id: 'a-race', group: 'Actions', label: 'Replay the flash-sale race', keywords: 'flashcart animation', icon: <Play />, run: app.replayRace },
      { id: 'l-gh', group: 'Links', label: 'GitHub profile', hint: person.githubLabel, icon: <GitHub />, run: ext(person.github) },
      { id: 'l-li', group: 'Links', label: 'LinkedIn', hint: person.linkedinLabel, icon: <LinkedIn />, run: ext(person.linkedin) },
      ...projects
        .filter((p) => p.repo)
        .map((p) => ({ id: `r-${p.id}`, group: 'Links', label: `${p.name} source code`, keywords: 'repo github', icon: <GitHub />, run: ext(p.repo!) })),
    ]
  }, [app])

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    if (!terms.length) return commands
    return commands
      .map((c) => {
        const hay = `${c.label} ${c.hint ?? ''} ${c.keywords ?? ''} ${c.group}`.toLowerCase()
        if (!terms.every((t) => hay.includes(t))) return null
        const score = c.label.toLowerCase().startsWith(terms[0]!) ? 0 : 1
        return { c, score }
      })
      .filter((x): x is { c: Cmd; score: number } => x !== null)
      .sort((a, b) => a.score - b.score)
      .map((x) => x.c)
  }, [q, commands])

  useEffect(() => {
    if (!open) return
    setQ('')
    setActive(0)
    const opener = document.activeElement as HTMLElement | null
    input.current?.focus({ preventScroll: true })
    document.querySelectorAll<HTMLElement>('[data-shell]').forEach((el) => el.setAttribute('inert', ''))
    return () => {
      document.querySelectorAll<HTMLElement>('[data-shell]').forEach((el) => el.removeAttribute('inert'))
      opener?.focus?.({ preventScroll: true })
    }
  }, [open])

  useEffect(() => setActive(0), [q])

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const run = (c: Cmd | undefined) => {
    if (!c) return
    onClose()
    window.setTimeout(c.run, 60)
  }

  // Keys are handled at the document level while open, reading the latest state
  // through refs, so arrows, Enter and Esc work wherever focus is, and stray
  // typing is sent to the search box.
  const latest = useRef({ results, active, run, onClose })
  latest.current = { results, active, run, onClose }
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      const { results: rs, active: at, run: go, onClose: close } = latest.current
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActive((a) => (rs.length ? (a + 1) % rs.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActive((a) => (rs.length ? (a - 1 + rs.length) % rs.length : 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        go(rs[at])
      } else if (e.key === 'Escape') {
        e.preventDefault()
        close()
      } else if (e.key === 'Tab') {
        e.preventDefault()
      } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && document.activeElement !== input.current) {
        input.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [open])

  let lastGroup = ''
  return (
    <AnimatePresence>
      {open ? (
        <m.div
          key="palette"
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div className="absolute inset-0 bg-bg/60 backdrop-blur-sm" aria-hidden="true" onClick={onClose} />
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-2xl"
            initial={{ y: -8, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -6, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="shrink-0 text-muted" />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Jump to a section, open a case study, copy my email…"
                className="h-14 w-full bg-transparent text-base outline-none placeholder:text-subtle"
                role="combobox"
                aria-expanded="true"
                aria-controls="cmdk-list"
                aria-activedescendant={results[active] ? `cmdk-${results[active]!.id}` : undefined}
                aria-autocomplete="list"
                aria-label="Search commands"
                autoFocus
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="shrink-0 rounded border border-line px-1.5 font-mono text-[11px] text-subtle">Esc</kbd>
            </div>
            <div ref={listRef} id="cmdk-list" role="listbox" aria-label="Commands" className="max-h-[52vh] overflow-y-auto p-2" data-lenis-prevent>
              {results.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-muted">No matches. Try “email”, “flashcart” or “theme”.</p>
              ) : (
                results.map((c, i) => {
                  const header = c.group !== lastGroup ? c.group : null
                  lastGroup = c.group
                  return (
                    <div key={c.id} role="presentation">
                      {header ? (
                        <div role="presentation" className="px-3 pb-1 pt-3 font-mono text-[10.5px] uppercase tracking-wider text-subtle">
                          {header}
                        </div>
                      ) : null}
                      <div
                        id={`cmdk-${c.id}`}
                        role="option"
                        aria-selected={i === active}
                        data-index={i}
                        onMouseMove={() => setActive(i)}
                        onClick={() => run(c)}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${i === active ? 'bg-surface-2 text-fg' : 'text-muted'}`}
                      >
                        <span className={i === active ? 'text-accent' : 'text-subtle'}>{c.icon}</span>
                        <span className="font-medium text-fg">{c.label}</span>
                        {c.hint ? <span className="ml-auto truncate pl-4 text-xs text-subtle">{c.hint}</span> : null}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
            <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 font-mono text-[11px] text-subtle">
              <span>↑↓ move</span>
              <span>↵ open</span>
              <span>esc close</span>
            </div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  )
}
