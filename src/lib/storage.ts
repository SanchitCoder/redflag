// All localStorage access is wrapped: it can throw in private windows, when
// storage is full, or when the user has blocked it.
import type { RiskLevel } from '../../server/constants'

export type HistoryEntry = {
  id: string
  preview: string
  score: number
  level: RiskLevel
  checkedAt: number
}

export type Theme = 'dark' | 'light'

const HISTORY_KEY = 'redflag:history'
const THEME_KEY = 'redflag:theme'
export const HISTORY_LIMIT = 10
export const PREVIEW_CHARS = 80

export function truncate(message: string, max = PREVIEW_CHARS): string {
  const flat = message.replace(/\s+/g, ' ').trim()
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`
}

const isEntry = (value: unknown): value is HistoryEntry => {
  const entry = value as HistoryEntry | null
  return (
    typeof entry?.id === 'string' &&
    typeof entry.preview === 'string' &&
    typeof entry.score === 'number' &&
    ['low', 'medium', 'high'].includes(entry.level) &&
    typeof entry.checkedAt === 'number'
  )
}

export function loadHistory(): HistoryEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isEntry).slice(0, HISTORY_LIMIT) : []
  } catch {
    return []
  }
}

/** Returns the new list even if it could not be saved. */
export function addToHistory(
  current: HistoryEntry[],
  message: string,
  result: { risk_score: number; risk_level: RiskLevel },
  now = Date.now(),
): HistoryEntry[] {
  const entry: HistoryEntry = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    preview: truncate(message),
    score: result.risk_score,
    level: result.risk_level,
    checkedAt: now,
  }
  const next = [entry, ...current].slice(0, HISTORY_LIMIT)
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
  } catch {
    // History is a convenience; carry on without it.
  }
  return next
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY)
  } catch {
    // Nothing to do.
  }
}

export function loadTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // The theme simply will not persist.
  }
}
