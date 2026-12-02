import { CATEGORY_KEYS, CATEGORY_LABELS } from '../../server/constants'

export function Hero() {
  return (
    <div className="lg:pt-2">
      <p className="eyebrow max-sm:hidden">AI scam detector</p>
      <h1 className="text-2xl font-bold sm:mt-3 sm:text-4xl lg:text-5xl">
        Got a suspicious message? <span className="text-signal">Check it first.</span>
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted sm:mt-4 sm:text-base">
        Paste an SMS, WhatsApp forward, email or job offer. Get a risk score, the words that give it away, and what to
        do next.
      </p>
      <div className="mt-8 hidden border-t border-line pt-5 lg:block">
        <p className="eyebrow">8 red flags checked</p>
        <ul className="mt-3 grid max-w-md grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-muted">
          {CATEGORY_KEYS.map((key, index) => (
            <li key={key} className="flex gap-2.5">
              <span className="font-mono text-xs leading-6" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              {CATEGORY_LABELS[key]}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
