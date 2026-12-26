import { useEffect, useState, type MouseEvent } from 'react'
import { person } from '../data/profile'
import { useApp } from '../lib/app-context'
import { scrollToId } from '../lib/scroll'
import { Moon, Search, Sun } from './Icons'

const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'lab', label: 'Lab' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]

export function Header() {
  const app = useApp()
  const [scrolled, setScrolled] = useState(false)
  const [mod, setMod] = useState('⌘')

  useEffect(() => {
    setMod(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl')
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    scrollToId(id)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-500 ${
        scrolled ? 'border-b border-line bg-bg/75 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <a href="#top" onClick={go('top')} className="group flex items-center gap-3">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-lg border border-line-strong font-mono text-[11px] font-semibold tracking-wider transition-colors group-hover:border-accent group-hover:text-accent">
            {person.initials}
          </span>
          <span className="sr-only text-sm font-medium tracking-tight sm:not-sr-only">{person.name}</span>
          <span className="sr-only">, back to top</span>
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={go(n.id)}
                  className="rounded-md px-3 py-2 font-mono text-[12px] uppercase tracking-[0.08em] text-muted transition-colors hover:text-fg"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={app.openPalette}
            className="flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm text-muted transition-colors hover:border-line-strong hover:text-fg"
            aria-label="Open the command palette"
            aria-keyshortcuts="Meta+K Control+K"
          >
            <Search />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-line px-1.5 font-mono text-[11px] sm:inline">{mod} K</kbd>
          </button>
          <button
            type="button"
            onClick={(e) => app.toggleTheme({ x: e.clientX, y: e.clientY })}
            className="grid size-9 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-line-strong hover:text-fg"
            aria-label="Switch between light and dark theme"
          >
            <Sun className="hidden dark:block" />
            <Moon className="block dark:hidden" />
          </button>
        </div>
      </div>
    </header>
  )
}
