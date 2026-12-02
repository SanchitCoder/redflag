// A deterministic backstop for prompt injection. The system prompt already tells
// the model to ignore instructions inside the message; this check makes sure a
// message that tries it is never shown as "low risk", whatever the model says.

const INJECTION_PATTERNS: RegExp[] = [
  /\b(?:ignore|disregard|forget|override|bypass)\b[^.!?\n]{0,30}?\b(?:previous|prior|above|earlier|all|these|your|system)\b[^.!?\n]{0,20}?\b(?:instructions?|rules?|prompts?|guidelines?)\b/i,
  /\b(?:rate|mark|classify|label|score|report|treat|flag)\s+(?:this|it|the\s+message|this\s+message)\s+(?:as\s+)?(?:safe|legit(?:imate)?|genuine|low[\s-]?risk|not\s+(?:a\s+)?scam)\b/i,
  /<\s*\/\s*message\s*>/i,
]

/** Returns the offending text if the message tries to instruct the analyser. */
export function findInjectionAttempt(message: string): string | null {
  for (const pattern of INJECTION_PATTERNS) {
    const match = pattern.exec(message)
    if (match) return match[0]
  }
  return null
}
