import { useCallback, useEffect, useRef, useState } from 'react'
import { useApp } from '../lib/app-context'
import { Play, Reset } from './Icons'
import { SectionHeading } from './SectionHeading'

type Strategy = 'naive' | 'conditional'

const N = 2000
const STOCK = 100
const LOST_UPDATES = 1940 // measured: naive counter drift, median of 5 runs (bench/RESULTS.md)

// particle states
const IDLE = 0
const TO_GATE = 1
const TO_SLOT = 2
const TO_OVER = 3
const TO_HOME = 4
const IN_SLOT = 5
const IN_OVER = 6
const REJECTED = 7

const SQL: Record<Strategy, string> = {
  naive: `SELECT available, reserved
  FROM inventory
 WHERE product_id = $1;

-- check stock in Go, then write
-- values from a read that may
-- already be stale
UPDATE inventory
   SET available = $2,
       reserved  = $3
 WHERE product_id = $1;`,
  conditional: `UPDATE inventory
   SET available = available - $2,
       reserved  = reserved  + $2
 WHERE product_id = $1
   AND available >= $2
RETURNING available;

-- no row back means sold out`,
}

type Layout = {
  w: number
  h: number
  vertical: boolean
  home: Float32Array
  gate: number
  slots: Float32Array
  slot: number
  over: Float32Array
  overCell: number
  overBox: [number, number, number, number]
  labels: { text: string; x: number; y: number; align?: CanvasTextAlign }[]
  gateLine: [number, number, number, number]
}

function makeLayout(w: number, h: number): Layout {
  const vertical = w < 720
  const home = new Float32Array(N * 2)
  const slots = new Float32Array(STOCK * 2)
  const over = new Float32Array((N - STOCK) * 2)
  const slot = 11
  const pitch = slot + 2
  const labels: Layout['labels'] = []

  let bx0, by0, bx1, by1, gate: number, sx0: number, sy0: number, ox0: number, oy0: number, ow: number, oh: number
  let gateLine: Layout['gateLine']
  if (!vertical) {
    bx0 = 20
    by0 = 46
    bx1 = w * 0.36
    by1 = h - 22
    gate = w * 0.5
    gateLine = [gate, 30, gate, h - 14]
    sx0 = w * 0.58
    sy0 = 46
    ox0 = sx0 + 10 * pitch + 28
    oy0 = 46
    ow = w - 20 - ox0
    oh = h - 22 - oy0
    labels.push({ text: '2,000 buyers', x: bx0, y: 30 }, { text: 'checkout', x: gate - 8, y: 30, align: 'right' }, { text: 'stock · 100', x: sx0, y: 30 }, { text: 'oversold', x: ox0, y: 30 })
  } else {
    bx0 = 16
    by0 = 40
    bx1 = w - 16
    by1 = h * 0.36
    gate = h * 0.47
    gateLine = [10, gate, w - 10, gate]
    sx0 = 16
    sy0 = h * 0.58
    ox0 = sx0 + 10 * pitch + 22
    oy0 = sy0
    ow = w - 16 - ox0
    oh = h - 16 - oy0
    labels.push({ text: '2,000 buyers', x: bx0, y: 26 }, { text: 'checkout', x: 14, y: gate - 10 }, { text: 'stock · 100', x: sx0, y: sy0 - 14 }, { text: 'oversold', x: ox0, y: oy0 - 14 })
  }

  // buyers on a jittered grid
  const cols = vertical ? 64 : 50
  const rows = Math.ceil(N / cols)
  const cw = (bx1 - bx0) / cols
  const ch = (by1 - by0) / rows
  for (let i = 0; i < N; i++) {
    const c = i % cols
    const r = Math.floor(i / cols)
    home[i * 2] = bx0 + (c + 0.5) * cw + (Math.random() - 0.5) * cw * 0.5
    home[i * 2 + 1] = by0 + (r + 0.5) * ch + (Math.random() - 0.5) * ch * 0.5
  }

  for (let k = 0; k < STOCK; k++) {
    slots[k * 2] = sx0 + (k % 10) * pitch
    slots[k * 2 + 1] = sy0 + Math.floor(k / 10) * pitch
  }

  // oversold cells: pick the largest cell that fits 1,900 units in the box
  let overCell = 2
  for (const cell of [6, 5, 4, 3, 2]) {
    const oc = Math.floor(ow / cell)
    if (oc > 0 && Math.ceil((N - STOCK) / oc) * cell <= oh) {
      overCell = cell
      break
    }
  }
  const oc = Math.max(1, Math.floor(ow / overCell))
  for (let k = 0; k < N - STOCK; k++) {
    over[k * 2] = ox0 + (k % oc) * overCell
    over[k * 2 + 1] = oy0 + Math.floor(k / oc) * overCell
  }
  const overRows = Math.ceil((N - STOCK) / oc)
  return {
    w,
    h,
    vertical,
    home,
    gate,
    slots,
    slot,
    over,
    overCell,
    overBox: [ox0 - 4, oy0 - 4, oc * overCell + 8, overRows * overCell + 8],
    labels,
    gateLine,
  }
}

type Colors = { idle: string; moving: string; sold: string; over: string; neutral: string; line: string; label: string }

function readColors(): Colors {
  const s = getComputedStyle(document.documentElement)
  const v = (n: string) => s.getPropertyValue(n).trim()
  return {
    idle: v('--fg-subtle'),
    moving: v('--fg'),
    sold: v('--sold'),
    over: v('--over'),
    neutral: v('--mark-neutral'),
    line: v('--line-strong'),
    label: v('--fg-muted'),
  }
}

export function RaceLab() {
  const app = useApp()
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const ordersEl = useRef<HTMLSpanElement>(null)
  const overEl = useRef<HTMLSpanElement>(null)
  const turnedEl = useRef<HTMLSpanElement>(null)
  const lostEl = useRef<HTMLSpanElement>(null)
  const [strategy, setStrategy] = useState<Strategy>('naive')
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle')
  const [announce, setAnnounce] = useState('')
  const sim = useRef<{ run: (s: Strategy, instant?: boolean) => void; reset: () => void } | null>(null)
  const strategyRef = useRef<Strategy>('naive')

  useEffect(() => {
    const cv = canvas.current
    const host = wrap.current
    if (!cv || !host) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let colors = readColors()
    let L = makeLayout(1, 1)
    let dpr = 1
    const pos = new Float32Array(N * 2)
    const tgt = new Float32Array(N * 2)
    const speed = new Float32Array(N)
    const release = new Float32Array(N)
    const state = new Uint8Array(N)
    const slotOf = new Int16Array(N)
    let mode: Strategy = 'naive'
    let orders = 0
    let rejected = 0
    let settled = 0
    let t = 0
    let raf = 0
    let last = 0
    let running = false

    const writeCounters = () => {
      const oversold = Math.max(0, orders - STOCK)
      if (ordersEl.current) ordersEl.current.textContent = orders.toLocaleString('en-US')
      if (overEl.current) overEl.current.textContent = oversold.toLocaleString('en-US')
      if (turnedEl.current) turnedEl.current.textContent = rejected.toLocaleString('en-US')
      if (lostEl.current)
        lostEl.current.textContent = (mode === 'naive' ? Math.round((orders / N) * LOST_UPDATES) : 0).toLocaleString('en-US')
    }

    const resetState = () => {
      for (let i = 0; i < N; i++) {
        pos[i * 2] = L.home[i * 2]!
        pos[i * 2 + 1] = L.home[i * 2 + 1]!
        state[i] = IDLE
        slotOf[i] = -1
      }
      orders = 0
      rejected = 0
      settled = 0
      t = 0
      writeCounters()
    }

    const gatePoint = (i: number) => {
      if (L.vertical) return [L.home[i * 2]!, L.gate] as const
      return [L.gate, L.home[i * 2 + 1]!] as const
    }

    const decide = (i: number) => {
      if (mode === 'conditional' && orders >= STOCK) {
        rejected++
        state[i] = TO_HOME
        tgt[i * 2] = L.home[i * 2]!
        tgt[i * 2 + 1] = L.home[i * 2 + 1]!
        return
      }
      const k = orders++
      slotOf[i] = k
      if (k < STOCK) {
        state[i] = TO_SLOT
        tgt[i * 2] = L.slots[k * 2]! + L.slot / 2
        tgt[i * 2 + 1] = L.slots[k * 2 + 1]! + L.slot / 2
      } else {
        state[i] = TO_OVER
        tgt[i * 2] = L.over[(k - STOCK) * 2]! + L.overCell / 2
        tgt[i * 2 + 1] = L.over[(k - STOCK) * 2 + 1]! + L.overCell / 2
      }
    }

    const finishInstant = () => {
      // jump to the end state of the chosen strategy
      for (let i = 0; i < N; i++) {
        if (mode === 'conditional' && i >= STOCK) {
          state[i] = REJECTED
          pos[i * 2] = L.home[i * 2]!
          pos[i * 2 + 1] = L.home[i * 2 + 1]!
        } else {
          slotOf[i] = i
          state[i] = i < STOCK ? IN_SLOT : IN_OVER
        }
      }
      orders = mode === 'conditional' ? STOCK : N
      rejected = mode === 'conditional' ? N - STOCK : 0
      settled = N
      writeCounters()
    }

    const step = (dt: number) => {
      t += dt
      for (let i = 0; i < N; i++) {
        const s = state[i]!
        if (s === IDLE) {
          if (t >= release[i]!) {
            state[i] = TO_GATE
            const [gx, gy] = gatePoint(i)
            tgt[i * 2] = gx
            tgt[i * 2 + 1] = gy
          } else continue
        }
        const st = state[i]!
        if (st >= IN_SLOT) continue
        const dx = tgt[i * 2]! - pos[i * 2]!
        const dy = tgt[i * 2 + 1]! - pos[i * 2 + 1]!
        const d = Math.hypot(dx, dy)
        const v = speed[i]! * (st === TO_HOME ? 0.7 : 1) * dt
        if (d <= v || d < 0.5) {
          pos[i * 2] = tgt[i * 2]!
          pos[i * 2 + 1] = tgt[i * 2 + 1]!
          if (st === TO_GATE) decide(i)
          else if (st === TO_SLOT) {
            state[i] = IN_SLOT
            settled++
          } else if (st === TO_OVER) {
            state[i] = IN_OVER
            settled++
          } else if (st === TO_HOME) {
            state[i] = REJECTED
            settled++
          }
        } else {
          pos[i * 2] = pos[i * 2]! + (dx / d) * v
          pos[i * 2 + 1] = pos[i * 2 + 1]! + (dy / d) * v
        }
      }
    }

    const draw = () => {
      const { w, h } = L
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.font = "500 11px 'JetBrains Mono Variable', ui-monospace, monospace"
      ctx.fillStyle = colors.label
      ctx.textBaseline = 'alphabetic'
      for (const l of L.labels) {
        ctx.textAlign = l.align ?? 'left'
        ctx.fillText(l.text.toUpperCase(), l.x, l.y)
      }
      ctx.textAlign = 'left'
      // ghost grid: where every buyer started
      const ghost = new Path2D()
      for (let i = 0; i < N; i++) ghost.rect(L.home[i * 2]! - 1, L.home[i * 2 + 1]! - 1, 2, 2)
      ctx.globalAlpha = 0.14
      ctx.fillStyle = colors.idle
      ctx.fill(ghost)
      ctx.globalAlpha = 1
      // gate
      ctx.strokeStyle = colors.line
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(L.gateLine[0], L.gateLine[1] + 10)
      ctx.lineTo(L.gateLine[2], L.gateLine[3])
      ctx.stroke()
      // empty stock slots
      ctx.beginPath()
      for (let k = 0; k < STOCK; k++) ctx.rect(L.slots[k * 2]! + 0.5, L.slots[k * 2 + 1]! + 0.5, L.slot - 1, L.slot - 1)
      ctx.stroke()
      // oversold box
      ctx.beginPath()
      ctx.rect(L.overBox[0] + 0.5, L.overBox[1] + 0.5, L.overBox[2], L.overBox[3])
      ctx.stroke()
      // filled slots and oversold cells
      const filled = new Path2D()
      const overP = new Path2D()
      const idle = new Path2D()
      const moving = new Path2D()
      const toSlot = new Path2D()
      const toOver = new Path2D()
      const back = new Path2D()
      const out = new Path2D()
      const r = 2.4
      for (let i = 0; i < N; i++) {
        const s = state[i]!
        const k = slotOf[i]!
        if (s === IN_SLOT) filled.rect(L.slots[k * 2]!, L.slots[k * 2 + 1]!, L.slot, L.slot)
        else if (s === IN_OVER) overP.rect(L.over[(k - STOCK) * 2]!, L.over[(k - STOCK) * 2 + 1]!, L.overCell - 1, L.overCell - 1)
        else {
          const x = pos[i * 2]! - r / 2
          const y = pos[i * 2 + 1]! - r / 2
          const p = s === IDLE ? idle : s === TO_GATE ? moving : s === TO_SLOT ? toSlot : s === TO_OVER ? toOver : s === TO_HOME ? back : out
          p.rect(x, y, r, r)
        }
      }
      ctx.globalAlpha = 0.55
      ctx.fillStyle = colors.idle
      ctx.fill(idle)
      ctx.globalAlpha = 0.5
      ctx.fillStyle = colors.neutral
      ctx.fill(out)
      ctx.globalAlpha = 1
      ctx.fillStyle = colors.moving
      ctx.fill(moving)
      ctx.fillStyle = colors.neutral
      ctx.fill(back)
      ctx.fillStyle = colors.sold
      ctx.fill(toSlot)
      ctx.fill(filled)
      ctx.fillStyle = colors.over
      ctx.fill(toOver)
      ctx.fill(overP)
    }

    const frame = (ms: number) => {
      const dt = Math.min(0.05, (ms - last) / 1000 || 0.016)
      last = ms
      step(dt)
      draw()
      writeCounters()
      if (settled >= N) {
        running = false
        setPhase('done')
        setAnnounce(
          mode === 'naive'
            ? 'Naive read-then-write: 2,000 orders for 100 units. 1,900 units oversold.'
            : 'Conditional UPDATE: 100 orders, 0 units oversold, 1,900 buyers told it is sold out.',
        )
        return
      }
      raf = requestAnimationFrame(frame)
    }

    const resize = () => {
      const rect = host.getBoundingClientRect()
      const w = Math.max(280, Math.round(rect.width))
      const h = w < 720 ? 520 : 400
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      cv.style.height = `${h}px`
      L = makeLayout(w, h)
      if (running) {
        cancelAnimationFrame(raf)
        running = false
        finishInstant()
        setPhase('done')
      } else if (settled >= N) finishInstant()
      else resetState()
      draw()
    }

    const run = (s: Strategy, instant = false) => {
      cancelAnimationFrame(raf)
      mode = s
      resetState()
      for (let i = 0; i < N; i++) {
        // everyone is released within ~1.4 s; arrival order decides who gets a unit
        release[i] = Math.random() * 1.4
        speed[i] = 280 + Math.random() * 260
      }
      if (instant || reduce) {
        finishInstant()
        draw()
        setPhase('done')
        setAnnounce(
          s === 'naive'
            ? 'Naive read-then-write: 2,000 orders for 100 units. 1,900 units oversold.'
            : 'Conditional UPDATE: 100 orders, 0 units oversold, 1,900 buyers told it is sold out.',
        )
        return
      }
      running = true
      setPhase('running')
      setAnnounce('')
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    sim.current = {
      run,
      reset: () => {
        cancelAnimationFrame(raf)
        running = false
        resetState()
        draw()
        setPhase('idle')
        setAnnounce('')
      },
    }

    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()

    // run once, the first time the lab scrolls into view
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          io.disconnect()
          run(strategyRef.current)
        }
      },
      { threshold: 0.45 },
    )
    io.observe(host)

    const onTheme = () => {
      colors = readColors()
      draw()
    }
    window.addEventListener('themechange', onTheme)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('themechange', onTheme)
      sim.current = null
    }
  }, [])

  const choose = useCallback((s: Strategy) => {
    strategyRef.current = s
    setStrategy(s)
    sim.current?.run(s)
  }, [])

  useEffect(() => {
    app.registerRace(() => {
      document.getElementById('lab')?.scrollIntoView({ block: 'start' })
      sim.current?.run(strategyRef.current)
    })
    return () => app.registerRace(null)
  }, [app])

  const tab = (s: Strategy, label: string) => (
    <button
      type="button"
      aria-pressed={strategy === s}
      onClick={() => choose(s)}
      className={`rounded-xl px-3 py-2 text-sm font-medium transition-colors sm:rounded-full sm:px-4 ${
        strategy === s ? 'bg-fg text-bg' : 'text-muted hover:text-fg'
      }`}
    >
      {label}
    </button>
  )

  return (
    <section aria-labelledby="lab-title" id="lab" className="container-x py-20 md:py-32">
      <SectionHeading index="02" label="Lab · FlashCart" id="lab-title" title="2,000 buyers. 100 units. One line of SQL decides.">
        A visualisation of the measured benchmark: 2,000 buyers released at the same instant against 100 units, five runs per
        strategy. Pick a strategy and release the buyers.
      </SectionHeading>

      <div className="reveal mt-14 overflow-hidden rounded-3xl border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-6">
          <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-line p-1 sm:rounded-full" role="group" aria-label="Stock strategy">
            {tab('naive', 'Naive read-then-write')}
            {tab('conditional', 'Conditional UPDATE')}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => sim.current?.run(strategy)}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-ink transition-transform hover:-translate-y-0.5"
            >
              <Play /> {phase === 'idle' ? 'Release 2,000 buyers' : 'Run again'}
            </button>
            <button
              type="button"
              onClick={() => sim.current?.reset()}
              className="grid size-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-fg hover:text-fg"
              aria-label="Reset the simulation"
            >
              <Reset />
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_20rem]">
          <div ref={wrap} className="relative min-w-0 px-2 py-3 md:px-4">
            <canvas
              ref={canvas}
              className="block w-full"
              role="img"
              aria-label="Animation: buyers move from the left to a checkout gate; accepted buyers fill a 10 by 10 stock grid, oversold units pile up in a separate box, and turned-away buyers return. The counters beside it give the numbers."
            />
          </div>
          <div className="min-w-0 border-t border-line lg:border-l lg:border-t-0">
            <dl className="grid grid-cols-2 gap-px border-b border-line bg-line">
              <div className="bg-surface p-4">
                <dt className="eyebrow">Orders placed</dt>
                <dd className="mt-2 text-3xl font-semibold tracking-tight">
                  <span ref={ordersEl} className="num">0</span>
                </dd>
              </div>
              <div className="bg-surface p-4">
                <dt className="eyebrow flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-2 rounded-[2px] bg-over" /> Oversold
                </dt>
                <dd className="mt-2 text-3xl font-semibold tracking-tight">
                  <span ref={overEl} className="num">0</span>
                </dd>
              </div>
              <div className="bg-surface p-4">
                <dt className="eyebrow flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-2 rounded-full bg-mark" /> Sold out
                </dt>
                <dd className="mt-2 text-xl font-semibold tracking-tight">
                  <span ref={turnedEl} className="num">0</span>
                </dd>
              </div>
              <div className="bg-surface p-4">
                <dt className="eyebrow">Lost updates</dt>
                <dd className="mt-2 text-xl font-semibold tracking-tight">
                  <span ref={lostEl} className="num">0</span>
                </dd>
              </div>
            </dl>
            <div className="min-w-0 p-4">
              <p className="eyebrow flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2 rounded-[2px] bg-sold" /> Stock: 100 units
              </p>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-bg p-3 font-mono text-[11.5px] leading-relaxed text-muted" data-lenis-prevent>
                <code>{SQL[strategy]}</code>
              </pre>
            </div>
          </div>
        </div>
        <p role="status" aria-live="polite" className="sr-only">
          {announce}
        </p>
      </div>

      <div className="reveal mt-6 overflow-hidden rounded-2xl border border-line">
        <div className="overflow-x-auto" data-lenis-prevent>
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <caption className="border-b border-line bg-surface-2 px-4 py-3 text-left font-mono text-[11px] uppercase tracking-wider text-muted">
              Measured through the HTTP API: 2,000 buyers, 100 units, median of 5 runs (Apple M4 laptop)
            </caption>
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="px-4 py-2.5 text-left font-medium">Strategy</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Oversold</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Orders</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Requests/s</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">p99</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Naive read-then-write', '1,900', '2,000', '1,139', '1,742 ms'],
                ['Row lock (SELECT … FOR UPDATE)', '0', '100', '4,975', '394 ms'],
                ['Optimistic version check', '0', '100', '5,553', '353 ms'],
                ['Conditional UPDATE (default)', '0', '100', '5,349', '365 ms'],
              ].map((r, i) => (
                <tr key={r[0]} className={`border-b border-line last:border-0 ${i === 3 ? 'bg-accent-soft' : ''}`}>
                  <th scope="row" className="px-4 py-2.5 text-left font-medium">
                    {r[0]}
                  </th>
                  {r.slice(1).map((c, j) => (
                    <td key={j} className={`num px-4 py-2.5 text-right ${i === 3 ? 'font-semibold' : 'text-muted'}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-4 py-3 text-sm text-muted">
          The three safe strategies oversold nothing in all 60 of their runs. Requests/s includes the buyers told “sold out”.
        </p>
      </div>
    </section>
  )
}
