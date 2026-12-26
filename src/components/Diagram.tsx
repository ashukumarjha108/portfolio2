import type { Project } from '../data/projects'

type Node = { id: string; x: number; y: number; w: number; h?: number; label: string; sub?: string; key?: boolean; muted?: boolean }
type Edge = { from: string; to: string; label?: string; dashed?: boolean }
type Spec = { w: number; h: number; title: string; nodes: Node[]; edges: Edge[] }

const H = 52

const SPECS: Record<Project['id'], Spec> = {
  flashcart: {
    w: 900,
    h: 300,
    title: 'One checkout is a single transaction; payment, expiry and the outbox relay run around it.',
    nodes: [
      { id: 'client', x: 6, y: 40, w: 112, label: 'Client', sub: 'Idempotency-Key' },
      { id: 'key', x: 146, y: 40, w: 164, label: 'Claim the key', sub: 'duplicate waits, replays' },
      { id: 'reserve', x: 338, y: 40, w: 232, label: 'Reserve stock', sub: 'UPDATE … WHERE available ≥ qty', key: true },
      { id: 'order', x: 598, y: 40, w: 150, label: 'Order + outbox', sub: 'same transaction' },
      { id: 'commit', x: 776, y: 40, w: 118, label: 'COMMIT', sub: 'or roll back' },
      { id: 'hook', x: 160, y: 200, w: 180, label: 'Payment webhook', sub: 'HMAC-SHA256, 5 min', muted: true },
      { id: 'expiry', x: 380, y: 200, w: 180, label: 'Expiry worker', sub: 'FOR UPDATE SKIP LOCKED', muted: true },
      { id: 'relay', x: 600, y: 200, w: 180, label: 'Outbox relay', sub: 'publish at least once', muted: true },
    ],
    edges: [
      { from: 'client', to: 'key' },
      { from: 'key', to: 'reserve' },
      { from: 'reserve', to: 'order' },
      { from: 'order', to: 'commit' },
      { from: 'reserve', to: 'hook', label: 'reserved → sold', dashed: true },
      { from: 'reserve', to: 'expiry', label: 'reserved → available', dashed: true },
      { from: 'order', to: 'relay', label: 'events', dashed: true },
    ],
  },
  citewise: {
    w: 900,
    h: 300,
    title: 'Ingestion is crash-safe and idempotent; answers only come from passages that clear the evidence gate.',
    nodes: [
      { id: 'docs', x: 10, y: 30, w: 120, label: 'Documents', sub: 'PDF, MD, text' },
      { id: 'chunk', x: 165, y: 30, w: 140, label: 'Chunk + hash', sub: 'SHA-256, overlap' },
      { id: 'embed', x: 340, y: 30, w: 160, label: 'Embed in batches', sub: 'retry, full jitter' },
      { id: 'store', x: 535, y: 30, w: 175, label: 'SQLite commit', sub: 'one transaction per batch', key: true },
      { id: 'dlq', x: 745, y: 30, w: 145, label: 'Dead letter', sub: 'retried next run', muted: true },
      { id: 'q', x: 10, y: 205, w: 120, label: 'Question' },
      { id: 'bm25', x: 165, y: 175, w: 140, label: 'BM25', sub: 'SQLite FTS5' },
      { id: 'dense', x: 165, y: 240, w: 140, label: 'Dense', sub: 'bge-small + FAISS' },
      { id: 'rrf', x: 340, y: 205, w: 160, label: 'Rank fusion', sub: 'RRF, k = 60', key: true },
      { id: 'gate', x: 535, y: 205, w: 175, label: 'Evidence gate', sub: 'cosine ≥ 0.69' },
      { id: 'llm', x: 745, y: 205, w: 145, label: 'Claude', sub: 'cited answer' },
    ],
    edges: [
      { from: 'docs', to: 'chunk' },
      { from: 'chunk', to: 'embed' },
      { from: 'embed', to: 'store' },
      { from: 'store', to: 'dlq', dashed: true },
      { from: 'q', to: 'bm25' },
      { from: 'q', to: 'dense' },
      { from: 'bm25', to: 'rrf' },
      { from: 'dense', to: 'rrf' },
      { from: 'rrf', to: 'gate' },
      { from: 'gate', to: 'llm' },
    ],
  },
  shelfsense: {
    w: 900,
    h: 300,
    title: 'Four cheap generators propose about 210 books per reader; a learning-to-rank model picks the ten to show.',
    nodes: [
      { id: 'ratings', x: 10, y: 120, w: 130, label: '6M ratings', sub: 'goodbooks-10k' },
      { id: 'split', x: 175, y: 120, w: 140, label: 'Split by time', sub: '64 / 16 / 20 %' },
      { id: 'knn', x: 350, y: 10, w: 150, label: 'Item-KNN', sub: 'recency-weighted' },
      { id: 'svd', x: 350, y: 85, w: 150, label: 'PureSVD', sub: '128 factors' },
      { id: 'content', x: 350, y: 160, w: 150, label: 'Content', sub: 'bge-small embeddings' },
      { id: 'pop', x: 350, y: 235, w: 150, label: 'Popularity', muted: true },
      { id: 'pool', x: 535, y: 120, w: 120, label: '~210 books', sub: 'candidate pool' },
      { id: 'rank', x: 690, y: 120, w: 200, label: 'LightGBM LambdaRank', sub: '19 features → top 10', key: true },
    ],
    edges: [
      { from: 'ratings', to: 'split' },
      { from: 'split', to: 'knn' },
      { from: 'split', to: 'svd' },
      { from: 'split', to: 'content' },
      { from: 'split', to: 'pop' },
      { from: 'knn', to: 'pool' },
      { from: 'svd', to: 'pool' },
      { from: 'content', to: 'pool' },
      { from: 'pop', to: 'pool' },
      { from: 'pool', to: 'rank' },
    ],
  },
  mcp: {
    w: 900,
    h: 200,
    title: 'Agents discover and call tools through one protocol instead of one-off integrations.',
    nodes: [
      { id: 'agent', x: 40, y: 74, w: 170, label: 'AI agent', sub: 'any MCP client' },
      { id: 'server', x: 340, y: 74, w: 200, label: 'MCP server', sub: 'tools + resources', key: true },
      { id: 'tools', x: 670, y: 30, w: 200, label: 'Tool interfaces', sub: 'weather via Grok / Gemini' },
      { id: 'res', x: 670, y: 118, w: 200, label: 'Resource endpoints', sub: 'dynamic' },
    ],
    edges: [
      { from: 'agent', to: 'server', label: 'discover · call' },
      { from: 'server', to: 'tools' },
      { from: 'server', to: 'res' },
    ],
  },
}

function anchor(n: Node, side: 'l' | 'r' | 't' | 'b') {
  const h = n.h ?? H
  if (side === 'l') return { x: n.x, y: n.y + h / 2 }
  if (side === 'r') return { x: n.x + n.w, y: n.y + h / 2 }
  if (side === 't') return { x: n.x + n.w / 2, y: n.y }
  return { x: n.x + n.w / 2, y: n.y + h }
}

function path(a: Node, b: Node): string {
  const ah = a.h ?? H
  // route down only when the boxes share some horizontal range; otherwise go side to side
  const vertical = b.y >= a.y + ah + 20 && b.x < a.x + a.w && b.x + b.w > a.x
  if (vertical) {
    const p = anchor(a, 'b')
    const q = anchor(b, 't')
    const my = (p.y + q.y) / 2
    return `M${p.x},${p.y} C${p.x},${my} ${q.x},${my} ${q.x},${q.y - 6}`
  }
  const p = anchor(a, 'r')
  const q = anchor(b, 'l')
  const mx = (p.x + q.x) / 2
  return `M${p.x},${p.y} C${mx},${p.y} ${mx},${q.y} ${q.x - 6},${q.y}`
}

export function Diagram({ id }: { id: Project['id'] }) {
  const spec = SPECS[id]
  const byId = Object.fromEntries(spec.nodes.map((n) => [n.id, n]))
  return (
    <figure className="m-0">
      <div className="-mx-1 overflow-x-auto px-1 pb-2" data-lenis-prevent>
        <svg
          viewBox={`0 0 ${spec.w} ${spec.h}`}
          className="h-auto w-full min-w-[640px]"
          role="img"
          aria-label={`Architecture diagram. ${spec.title}`}
        >
          <defs>
            <marker id={`arrow-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className="fill-line-strong" />
            </marker>
          </defs>
          {spec.edges.map((e) => {
            const a = byId[e.from]
            const b = byId[e.to]
            if (!a || !b) return null
            const d = path(a, b)
            const mid = { x: (anchor(a, 'r').x + anchor(b, 'l').x) / 2, y: (anchor(a, 'r').y + anchor(b, 'l').y) / 2 }
            const vertical = b.y >= a.y + (a.h ?? H) + 20 && b.x < a.x + a.w && b.x + b.w > a.x
            return (
              <g key={`${e.from}-${e.to}`}>
                <path d={d} fill="none" strokeWidth="1.4" strokeDasharray={e.dashed ? '4 5' : undefined} className="stroke-line-strong" markerEnd={`url(#arrow-${id})`} />
                {e.label ? (
                  <text
                    x={vertical ? anchor(b, 't').x + 8 : mid.x}
                    y={vertical ? anchor(b, 't').y - 14 : mid.y - 8}
                    textAnchor={vertical ? 'start' : 'middle'}
                    fontSize="11"
                    className="fill-subtle font-mono"
                  >
                    {e.label}
                  </text>
                ) : null}
              </g>
            )
          })}
          {spec.nodes.map((n) => {
            const h = n.h ?? H
            return (
              <g key={n.id}>
                <rect
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={h}
                  rx="10"
                  strokeWidth="1.2"
                  className={n.key ? 'fill-accent-soft stroke-accent' : n.muted ? 'fill-bg stroke-line' : 'fill-surface-2 stroke-line-strong'}
                />
                <text x={n.x + 12} y={n.y + (n.sub ? 22 : 31)} fontSize="13.5" fontWeight="600" className="fill-fg">
                  {n.label}
                </text>
                {n.sub ? (
                  <text x={n.x + 12} y={n.y + 40} fontSize="10.5" className="fill-muted font-mono">
                    {n.sub}
                  </text>
                ) : null}
              </g>
            )
          })}
        </svg>
      </div>
      <figcaption className="mt-3 text-sm text-muted">{spec.title}</figcaption>
    </figure>
  )
}
