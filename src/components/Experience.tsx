import { useRef } from 'react'
import { m, useScroll, useSpring } from 'motion/react'
import { dateRange, education, experience } from '../data/profile'
import { Md } from '../lib/md'
import { ArrowUpRight } from './Icons'
import { SectionHeading } from './SectionHeading'

export function Experience() {
  const list = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 75%', 'end 55%'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })

  const items = [
    ...experience.map((r) => ({
      key: r.id,
      when: dateRange(r.start, r.end),
      org: r.company,
      url: r.url,
      title: r.title,
      bullets: r.bullets,
      tags: r.tags,
      current: r.end === 'Present',
    })),
    {
      key: 'iiitd',
      when: dateRange(education.start, education.end),
      org: education.school,
      url: 'https://www.iiitd.ac.in/',
      title: education.degree,
      bullets: [education.leadership],
      tags: education.coursework as unknown as string[],
      current: false,
    },
  ]

  return (
    <section aria-labelledby="experience-title" id="experience" className="container-x py-20 md:py-32">
      <SectionHeading index="04" label="Experience" id="experience-title" title="Where the work happened.">
        A founding-team backend at a booking startup, AI-agent training at Scale AI, and AI product back ends at LLUMO AI.
      </SectionHeading>

      <ol ref={list} className="relative mt-14 md:ml-[25%]">
        <span aria-hidden="true" className="absolute bottom-2 left-[5px] top-2 w-px bg-line" />
        <m.span
          aria-hidden="true"
          className="absolute bottom-2 left-[5px] top-2 w-px origin-top bg-accent"
          style={{ scaleY }}
        />
        {items.map((it, i) => (
          <li key={it.key} className="reveal relative pb-14 pl-10 last:pb-0" style={{ ['--d' as string]: `${i * 40}ms` }}>
            <span
              aria-hidden="true"
              className={`absolute left-0 top-2 size-[11px] rounded-full border-2 ${it.current ? 'border-accent bg-accent' : 'border-line-strong bg-bg'}`}
            />
            <p className="num font-mono text-[12px] uppercase tracking-wider text-muted">{it.when}</p>
            <h3 className="mt-2 text-2xl font-semibold md:text-3xl">
              <a href={it.url} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 hover:text-accent">
                {it.org}
                <ArrowUpRight className="size-4 opacity-40 transition-opacity group-hover:opacity-100" />
              </a>
            </h3>
            <p className="mt-1 text-muted">{it.title}</p>
            <ul className="mt-4 max-w-3xl space-y-2">
              {it.bullets.map((b) => (
                <li key={b} className="flex gap-3 leading-relaxed text-muted">
                  <span aria-hidden="true" className="mt-[0.7rem] h-px w-3 shrink-0 bg-line-strong" />
                  <span>
                    <Md text={b} />
                  </span>
                </li>
              ))}
            </ul>
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={it.key === 'iiitd' ? 'Coursework' : 'Tools'}>
              {it.tags.map((t) => (
                <li key={t} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">
                  {t}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}
