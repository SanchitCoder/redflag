import { ExternalLink, Phone } from 'lucide-react'
import type { RiskLevel } from '../../server/constants'
import { RISK_STYLES } from '../lib/risk'

export function AdviceBox({ advice, level }: { advice: string[]; level: RiskLevel }) {
  return (
    <section className={`card border-l-4 p-5 ${RISK_STYLES[level].border}`} aria-label="What to do">
      <h3 className="text-lg font-bold">What to do</h3>
      <ol className="mt-3 space-y-2.5">
        {advice.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span className="font-mono text-sm leading-6 text-muted" aria-hidden="true">
              {index + 1}.
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex flex-wrap gap-2">
        <a href="tel:1930" className="btn-primary">
          <Phone size={16} aria-hidden="true" />
          Call 1930
        </a>
        <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="btn-ghost">
          Report at cybercrime.gov.in
          <ExternalLink size={16} aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </section>
  )
}
