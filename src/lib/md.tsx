import { Fragment, type ReactNode } from 'react'

/** Render a string where **double asterisks** mark emphasis. Nothing else is parsed. */
export function Md({ text }: { text: string }): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold text-fg">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

export function stripMd(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1')
}
