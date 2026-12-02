import { motion } from 'framer-motion'
import { Trash2, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { RISK_STYLES } from '../lib/risk'
import type { HistoryEntry } from '../lib/storage'

type Props = {
  open: boolean
  entries: HistoryEntry[]
  onClose: () => void
  onClear: () => void
}

const formatTime = (time: number) =>
  new Date(time).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export function HistoryDrawer({ open, entries, onClose, onClear }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  // A native modal dialog gives focus trapping and Escape-to-close for free.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby="history-title"
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(event) => event.target === ref.current && onClose()}
      className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-sm border-0 border-l border-line bg-transparent p-0 text-fg backdrop:bg-black/60"
    >
      {open && (
        <motion.div
          initial={{ x: 32, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex h-full flex-col bg-panel"
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 id="history-title" className="text-lg font-bold">
              Recent checks
            </h2>
            <button type="button" className="btn-ghost w-11 !px-0" onClick={onClose} aria-label="Close recent checks">
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          {entries.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted">Nothing here yet. Your last 10 checks will appear here.</p>
          ) : (
            <ul className="flex-1 divide-y divide-line overflow-y-auto">
              {entries.map((entry) => {
                const { word, text, icon: Icon } = RISK_STYLES[entry.level]
                return (
                  <li key={entry.id} className="px-5 py-4">
                    <p className="text-sm [overflow-wrap:anywhere]">{entry.preview}</p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <span className={`inline-flex items-center gap-1.5 font-bold ${text}`}>
                        <Icon size={14} aria-hidden="true" />
                        {entry.score} · {word}
                      </span>
                      <time className="text-muted" dateTime={new Date(entry.checkedAt).toISOString()}>
                        {formatTime(entry.checkedAt)}
                      </time>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          <div className="mt-auto border-t border-line p-4">
            <button type="button" className="btn-ghost w-full" onClick={onClear} disabled={entries.length === 0}>
              <Trash2 size={16} aria-hidden="true" />
              Clear history
            </button>
            <p className="mt-2 text-xs text-muted">Stored only in this browser.</p>
          </div>
        </motion.div>
      )}
    </dialog>
  )
}
