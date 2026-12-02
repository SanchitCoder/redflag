import { describe, expect, it } from 'vitest'
import { SAMPLES } from '../../server/demo'
import { buildSegments } from './highlight'

const marked = (message: string, evidence: string[]) =>
  buildSegments(message, evidence.map((e) => ({ evidence: e }))).filter((s) => s.flags.length)

describe('highlighting', () => {
  it('rebuilds the original message exactly', () => {
    for (const sample of SAMPLES) {
      const segments = buildSegments(sample.message, sample.result.flags)
      expect(segments.map((s) => s.text).join('')).toBe(sample.message)
      expect(segments.filter((s) => s.flags.length)).toHaveLength(sample.result.flags.length)
    }
  })

  it('marks the original casing and spacing', () => {
    expect(marked('You WILL   be blocked', ['will be Blocked'])).toEqual([{ text: 'WILL   be blocked', flags: [0] }])
  })

  it('orders marks by position, keeping each flag index', () => {
    expect(marked('pay now or lose it', ['lose it', 'pay now']).map((s) => s.flags)).toEqual([[1], [0]])
  })

  it('merges overlapping and nested evidence into one mark', () => {
    expect(marked('call this number today please', ['call this number', 'number today', 'this'])).toEqual([
      { text: 'call this number today', flags: [0, 1, 2] },
    ])
  })

  it('keeps adjacent spans separate', () => {
    expect(marked('abcd', ['ab', 'cd'])).toHaveLength(2)
  })

  it('never marks evidence that is not there', () => {
    expect(buildSegments('hello world', [{ evidence: 'send OTP' }])).toEqual([{ text: 'hello world', flags: [] }])
  })

  it('does not interpret markup', () => {
    const message = '<img src=x onerror=alert(1)> pay now'
    expect(buildSegments(message, [{ evidence: 'pay now' }]).map((s) => s.text).join('')).toBe(message)
  })
})
