import type { ReactNode } from 'react'

export function SectionHeading({
  index,
  label,
  title,
  id,
  children,
}: {
  index: string
  label: string
  title: ReactNode
  id: string
  children?: ReactNode
}) {
  return (
    <div className="grid gap-6 border-t border-line pt-6 md:grid-cols-12 md:gap-8">
      <p className="eyebrow reveal md:col-span-3">
        <span className="text-accent">({index})</span> {label}
      </p>
      <div className="md:col-span-9">
        <h2 id={id} className="reveal text-[clamp(2rem,4.6vw,3.75rem)] font-semibold leading-[1.02]">
          {title}
        </h2>
        {children ? (
          <div className="reveal mt-5 max-w-2xl text-lg leading-relaxed text-muted" style={{ ['--d' as string]: '80ms' }}>
            {children}
          </div>
        ) : null}
      </div>
    </div>
  )
}
