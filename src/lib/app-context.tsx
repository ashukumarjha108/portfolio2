import { createContext, useContext } from 'react'
import type { Project } from '../data/projects'

export type AppApi = {
  openCase: (id: Project['id']) => void
  openPalette: () => void
  toast: (message: string) => void
  copyEmail: () => void
  toggleTheme: (origin?: { x: number; y: number }) => void
  replayRace: () => void
  registerRace: (fn: (() => void) | null) => void
}

export const AppContext = createContext<AppApi | null>(null)

export function useApp(): AppApi {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp outside AppContext')
  return ctx
}
