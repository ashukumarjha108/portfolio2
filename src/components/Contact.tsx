import { person } from '../data/profile'
import { useApp } from '../lib/app-context'
import { scrollToId } from '../lib/scroll'
import a480 from '../assets/img/ashu-480.avif'
import a800 from '../assets/img/ashu-800.avif'
import w480 from '../assets/img/ashu-480.webp'
import w800 from '../assets/img/ashu-800.webp'
import j800 from '../assets/img/ashu-800.jpg'
import { ArrowUpRight, Copy, Download, GitHub, LinkedIn, Mail } from './Icons'

export function Contact() {
  const app = useApp()
  return (
    <section aria-labelledby="contact-title" id="contact" className="container-x py-20 md:py-32">
      <div className="grid gap-12 border-t border-line pt-6 md:grid-cols-12">
        <p className="eyebrow reveal md:col-span-3">
          <span className="text-accent">(07)</span> Contact
        </p>
        <div className="md:col-span-9">
          <h2 id="contact-title" className="reveal text-[clamp(2.6rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
            Let’s build something that <span className="text-accent">holds up.</span>
          </h2>

          <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="reveal">
              <p className="max-w-xl text-lg leading-relaxed text-muted">
                I studied Computer Science and Applied Mathematics at IIIT-Delhi (2022–2026). Right now I’m a contract software
                developer at Scale AI, helping train AI coding agents. I built Hostiggo’s backend on its founding team, and AI
                product back ends at LLUMO AI. I like problems where correctness can be measured: concurrency, retrieval
                quality, ranking. Off the clock: online chess and anime.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${person.email}`}
                  className="group inline-flex items-center gap-3 text-[clamp(1.3rem,3vw,2.1rem)] font-semibold tracking-tight underline decoration-line-strong decoration-2 underline-offset-8 transition-colors hover:text-accent hover:decoration-accent"
                >
                  <Mail className="size-6" /> {person.email}
                </a>
                <button
                  type="button"
                  onClick={app.copyEmail}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm text-muted transition-colors hover:border-fg hover:text-fg"
                >
                  <Copy /> Copy
                </button>
              </div>

              <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
                <li className="bg-bg">
                  <a href={person.github} target="_blank" rel="noreferrer" className="group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-surface">
                    <GitHub /> <span className="text-sm">GitHub</span>
                    <ArrowUpRight className="ml-auto text-subtle group-hover:text-accent" />
                  </a>
                </li>
                <li className="bg-bg">
                  <a href={person.linkedin} target="_blank" rel="noreferrer" className="group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-surface">
                    <LinkedIn /> <span className="text-sm">LinkedIn</span>
                    <ArrowUpRight className="ml-auto text-subtle group-hover:text-accent" />
                  </a>
                </li>
                <li className="bg-bg">
                  <a href={person.resume} download className="group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-surface">
                    <Download /> <span className="text-sm">Résumé (PDF)</span>
                    <ArrowUpRight className="ml-auto text-subtle group-hover:text-accent" />
                  </a>
                </li>
              </ul>
            </div>

            <figure className="reveal m-0" style={{ ['--d' as string]: '120ms' }}>
              <picture>
                <source type="image/avif" srcSet={`${a480} 480w, ${a800} 800w`} sizes="(min-width: 1024px) 17rem, 60vw" />
                <source type="image/webp" srcSet={`${w480} 480w, ${w800} 800w`} sizes="(min-width: 1024px) 17rem, 60vw" />
                <img
                  src={j800}
                  width={800}
                  height={1000}
                  alt="Ashu Kumar Jha, smiling, in a dark T-shirt"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full max-w-[17rem] rounded-3xl border border-line object-cover grayscale-[15%]"
                />
              </picture>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="container-x flex flex-col gap-4 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>© 2026 {person.name}. Built from scratch with React, TypeScript and WebGL.</p>
        <div className="flex items-center gap-5">
          <p className="hidden md:block">
            Press <kbd className="rounded border border-line px-1.5 font-mono text-[11px]">⌘ K</kbd> to jump anywhere
          </p>
          <button type="button" onClick={() => scrollToId('top')} className="transition-colors hover:text-fg">
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  )
}
