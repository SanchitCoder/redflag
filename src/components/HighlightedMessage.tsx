import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Flag } from '../../server/schema'
import { buildSegments } from '../lib/highlight'

type Active = { segment: number; anchor: HTMLElement }

const TOOLTIP_WIDTH = 288

export function HighlightedMessage({ message, flags }: { message: string; flags: Flag[] }) {
  const id = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<Active | null>(null)
  const [position, setPosition] = useState({ top: 0, left: 0, width: TOOLTIP_WIDTH })
  const segments = buildSegments(message, flags)
  const marked = segments.some((segment) => segment.flags.length > 0)
  const activeFlags = active ? (segments[active.segment]?.flags ?? []) : []

  // Place the tooltip under the active mark without letting it leave the card.
  useLayoutEffect(() => {
    const box = boxRef.current
    if (!active || !box) return
    const bounds = box.getBoundingClientRect()
    const lines = active.anchor.getClientRects()
    const first = lines[0]
    const last = lines[lines.length - 1]
    if (!first || !last) return
    const width = Math.min(TOOLTIP_WIDTH, bounds.width)
    setPosition({
      top: last.bottom - bounds.top + 8,
      left: Math.max(0, Math.min(first.left - bounds.left, bounds.width - width)),
      width,
    })
  }, [active])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') setActive(null)
  }

  return (
    <section className="card p-5" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="eyebrow">
        Your message
      </h3>
      <div ref={boxRef} className="relative mt-3">
        <p className="whitespace-pre-wrap text-base leading-9 [overflow-wrap:anywhere]">
          {segments.map((segment, index) =>
            segment.flags.length === 0 ? (
              <span key={index}>{segment.text}</span>
            ) : (
              <mark
                key={index}
                tabIndex={0}
                className="evidence-mark"
                data-active={active?.segment === index}
                aria-describedby={`${id}-desc-${index}`}
                onMouseEnter={(event) => setActive({ segment: index, anchor: event.currentTarget })}
                onMouseLeave={() => setActive(null)}
                onFocus={(event) => setActive({ segment: index, anchor: event.currentTarget })}
                onBlur={() => setActive(null)}
                onKeyDown={onKeyDown}
              >
                {segment.text}
              </mark>
            ),
          )}
        </p>

        {/* Descriptions for screen readers, one per mark. */}
        {segments.map((segment, index) =>
          segment.flags.length ? (
            <span key={index} id={`${id}-desc-${index}`} hidden>
              {segment.flags.map((i) => `Red flag, ${flags[i]!.label}: ${flags[i]!.explanation}`).join(' ')}
            </span>
          ) : null,
        )}

        {activeFlags.length > 0 && (
          <div
            role="tooltip"
            style={position}
            className="pointer-events-none absolute z-10 space-y-2 rounded-xl border border-line-strong bg-bg p-3 shadow-md"
          >
            {activeFlags.map((i) => (
              <div key={i}>
                <p className="font-mono text-xs font-bold uppercase tracking-wide text-signal">{flags[i]!.label}</p>
                <p className="mt-0.5 text-sm leading-snug">{flags[i]!.explanation}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
        {marked ? 'Hover, tap or tab to an underlined phrase to see why it is flagged.' : 'No phrases are highlighted.'}
      </p>
    </section>
  )
}
