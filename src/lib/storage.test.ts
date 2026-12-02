import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addToHistory, clearHistory, loadHistory, loadTheme, saveTheme, truncate, type HistoryEntry } from './storage'

const result = { risk_score: 92, risk_level: 'high' as const }

function memoryStorage() {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  }
}

beforeEach(() => vi.stubGlobal('localStorage', memoryStorage()))
afterEach(() => vi.unstubAllGlobals())

describe('history storage', () => {
  it('keeps the newest ten checks', () => {
    let history: HistoryEntry[] = []
    for (let i = 0; i < 12; i++) history = addToHistory(history, `message ${i}`, result, i)
    expect(loadHistory()).toHaveLength(10)
    expect(loadHistory()[0]!.preview).toBe('message 11')
  })

  it('stores only a truncated message', () => {
    addToHistory([], 'x'.repeat(500), result)
    expect(loadHistory()[0]!.preview).toHaveLength(80)
    expect(truncate('a\n\n b')).toBe('a b')
  })

  it('clears', () => {
    addToHistory([], 'message', result)
    clearHistory()
    expect(loadHistory()).toEqual([])
  })

  it('ignores corrupt data', () => {
    localStorage.setItem('redflag:history', '{not json')
    expect(loadHistory()).toEqual([])
    localStorage.setItem('redflag:history', '[{"junk":true}, null]')
    expect(loadHistory()).toEqual([])
  })

  it('survives storage that throws', () => {
    const boom = () => {
      throw new Error('blocked')
    }
    vi.stubGlobal('localStorage', { getItem: boom, setItem: boom, removeItem: boom })
    expect(loadHistory()).toEqual([])
    expect(addToHistory([], 'message', result)).toHaveLength(1)
    expect(() => clearHistory()).not.toThrow()
    expect(loadTheme()).toBe('dark')
    expect(() => saveTheme('light')).not.toThrow()
  })
})
