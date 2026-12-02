import { describe, expect, it } from 'vitest'
import { riskLevelFor } from './constants.js'
import { AnalyzeRequestSchema, VerdictSchema } from './schema.js'
import { FEW_SHOT, OUTPUT_JSON_SCHEMA } from './prompt.js'

describe('request validation', () => {
  it('trims the message', () => {
    expect(AnalyzeRequestSchema.parse({ message: '   hello there friend  ' }).message).toBe('hello there friend')
  })

  it.each([
    ['missing', {}],
    ['not a string', { message: 12345678901 }],
    ['too short', { message: 'hi' }],
    ['too short after trimming', { message: '   short     ' }],
    ['too long', { message: 'a'.repeat(4001) }],
  ])('rejects a message that is %s', (_name, body) => {
    const result = AnalyzeRequestSchema.safeParse(body)
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBeTruthy()
  })

  it('accepts the limits themselves', () => {
    expect(AnalyzeRequestSchema.safeParse({ message: 'a'.repeat(10) }).success).toBe(true)
    expect(AnalyzeRequestSchema.safeParse({ message: 'a'.repeat(4000) }).success).toBe(true)
  })
})

describe('model output validation', () => {
  const valid = FEW_SHOT[0]!.answer

  it('accepts every few-shot answer, with a matching risk band', () => {
    for (const { answer } of FEW_SHOT) {
      expect(VerdictSchema.safeParse(answer).success).toBe(true)
      expect(answer.risk_level).toBe(riskLevelFor(answer.risk_score))
    }
  })

  it.each([
    ['a score above 100', { risk_score: 140 }],
    ['a score as text', { risk_score: '90' }],
    ['an unknown scam type', { scam_type: 'phishing' }],
    ['an unknown flag category', { flags: [{ category: 'x', label: 'x', evidence: 'x', explanation: 'x' }] }],
    ['no advice', { advice: [] }],
  ])('rejects %s', (_name, patch) => {
    expect(VerdictSchema.safeParse({ ...valid, ...patch }).success).toBe(false)
  })

  it('keeps at most three advice steps', () => {
    expect(VerdictSchema.parse({ ...valid, advice: ['a', 'b', 'c', 'd'] }).advice).toHaveLength(3)
  })

  it('declares a strict-mode compatible JSON schema', () => {
    const check = (node: any) => {
      if (node?.type === 'object') {
        expect(node.additionalProperties).toBe(false)
        expect([...node.required].sort()).toEqual(Object.keys(node.properties).sort())
        Object.values(node.properties).forEach(check)
      }
      if (node?.type === 'array') check(node.items)
    }
    check(OUTPUT_JSON_SCHEMA)
  })
})

describe('score bands', () => {
  it.each([
    [0, 'low'],
    [34, 'low'],
    [35, 'medium'],
    [69, 'medium'],
    [70, 'high'],
    [100, 'high'],
  ])('%i is %s', (score, level) => {
    expect(riskLevelFor(score)).toBe(level)
  })
})
