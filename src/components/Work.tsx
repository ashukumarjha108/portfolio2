import type { ReactNode } from 'react'
import { projectById, type Project } from '../data/projects'
import { useApp } from '../lib/app-context'
import { trackSpotlight } from '../lib/spotlight'
import { ArrowUpRight, GitHub } from './Icons'
import { SectionHeading } from './SectionHeading'

function StockGrid() {
  return (
    <div aria-hidden="true" className="grid w-fit grid-cols-10 gap-[3px]">
      {Array.from({ length: 100 }, (_, i) => (
        <span key={i} className="size-2.5 rounded-[2px] bg-sold opacity-90 sm:size-3" />
      ))}
    </div>
  )
}

function MiniBars() {
  const bars = [
    { k: 'BM25', v: 0.697 },
    { k: 'Dense', v: 0.72 },
    { k: 'Hybrid', v: 0.745, hi: true },
    { k: '+CE', v: 0.703 },
  ]
  return (
    <div aria-hidden="true" className="flex h-28 items-end gap-2">
      {bars.map((b) => (
        <div key={b.k} className="flex flex-col items-center gap-1.5">
          <span
            className={`w-7 rounded-t-[4px] ${b.hi ? 'bg-accent' : 'bg-mark'}`}
            style={{ height: `${b.v * 120}px` }}
          />
          <span className="font-mono text-[10px] text-subtle">{b.k}</span>
        </div>
      ))}
    </div>
  )
}

function Funnel() {
  const rows = [
    { n: '5,976,479', l: 'ratings', w: '100%' },
    { n: '~210', l: 'candidates per reader', w: '58%' },
    { n: '10', l: 'ranked by LightGBM', w: '26%' },
  ]
  return (
    <div aria-hidden="true" className="space-y-2">
      {rows.map((r, i) => (
        <div key={r.l} className="flex items-center gap-3">
          <span
            className={`h-2 rounded-full ${i === 2 ? 'bg-accent' : 'bg-mark'}`}
            style={{ width: `calc(${r.w} * 0.45)` }}
          />
          <span className="font-mono text-[11px] text-muted">
            <span className="text-fg">{r.n}</span> {r.l}
          </span>
        </div>
      ))}
    </div>
  )
}

function RankBars() {
  const rows = [
    { k: 'Popularity', v: 0.0467 },
    { k: 'PureSVD', v: 0.1046 },
    { k: 'Item-KNN', v: 0.1407 },
    { k: 'Hybrid', v: 0.1689, hi: true },
  ]
  return (
    <div aria-hidden="true" className="space-y-2">
      <p className="font-mono text-[10px] uppercase tracking-wider text-subtle">NDCG@10 on 7,981 test readers</p>
      {rows.map((r) => (
        <div key={r.k} className="grid grid-cols-[5.5rem_1fr] items-center gap-3">
          <span className="font-mono text-[11px] text-muted">{r.k}</span>
          <span className="flex items-center gap-2">
            <span className={`h-2 rounded-r-[3px] ${r.hi ? 'bg-accent' : 'bg-mark'}`} style={{ width: `${(r.v / 0.2) * 72}%` }} />
            <span className="font-mono text-[11px] text-fg">{r.v.toFixed(3)}</span>
          </span>
        </div>
      ))}
    </div>
  )
}

function McpGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 70" className="h-16 w-auto text-line-strong">
      <g fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M52 35h46M122 35h40M122 35l40-22M122 35l40 22" />
      </g>
      <rect x="4" y="21" width="48" height="28" rx="7" className="fill-surface-2 stroke-line-strong" />
      <text x="28" y="39" textAnchor="middle" className="fill-muted font-mono" fontSize="10">agent</text>
      <rect x="98" y="19" width="24" height="32" rx="6" className="fill-accent" />
      <text x="110" y="39" textAnchor="middle" className="fill-accent-ink font-mono" fontSize="9" fontWeight="700">MCP</text>
      {[13, 35, 57].map((y) => (
        <circle key={y} cx="168" cy={y} r="5" className="fill-surface-2 stroke-line-strong" />
      ))}
      <text x="180" y="38" className="fill-subtle font-mono" fontSize="9">tools</text>
    </svg>
  )
}

const VISUAL: Record<Project['id'], ReactNode> = {
  flashcart: <StockGrid />,
  citewise: <MiniBars />,
  shelfsense: (
    <div className="space-y-7">
      <RankBars />
      <Funnel />
    </div>
  ),
  mcp: <McpGlyph />,
}

function ProjectCard({ p, className, big = false }: { p: Project; className: string; big?: boolean }) {
  const app = useApp()
  return (
    <article
      onPointerMove={trackSpotlight}
      className={`spotlight reveal group flex flex-col justify-between gap-8 overflow-hidden rounded-3xl border border-line bg-surface p-6 transition-colors hover:border-line-strong md:p-7 ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">
            <span className="text-accent">{p.index}</span> · {p.tagline}
          </p>
          <h3 className={`mt-3 font-semibold ${big ? 'text-4xl md:text-5xl' : 'text-3xl'}`}>
            <button
              type="button"
              onClick={() => app.openCase(p.id)}
              className="text-left after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
              aria-label={`${p.name}: open the case study`}
            >
              {p.name}
            </button>
          </h3>
        </div>
        {p.repo ? (
          <a
            href={p.repo}
            target="_blank"
            rel="noreferrer"
            className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors hover:border-fg hover:text-fg"
            aria-label={`${p.name} on GitHub`}
          >
            <GitHub />
          </a>
        ) : null}
      </div>

      <div className={big ? 'grid items-end gap-8 sm:grid-cols-[1fr_auto]' : 'space-y-6'}>
        <div>
          <p className={`font-semibold tracking-[-0.04em] ${big ? 'text-7xl md:text-8xl' : 'text-5xl'}`}>{p.metric.value}</p>
          <p className="mt-1 font-medium">{p.metric.label}</p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{p.metric.context}</p>
        </div>
        <div className={big ? 'sm:justify-self-end' : ''}>{VISUAL[p.id]}</div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <ul className="flex flex-wrap gap-1.5" aria-label="Stack">
          {p.stack.map((s) => (
            <li key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">
              {s}
            </li>
          ))}
        </ul>
        <span aria-hidden="true" className="flex shrink-0 items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-subtle transition-colors group-hover:text-accent">
          Case study <ArrowUpRight />
        </span>
      </div>
    </article>
  )
}

function Stat({
  value,
  label,
  context,
  open,
  className,
}: {
  value: string
  label: string
  context: string
  open: Project['id']
  className: string
}) {
  const app = useApp()
  return (
    <article
      onPointerMove={trackSpotlight}
      className={`spotlight reveal group relative flex flex-col justify-between gap-6 rounded-3xl border border-line bg-surface p-6 transition-colors hover:border-line-strong ${className}`}
    >
      <p className="text-4xl font-semibold tracking-[-0.04em]">{value}</p>
      <div>
        <h3 className="font-medium">
          <button
            type="button"
            onClick={() => app.openCase(open)}
            className="text-left after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
          >
            {label}
          </button>
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-muted">{context}</p>
      </div>
    </article>
  )
}

export function Work() {
  return (
    <section aria-labelledby="work-title" className="container-x py-20 md:py-32" id="work">
      <SectionHeading index="01" label="Selected work" id="work-title" title="Three systems, measured before they were called done.">
        FlashCart, CiteWise and ShelfSense each ship with tests, CI and a results file. Open a card for the design, the numbers and what is still
        missing.
      </SectionHeading>

      <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-6 lg:auto-rows-[minmax(13rem,auto)]">
        <ProjectCard p={projectById.flashcart} big className="md:col-span-2 lg:col-span-4 lg:row-span-2" />
        <ProjectCard p={projectById.citewise} className="lg:col-span-2 lg:row-span-2" />
        <ProjectCard p={projectById.shelfsense} className="lg:col-span-3 lg:row-span-2" />
        <ProjectCard p={projectById.mcp} className="lg:col-span-3" />
        <Stat
          value="0"
          label="duplicates after a crash"
          context="CiteWise ingestion, killed mid-run under 20% injected failures, then resumed."
          open="citewise"
          className="lg:col-span-1"
        />
        <Stat
          value="8.5 ms"
          label="to rank a reader’s top 10"
          context="ShelfSense hybrid ranking, p50, in-process."
          open="shelfsense"
          className="lg:col-span-1"
        />
        <Stat
          value="30 → 1"
          label="duplicate requests, one order"
          context="FlashCart idempotency keys under simultaneous retries."
          open="flashcart"
          className="md:col-span-2 lg:col-span-1"
        />
      </div>
    </section>
  )
}
