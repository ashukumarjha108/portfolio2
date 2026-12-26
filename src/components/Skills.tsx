import { useState } from 'react'
import { skillEvidence, skills } from '../data/profile'
import { SectionHeading } from './SectionHeading'

function listJoin(xs: string[]): string {
  if (xs.length <= 1) return xs.join('')
  return `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`
}

export function Skills() {
  const [active, setActive] = useState<string | null>(null)
  const evidence = active ? skillEvidence[active] : undefined

  return (
    <section aria-labelledby="skills-title" id="skills" className="container-x py-20 md:py-32">
      <SectionHeading index="05" label="Skills" id="skills-title" title="Tools, with receipts.">
        Point at (or tab to) a skill to see where it shows up in the work above.
      </SectionHeading>

      <div className="mt-14 grid gap-10 md:grid-cols-12">
        <div className="max-md:contents md:col-span-3">
          <div className="sticky top-[4.75rem] z-10 rounded-2xl border border-line bg-surface p-4 shadow-lg shadow-bg/40 md:top-24 md:shadow-none" aria-live="polite">
            <p className="eyebrow">Evidence</p>
            {active ? (
              <p className="mt-2 leading-relaxed">
                <span className="font-semibold">{active}</span>{' '}
                <span className="text-muted">
                  {evidence?.length ? `— used in ${listJoin(evidence)}.` : '— listed skill; no project on this page shows it yet.'}
                </span>
              </p>
            ) : (
              <p className="mt-2 leading-relaxed text-muted">Pick a skill.</p>
            )}
          </div>
        </div>
        <div className="space-y-8 md:col-span-9">
          {skills.map((g, gi) => (
            <div key={g.label} className="reveal grid gap-3 border-t border-line pt-5 md:grid-cols-[11rem_1fr]" style={{ ['--d' as string]: `${gi * 40}ms` }}>
              <h3 className="eyebrow pt-2">{g.label}</h3>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((s) => {
                  const has = Boolean(skillEvidence[s]?.length)
                  return (
                    <li key={s}>
                      <button
                        type="button"
                        onMouseEnter={() => setActive(s)}
                        onFocus={() => setActive(s)}
                        onClick={() => setActive(s)}
                        aria-pressed={active === s}
                        className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                          active === s
                            ? 'border-accent bg-accent-soft text-fg'
                            : has
                              ? 'border-line-strong text-fg hover:border-fg'
                              : 'border-line text-muted hover:border-line-strong'
                        }`}
                      >
                        {s}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
