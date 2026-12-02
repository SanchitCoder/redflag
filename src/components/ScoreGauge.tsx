import { animate, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { RiskLevel } from '../../server/constants'
import { RISK_STYLES } from '../lib/risk'

const RADIUS = 70
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function ScoreGauge({ score, level }: { score: number; level: RiskLevel }) {
  const reduceMotion = useReducedMotion()
  const [counted, setCounted] = useState(0)
  const shown = reduceMotion ? score : counted
  const { word, text, border, icon: Icon } = RISK_STYLES[level]

  useEffect(() => {
    if (reduceMotion) return
    const controls = animate(0, score, { duration: 0.48, ease: 'easeOut', onUpdate: setCounted })
    return () => controls.stop()
  }, [score, reduceMotion])

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative size-44" role="img" aria-label={`Risk score ${score} out of 100: ${word}`}>
        <svg viewBox="0 0 160 160" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="80" cy="80" r={RADIUS} fill="none" strokeWidth="10" className="stroke-line" />
          <circle
            cx="80"
            cy="80"
            r={RADIUS}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            stroke="currentColor"
            className={text}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - shown / 100)}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center font-mono" aria-hidden="true">
          <span className="text-5xl font-bold leading-none tabular-nums">{Math.round(shown)}</span>
          <span className="mt-1 text-xs text-muted">out of 100</span>
        </div>
      </div>
      <p className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-sm font-semibold ${text} ${border}`}>
        <Icon size={16} aria-hidden="true" />
        {word}
      </p>
    </div>
  )
}
