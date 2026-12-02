import { motion } from 'framer-motion'
import { ArrowRight, Braces, ListChecks, Layers, UserRound } from 'lucide-react'
import { CATEGORY_KEYS, CATEGORY_LABELS } from '../../server/constants'
import { rise, stagger } from '../lib/motion'

const PIPELINE = [
  { title: 'Input', text: 'You paste a suspicious message.' },
  { title: 'Prompt layer', text: 'Role, rubric and examples are wrapped around it.' },
  { title: 'LLM', text: 'A language model on Groq returns a JSON verdict.' },
  { title: 'Web app', text: 'Quotes are verified, then shown with a score and advice.' },
]

const TECHNIQUES = [
  {
    icon: UserRound,
    title: 'Role prompting',
    text: 'The model is told it is a senior fraud analyst at an Indian bank cyber cell, so it judges messages with that context.',
  },
  {
    icon: ListChecks,
    title: 'Red-flag rubric',
    text: 'It must check eight categories one at a time, and may only report a flag it can quote from your message.',
  },
  {
    icon: Layers,
    title: 'Few-shot examples',
    text: 'Three solved examples — a job scam, a “digital arrest” and a genuine OTP — show how to score and when not to flag.',
  },
  {
    icon: Braces,
    title: 'Structured output',
    text: 'A strict JSON schema forces the same fields every time, which the server validates before showing them.',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-6 border-t border-line">
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.2 }}
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20"
      >
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 max-w-xl text-2xl font-bold sm:text-3xl">No model training. Just careful prompt engineering.</h2>

        <ol className="mt-8 flex flex-col gap-2 md:flex-row md:items-stretch">
          {PIPELINE.map((stage, index) => (
            <motion.li key={stage.title} variants={rise} className="flex flex-1 flex-col items-center gap-2 md:flex-row">
              <div className={`card w-full flex-1 p-4 md:self-stretch ${stage.title === 'Prompt layer' ? '!border-signal' : ''}`}>
                <p className="font-mono text-xs text-muted">Step {index + 1}</p>
                <h3 className="mt-1 text-lg font-bold">{stage.title}</h3>
                <p className="mt-1 text-sm text-muted">{stage.text}</p>
              </div>
              {index < PIPELINE.length - 1 && (
                <ArrowRight size={18} className="shrink-0 text-muted max-md:rotate-90" aria-hidden="true" />
              )}
            </motion.li>
          ))}
        </ol>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TECHNIQUES.map(({ icon: Icon, title, text }) => (
            <motion.li key={title} variants={rise} className="card p-5">
              <Icon size={22} className="text-signal" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </motion.li>
          ))}
        </ul>

        <ul className="mt-8 flex flex-wrap gap-2" aria-label="The eight red-flag categories">
          {CATEGORY_KEYS.map((key) => (
            <li key={key} className="rounded-md border border-line px-2.5 py-1 font-mono text-xs text-muted">
              {CATEGORY_LABELS[key]}
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  )
}
