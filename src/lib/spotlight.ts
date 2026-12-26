import type { PointerEvent } from 'react'

/** Feed pointer position into the `.spotlight` gradient (CSS vars --mx / --my). */
export function trackSpotlight(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}
