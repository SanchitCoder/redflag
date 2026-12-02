import { describe, expect, it } from 'vitest'
import { riskLevelFor } from './constants.js'
import { GENERIC_DEMO_RESULT, SAMPLES, matchDemo } from './demo.js'
import { findSpan } from './evidence.js'
import { postProcess } from './postprocess.js'
import { VerdictSchema } from './schema.js'

const sample = (id: string) => SAMPLES.find((s) => s.id === id)!

describe('demo samples', () => {
  it.each(SAMPLES.map((s) => [s.id, s] as const))('%s is valid and survives post-processing unchanged', (_id, s) => {
    expect(VerdictSchema.safeParse(s.result).success).toBe(true)
    expect(s.result.risk_level).toBe(riskLevelFor(s.result.risk_score))
    for (const flag of s.result.flags) expect(findSpan(s.message, flag.evidence)).not.toBeNull()
    expect(matchDemo(s.message)).toBe(s.result)
    expect(postProcess(s.result, s.message)).toEqual(s.result)
  })

  it('reproduces the slide-5 KYC example exactly', () => {
    const kyc = sample('kyc')
    expect(kyc.message).toBe(
      'Dear Customer, your bank account will be BLOCKED within 24 hours. Complete KYC now: http://kyc-verify-update.in or call 98XXX XXX21. Do not share this message. – Customer Care',
    )
    const result = postProcess(matchDemo(kyc.message), kyc.message)
    expect(result).toMatchObject({ risk_score: 92, risk_level: 'high', verdict: 'Likely scam', scam_type: 'kyc_bank' })
    expect(result.flags.map((f) => [f.label, f.evidence])).toEqual([
      ['Urgency', 'within 24 hours'],
      ['Threat', 'will be BLOCKED'],
      ['Unknown number', '98XXX XXX21'],
      ['Fake link', 'http://kyc-verify-update.in'],
      ['Secrecy', 'Do not share this message'],
    ])
  })

  it('matches a reworded message to the nearest sample', () => {
    expect(matchDemo('Sir your KYC is pending, bank account gets blocked tonight')).toBe(sample('kyc').result)
    expect(matchDemo('Part-time job: earn daily from home, ping us on Telegram')).toBe(sample('job').result)
  })

  it('does not treat an OTP request as a genuine OTP notice', () => {
    expect(matchDemo('Send me the OTP you got, it is valid for 5 minutes')).not.toBe(sample('otp').result)
  })

  it('falls back to a generic medium-risk result', () => {
    expect(matchDemo('See you at the library at five?')).toBe(GENERIC_DEMO_RESULT)
    expect(GENERIC_DEMO_RESULT.risk_level).toBe('medium')
  })
})
