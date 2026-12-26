import type Lenis from 'lenis'

let lenis: Lenis | null = null

export async function startSmoothScroll(): Promise<void> {
  if (lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { default: LenisCtor } = await import('lenis')
  lenis = new LenisCtor({ lerp: 0.11, wheelMultiplier: 1, anchors: false })
  const raf = (time: number) => {
    lenis?.raf(time)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
}

export function pauseScroll(paused: boolean) {
  if (!lenis) return
  if (paused) lenis.stop()
  else lenis.start()
}

/** Scroll to an element id (or the top) and move keyboard focus there. */
export function scrollToId(id: string) {
  const el = id === 'top' ? document.body : document.getElementById(id)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (lenis) lenis.scrollTo(id === 'top' ? 0 : el, { offset: id === 'top' ? 0 : -72 })
  else if (id === 'top') window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  if (id !== 'top') {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
    ;(el as HTMLElement).focus({ preventScroll: true })
  }
  if (history.replaceState) history.replaceState(null, '', id === 'top' ? '#' : `#${id}`)
}
