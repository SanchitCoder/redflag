import type { Variants } from 'framer-motion'

/** Cards rise and fade in, one after another. */
export const stagger: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08 } },
}

export const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
}

export const list: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } },
}

export const listItem: Variants = {
  hidden: { opacity: 0, x: 10 },
  shown: { opacity: 1, x: 0, transition: { duration: 0.28, ease: 'easeOut' } },
}
