import { earlierProjects, type EarlierProject } from '../data/projects'
import { trackSpotlight } from '../lib/spotlight'
import shopAvif from '../assets/img/shop.avif'
import shopWebp from '../assets/img/shop.webp'
import djangoAvif from '../assets/img/django.avif'
import djangoWebp from '../assets/img/django.webp'
import weatherAvif from '../assets/img/weather.avif'
import weatherWebp from '../assets/img/weather.webp'
import { ArrowUpRight } from './Icons'
import { SectionHeading } from './SectionHeading'

const IMAGES: Record<NonNullable<EarlierProject['image']>, { avif: string; webp: string; w: number; h: number; alt: string }> = {
  shop: { avif: shopAvif, webp: shopWebp, w: 960, h: 496, alt: 'Stackify storefront with product cards and a cart' },
  django: { avif: djangoAvif, webp: djangoWebp, w: 960, h: 448, alt: 'Real-time chat app with a contact list and a conversation' },
  weather: { avif: weatherAvif, webp: weatherWebp, w: 420, h: 842, alt: 'Weatherly app showing current temperature and conditions' },
}

function Shot({ id }: { id: NonNullable<EarlierProject['image']> }) {
  const img = IMAGES[id]
  const portrait = img.h > img.w
  return (
    <div className={`relative h-48 overflow-hidden border-b border-line ${portrait ? 'grid place-items-center bg-surface-2' : ''}`}>
      <picture>
        <source type="image/avif" srcSet={img.avif} />
        <source type="image/webp" srcSet={img.webp} />
        <img
          src={img.webp}
          width={img.w}
          height={img.h}
          alt={img.alt}
          loading="lazy"
          decoding="async"
          className={portrait ? 'h-[86%] w-auto rounded-xl border border-line object-cover object-top' : 'h-full w-full object-cover object-top'}
        />
      </picture>
    </div>
  )
}

export function EarlierWork() {
  return (
    <section aria-labelledby="earlier-title" id="earlier" className="container-x py-20 md:py-32">
      <SectionHeading index="06" label="Earlier work" id="earlier-title" title="Before the benchmarks.">
        Full-stack apps, an Android app and course projects from IIIT-Delhi.
      </SectionHeading>

      <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {earlierProjects.map((p, i) => (
          <li
            key={p.name}
            onPointerMove={trackSpotlight}
            className="spotlight reveal flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-colors hover:border-line-strong"
            style={{ ['--d' as string]: `${(i % 3) * 60}ms` }}
          >
            {p.image ? <Shot id={p.image} /> : null}
            <div className="flex flex-1 flex-col p-6">
              <h3 className="text-xl font-semibold">{p.name}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-muted">{p.blurb}</p>
              {p.note ? <p className="mt-2 text-sm text-subtle">{p.note}</p> : null}
              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
                {p.stack.map((s) => (
                  <li key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">
                    {s}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-4">
                {p.links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-medium underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                  >
                    {l.label}
                    <span className="sr-only"> for {p.name}</span>
                    <ArrowUpRight className="size-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
