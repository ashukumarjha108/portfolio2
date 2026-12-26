/** Reveal `.reveal` elements as they enter the viewport. Safe to call more than once. */
let io: IntersectionObserver | null = null

export function observeReveals(root: ParentNode = document) {
  if (!('IntersectionObserver' in window)) {
    root.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'))
    return
  }
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in')
          io?.unobserve(e.target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  )
  root.querySelectorAll('.reveal:not(.is-in)').forEach((el) => io?.observe(el))
}
