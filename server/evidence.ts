// Anti-hallucination helper: does a quoted "evidence" span really exist in the
// message? Used by the server to drop invented flags and by the browser to
// highlight the real ones, so both always agree.

export type Span = { start: number; end: number }

type Normalised = { value: string; starts: number[]; ends: number[] }

/**
 * Lower-cases and collapses whitespace, remembering where each normalised
 * character came from so a match can be mapped back to the original text.
 */
function normalise(input: string): Normalised {
  let value = ''
  const starts: number[] = []
  const ends: number[] = []
  let index = 0

  for (const char of input) {
    const next = index + char.length
    if (/\s/u.test(char)) {
      if (value.endsWith(' ')) {
        ends[ends.length - 1] = next
      } else if (value.length > 0) {
        value += ' '
        starts.push(index)
        ends.push(next)
      }
    } else {
      const lower = char.toLowerCase()
      value += lower
      for (let i = 0; i < lower.length; i++) {
        starts.push(index)
        ends.push(next)
      }
    }
    index = next
  }

  return { value, starts, ends }
}

/**
 * Finds evidence in text with a case-insensitive, whitespace-normalised
 * comparison. Returns offsets into the original text, or null if absent.
 */
export function findSpan(text: string, evidence: string): Span | null {
  const haystack = normalise(text)
  const exact = normalise(evidence).value.trim()
  // Models sometimes wrap a quote in quotation marks that are not in the text.
  const unquoted = exact.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim()

  for (const needle of [exact, unquoted]) {
    if (needle.length < 2) continue
    const at = haystack.value.indexOf(needle)
    if (at !== -1) {
      return { start: haystack.starts[at]!, end: haystack.ends[at + needle.length - 1]! }
    }
  }
  return null
}
