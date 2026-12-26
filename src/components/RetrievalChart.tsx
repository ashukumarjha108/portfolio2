import { useEffect, useRef, useState } from 'react'
import { SectionHeading } from './SectionHeading'

type Row = { mode: string; ndcg: number; r10: number; r100: number; mrr: number; p50: string; p95: string; shipped?: boolean }

// citewise/reports/scifact.md and nfcorpus.md (BEIR test splits)
const DATA: Record<'scifact' | 'nfcorpus', { label: string; size: string; rows: Row[] }> = {
  scifact: {
    label: 'SciFact',
    size: '5,183 abstracts · 300 queries',
    rows: [
      { mode: 'BM25 (SQLite FTS5)', ndcg: 0.697, r10: 0.828, r100: 0.924, mrr: 0.662, p50: '2.9 ms', p95: '4.5 ms' },
      { mode: 'Dense (bge-small + FAISS)', ndcg: 0.72, r10: 0.84, r100: 0.953, mrr: 0.686, p50: '5.5 ms', p95: '8.8 ms' },
      { mode: 'Hybrid RRF', ndcg: 0.745, r10: 0.879, r100: 0.968, mrr: 0.711, p50: '8.3 ms', p95: '13.0 ms', shipped: true },
      { mode: 'Hybrid + cross-encoder', ndcg: 0.703, r10: 0.829, r100: 0.968, mrr: 0.672, p50: '791 ms', p95: '933 ms' },
    ],
  },
  nfcorpus: {
    label: 'NFCorpus',
    size: '3,633 documents · 323 queries',
    rows: [
      { mode: 'BM25 (SQLite FTS5)', ndcg: 0.326, r10: 0.159, r100: 0.246, mrr: 0.528, p50: '1.3 ms', p95: '4.3 ms' },
      { mode: 'Dense (bge-small + FAISS)', ndcg: 0.346, r10: 0.166, r100: 0.312, mrr: 0.54, p50: '3.8 ms', p95: '5.2 ms' },
      { mode: 'Hybrid RRF', ndcg: 0.368, r10: 0.18, r100: 0.323, mrr: 0.582, p50: '5.5 ms', p95: '8.8 ms', shipped: true },
      { mode: 'Hybrid + cross-encoder', ndcg: 0.36, r10: 0.174, r100: 0.323, mrr: 0.581, p50: '678 ms', p95: '775 ms' },
    ],
  },
}

const f3 = (n: number) => n.toFixed(3)

export function RetrievalChart() {
  const [ds, setDs] = useState<'scifact' | 'nfcorpus'>('scifact')
  const [focus, setFocus] = useState<number | null>(null)
  const [shown, setShown] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const data = DATA[ds]
  const base = data.rows[0]!.ndcg
  const active = focus === null ? data.rows.findIndex((r) => r.shipped) : focus
  const a = data.rows[active]!

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section aria-labelledby="retrieval-title" id="retrieval" className="container-x py-20 md:py-32">
      <SectionHeading index="03" label="Lab · CiteWise" id="retrieval-title" title="Hybrid retrieval wins. The fancy re-ranker didn’t.">
        nDCG@10 of each retrieval mode on two BEIR test sets, measured on a laptop CPU. Fusing keyword and vector search beat
        both on their own; a cross-encoder trained on web questions made scientific claims worse, so it ships switched off.
      </SectionHeading>

      <div ref={box} className="reveal mt-14 rounded-3xl border border-line bg-surface p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 rounded-full border border-line p-1" role="group" aria-label="Dataset">
            {(Object.keys(DATA) as (keyof typeof DATA)[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={ds === k}
                onClick={() => {
                  setDs(k)
                  setFocus(null)
                }}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${ds === k ? 'bg-fg text-bg' : 'text-muted hover:text-fg'}`}
              >
                BEIR {DATA[k].label}
              </button>
            ))}
          </div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{data.size}</p>
        </div>

        <div className="mt-8">
          <div className="grid grid-cols-[1fr_auto] items-end gap-x-4 pb-2 font-mono text-[11px] uppercase tracking-wider text-subtle sm:grid-cols-[minmax(9rem,13rem)_1fr_4.5rem]">
            <span>Mode</span>
            <span className="hidden justify-between sm:flex" aria-hidden="true">
              <span>0</span>
              <span>0.5</span>
              <span>1.0</span>
            </span>
            <span className="text-right">p50</span>
          </div>
          <ul className="space-y-2" aria-label={`nDCG@10 on ${data.label}`}>
            {data.rows.map((r, i) => {
              const delta = r.ndcg - base
              return (
                <li key={r.mode}>
                  <div
                    tabIndex={0}
                    onMouseEnter={() => setFocus(i)}
                    onMouseLeave={() => setFocus(null)}
                    onFocus={() => setFocus(i)}
                    onBlur={() => setFocus(null)}
                    className={`-mx-2 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 rounded-xl px-2 py-2 transition-colors sm:grid-cols-[minmax(9rem,13rem)_1fr_4.5rem] ${
                      active === i ? 'bg-surface-2' : ''
                    }`}
                    aria-label={`${r.mode}: nDCG@10 ${f3(r.ndcg)}${i ? `, ${delta >= 0 ? 'plus' : 'minus'} ${f3(Math.abs(delta))} versus BM25` : ''}, median latency ${r.p50}${r.shipped ? ', the shipped default' : ''}`}
                  >
                    <span className="order-1 text-sm leading-tight">
                      {r.mode}
                      {r.shipped ? <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10px] uppercase text-accent">default</span> : null}
                    </span>
                    <span className="relative order-3 col-span-2 flex h-7 items-center sm:order-2 sm:col-span-1">
                      <span className="absolute inset-y-0 left-0 w-px bg-line-strong" aria-hidden="true" />
                      <span
                        aria-hidden="true"
                        className={`h-4 rounded-r-[4px] ${r.shipped ? 'bg-accent' : 'bg-mark'} motion-safe:transition-[width] motion-safe:duration-[1200ms] motion-safe:ease-out`}
                        style={{ width: shown ? `${r.ndcg * 100}%` : '0%', transitionDelay: `${i * 90}ms` }}
                      />
                      <span className="num ml-2 font-mono text-sm font-semibold">{f3(r.ndcg)}</span>
                      {i ? (
                        <span className={`num ml-2 font-mono text-[11px] ${delta >= 0 ? 'text-muted' : 'text-subtle'}`}>
                          {delta >= 0 ? '+' : '−'}
                          {f3(Math.abs(delta))}
                        </span>
                      ) : null}
                    </span>
                    <span className={`num order-2 text-right font-mono text-sm sm:order-3 ${r.p50.length > 6 ? 'font-semibold text-fg' : 'text-muted'}`}>{r.p50}</span>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <p className="mt-6 rounded-2xl border border-line bg-bg px-4 py-3 font-mono text-[12px] leading-relaxed text-muted" aria-live="polite">
          <span className="text-fg">{a.mode}</span> · nDCG@10 {f3(a.ndcg)} · Recall@10 {f3(a.r10)} · Recall@100 {f3(a.r100)} · MRR@10 {f3(a.mrr)} · p50 {a.p50} · p95 {a.p95}
        </p>

        <details className="group mt-4">
          <summary className="cursor-pointer list-none font-mono text-[12px] uppercase tracking-wider text-muted hover:text-fg">
            <span className="group-open:hidden">View as table +</span>
            <span className="hidden group-open:inline">Hide table −</span>
          </summary>
          <div className="mt-3 overflow-x-auto" data-lenis-prevent>
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <caption className="sr-only">Retrieval results on BEIR {data.label}</caption>
              <thead>
                <tr className="border-b border-line text-muted">
                  {['Mode', 'nDCG@10', 'Recall@10', 'Recall@100', 'MRR@10', 'p50', 'p95'].map((c, i) => (
                    <th key={c} scope="col" className={`px-3 py-2 font-medium ${i ? 'text-right' : 'text-left'}`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.map((r) => (
                  <tr key={r.mode} className="border-b border-line last:border-0">
                    <th scope="row" className="px-3 py-2 text-left font-medium">
                      {r.mode}
                    </th>
                    {[f3(r.ndcg), f3(r.r10), f3(r.r100), f3(r.mrr), r.p50, r.p95].map((c, i) => (
                      <td key={i} className="num px-3 py-2 text-right text-muted">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  )
}
