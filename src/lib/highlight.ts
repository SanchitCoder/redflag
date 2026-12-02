import { findSpan } from '../../server/evidence'

export type Segment = {
  text: string
  /** Indexes of the flags whose evidence covers this segment; empty if plain. */
  flags: number[]
}

/**
 * Cuts the message into segments so each evidence span can be marked.
 * Overlapping spans are merged into one mark that lists every flag involved.
 * Joining the segment texts always gives back the original message.
 */
export function buildSegments(message: string, flags: ReadonlyArray<{ evidence: string }>): Segment[] {
  const spans = flags
    .map((flag, index) => ({ index, span: findSpan(message, flag.evidence) }))
    .flatMap(({ index, span }) => (span ? [{ ...span, flags: [index] }] : []))
    .sort((a, b) => a.start - b.start || a.end - b.end)

  const merged: typeof spans = []
  for (const span of spans) {
    const last = merged[merged.length - 1]
    if (last && span.start < last.end) {
      last.end = Math.max(last.end, span.end)
      last.flags = [...last.flags, ...span.flags].sort((a, b) => a - b)
    } else {
      merged.push({ ...span })
    }
  }

  const segments: Segment[] = []
  let cursor = 0
  for (const { start, end, flags: covering } of merged) {
    if (start > cursor) segments.push({ text: message.slice(cursor, start), flags: [] })
    segments.push({ text: message.slice(start, end), flags: covering })
    cursor = end
  }
  if (cursor < message.length) segments.push({ text: message.slice(cursor), flags: [] })
  return segments
}
