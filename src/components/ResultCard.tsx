import { motion } from 'framer-motion'
import { Check, Copy, RotateCcw } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { SCAM_TYPE_LABELS } from '../../server/constants'
import type { AnalyzeResponse } from '../../server/schema'
import { rise, stagger } from '../lib/motion'
import { buildReport, copyText } from '../lib/report'
import { useMediaQuery } from '../lib/useMediaQuery'
import { AdviceBox } from './AdviceBox'
import { FlagList } from './FlagList'
import { HighlightedMessage } from './HighlightedMessage'
import { ScoreGauge } from './ScoreGauge'

type Props = {
  result: AnalyzeResponse
  message: string
  onReset: () => void
}

const Rise = ({ children }: { children: ReactNode }) => <motion.div variants={rise}>{children}</motion.div>

export function ResultCard({ result, message, onReset }: Props) {
  const twoColumns = useMediaQuery('(min-width: 1024px)')
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle')

  useEffect(() => {
    if (copied === 'idle') return
    const timer = window.setTimeout(() => setCopied('idle'), 2500)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => setCopied((await copyText(buildReport(result, message))) ? 'done' : 'failed')

  const verdict = (
    <Rise>
      <section className="card p-5" aria-label="Verdict">
        <ScoreGauge score={result.risk_score} level={result.risk_level} />
        <div className="mt-5 border-t border-line pt-5">
          <h2 className="text-2xl font-bold sm:text-3xl">{result.verdict}</h2>
          <p className="mt-3 inline-block rounded-md border border-line px-2 py-0.5 font-mono text-xs">
            {SCAM_TYPE_LABELS[result.scam_type]}
          </p>
          <p className="mt-3">{result.summary}</p>
          <p className="mt-3 font-mono text-xs text-muted">
            Confidence: {result.confidence}
            {result.demo ? ' · demo result' : ` · ${result.model} · ${(result.latencyMs / 1000).toFixed(1)} s`}
          </p>
        </div>
      </section>
    </Rise>
  )
  const highlighted = (
    // Raised so the tooltip can overlap the card below it.
    <motion.div variants={rise} className="relative z-10">
      <HighlightedMessage message={message} flags={result.flags} />
    </motion.div>
  )
  const flags = (
    <Rise>
      <FlagList flags={result.flags} level={result.risk_level} />
    </Rise>
  )
  const advice = (
    <Rise>
      <AdviceBox advice={result.advice} level={result.risk_level} />
    </Rise>
  )

  return (
    <motion.div variants={stagger} initial="hidden" animate="shown">
      <h2 className="sr-only">Result</h2>
      {twoColumns ? (
        <div className="grid grid-cols-2 items-start gap-5">
          <div className="space-y-5">
            {highlighted}
            {advice}
          </div>
          <div className="space-y-5">
            {verdict}
            {flags}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {verdict}
          {highlighted}
          {flags}
          {advice}
        </div>
      )}

      <motion.div variants={rise} className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="btn-ghost" onClick={copy}>
          {copied === 'done' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied === 'done' ? 'Copied' : copied === 'failed' ? 'Copy failed' : 'Copy report'}
        </button>
        <button type="button" className="btn-ghost" onClick={onReset}>
          <RotateCcw size={16} aria-hidden="true" />
          Check another
        </button>
        <span className="sr-only" aria-live="polite">
          {copied === 'done' ? 'Report copied to clipboard' : ''}
        </span>
      </motion.div>
    </motion.div>
  )
}
