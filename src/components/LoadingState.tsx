import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'

const STEPS = ['Reading the message', 'Checking 8 red flags', 'Writing the verdict']
// When each later step begins. The last one stays active until the answer lands.
const STEP_AT_MS = [350, 1300]

export function LoadingState() {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const timers = STEP_AT_MS.map((delay, index) => window.setTimeout(() => setStep(index + 1), delay))
    return () => timers.forEach(window.clearTimeout)
  }, [])

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <ol className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((label, index) => (
          <li key={label} aria-current={index === step ? 'step' : undefined}>
            <div className="h-1 overflow-hidden rounded-full bg-line">
              <motion.div
                className="h-full origin-left bg-signal"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: index < step ? 1 : index === step ? 0.6 : 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            </div>
            <p className={`mt-2 flex items-center gap-1.5 text-sm ${index <= step ? 'text-fg' : 'text-muted'}`}>
              {index < step && <Check size={14} aria-hidden="true" />}
              {label}
            </p>
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-4 lg:grid-cols-2" aria-hidden="true">
        <div className="card p-5">
          <div className="skeleton h-3 w-28" />
          <div className="skeleton mt-5 h-4 w-full" />
          <div className="skeleton mt-3 h-4 w-11/12" />
          <div className="skeleton mt-3 h-4 w-4/5" />
          <div className="skeleton mt-3 h-4 w-2/3" />
        </div>
        <div className="card flex flex-col items-center gap-4 p-5 max-lg:order-first">
          <div className="skeleton size-40 !rounded-full" />
          <div className="skeleton h-5 w-40" />
          <div className="skeleton h-4 w-full" />
        </div>
      </div>
    </motion.div>
  )
}
