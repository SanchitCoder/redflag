import { motion } from 'framer-motion'
import { CircleAlert, RotateCcw } from 'lucide-react'
import type { ApiErrorKind } from '../lib/api'

const TITLES: Record<ApiErrorKind, string> = {
  network: 'Connection problem',
  rate_limit: 'Slow down a moment',
  invalid: 'Check your message',
  server: 'Something went wrong',
}

type Props = { kind: ApiErrorKind; message: string; onRetry: () => void }

export function ErrorNotice({ kind, message, onRetry }: Props) {
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="card flex flex-col gap-3 border-signal p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex gap-3">
        <CircleAlert size={20} className="mt-0.5 shrink-0 text-signal" aria-hidden="true" />
        <div>
          <p className="font-semibold">{TITLES[kind]}</p>
          <p className="text-sm text-muted">{message}</p>
        </div>
      </div>
      <button type="button" className="btn-ghost shrink-0" onClick={onRetry}>
        <RotateCcw size={16} aria-hidden="true" />
        Try again
      </button>
    </motion.div>
  )
}
