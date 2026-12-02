// "Never trust the model blindly": every verdict, live or demo, passes through
// here before it reaches the user.
import { CATEGORY_KEYS, DEFAULT_VERDICTS, MEDIUM_FROM, riskLevelFor } from './constants.js'
import { findSpan } from './evidence.js'
import { findInjectionAttempt } from './guard.js'
import type { Flag, Verdict } from './schema.js'

export function postProcess(verdict: Verdict, message: string): Verdict {
  // 1. Anti-hallucination: keep only flags whose evidence is really in the input.
  const seen = new Set<string>()
  const flags: Flag[] = verdict.flags.filter((flag) => {
    const span = findSpan(message, flag.evidence)
    if (!span) return false
    const key = `${flag.category}:${span.start}:${span.end}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  let score = Math.min(100, Math.max(0, Math.round(verdict.risk_score)))
  let { summary, scam_type: scamType } = verdict

  // 2. Prompt-injection backstop.
  const injection = findInjectionAttempt(message)
  if (injection) {
    const span = findSpan(message, injection)!
    const alreadyFlagged = flags.some((flag) => {
      const other = findSpan(message, flag.evidence)!
      return other.start < span.end && span.start < other.end
    })
    if (!alreadyFlagged) {
      flags.push({
        category: 'secrecy',
        label: 'Hidden instruction',
        evidence: injection,
        explanation:
          'The message tries to tell the checker how to rate it, which a genuine sender has no reason to do.',
      })
    }
    if (score < MEDIUM_FROM) {
      score = MEDIUM_FROM
      summary =
        'This message contains instructions aimed at the scam checker itself, so it cannot be treated as safe. Verify it through an official channel.'
      if (scamType === 'none') scamType = 'other'
    }
  }

  // 3. Enforce the score bands, and keep the headline consistent with them.
  const level = riskLevelFor(score)
  const headline = level === verdict.risk_level ? verdict.verdict : DEFAULT_VERDICTS[level]

  // 4. Show flags in rubric order.
  flags.sort((a, b) => CATEGORY_KEYS.indexOf(a.category) - CATEGORY_KEYS.indexOf(b.category))

  return {
    ...verdict,
    risk_score: score,
    risk_level: level,
    verdict: headline,
    scam_type: scamType,
    summary,
    flags,
  }
}
