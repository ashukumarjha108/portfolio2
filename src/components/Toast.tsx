import { AnimatePresence, m } from 'motion/react'
import { Check } from './Icons'

export function Toast({ message }: { message: string | null }) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4">
      <AnimatePresence>
        {message ? (
          <m.p
            key={message}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2.5 text-sm shadow-xl"
          >
            <Check className="text-accent" /> {message}
          </m.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
