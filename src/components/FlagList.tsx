import { motion } from 'framer-motion'
import { CATEGORY_LABELS, type RiskLevel } from '../../server/constants'
import type { Flag } from '../../server/schema'
import { list, listItem } from '../lib/motion'

export function FlagList({ flags, level }: { flags: Flag[]; level: RiskLevel }) {
  return (
    <section className="card p-5" aria-label="Red flags">
      <h3 className="eyebrow">Red flags ({flags.length})</h3>
      {flags.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          {level === 'low'
            ? 'No red flags found. Stay alert if the sender follows up with a link, a payment or a request for codes.'
            : 'No specific phrases could be quoted from this message. Read the summary and advice before acting.'}
        </p>
      ) : (
        <motion.ul variants={list} initial="hidden" animate="shown" className="mt-2 divide-y divide-line">
          {flags.map((flag) => {
            const category = CATEGORY_LABELS[flag.category]
            return (
              <motion.li key={`${flag.category}-${flag.evidence}`} variants={listItem} className="py-3.5 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h4 className="font-heading font-bold">{flag.label}</h4>
                  {category.toLowerCase() !== flag.label.toLowerCase() && (
                    <span className="font-mono text-xs text-muted">{category}</span>
                  )}
                </div>
                <p className="mt-2">
                  <q className="rounded-md border-l-2 border-signal bg-bg px-2 py-1 font-mono text-[13px] [box-decoration-break:clone] [overflow-wrap:anywhere]">
                    {flag.evidence}
                  </q>
                </p>
                <p className="mt-2 text-sm text-muted">{flag.explanation}</p>
              </motion.li>
            )
          })}
        </motion.ul>
      )}
    </section>
  )
}
