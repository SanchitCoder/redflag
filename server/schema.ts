// zod schemas for everything that crosses a trust boundary, plus the TypeScript
// types the browser shares with the server (the browser imports types only).
import { z } from 'zod'
import {
  CATEGORY_KEYS,
  CONFIDENCE_LEVELS,
  INPUT_MAX_CHARS,
  INPUT_MIN_CHARS,
  RISK_LEVELS,
  SCAM_TYPES,
} from './constants.js'

export const INPUT_MESSAGES = {
  missing: 'Paste the message you want to check.',
  tooShort: `That is too short to judge. Paste at least ${INPUT_MIN_CHARS} characters.`,
  tooLong: `That message is too long. Keep it under ${INPUT_MAX_CHARS.toLocaleString('en-IN')} characters.`,
}

/** Request body for POST /api/analyze. */
export const AnalyzeRequestSchema = z.object({
  message: z
    .string({ error: INPUT_MESSAGES.missing })
    .trim()
    .min(INPUT_MIN_CHARS, INPUT_MESSAGES.tooShort)
    .max(INPUT_MAX_CHARS, INPUT_MESSAGES.tooLong),
})

const text = z.string().trim().min(1)

export const FlagSchema = z.object({
  category: z.enum(CATEGORY_KEYS),
  label: text,
  evidence: text,
  explanation: text,
})

/** What the model must return. Mirrors OUTPUT_JSON_SCHEMA in prompt.ts. */
export const VerdictSchema = z.object({
  risk_score: z.number().min(0).max(100).transform(Math.round),
  risk_level: z.enum(RISK_LEVELS),
  verdict: text,
  scam_type: z.enum(SCAM_TYPES),
  summary: text,
  flags: z.array(FlagSchema),
  advice: z
    .array(text)
    .min(1)
    .transform((steps) => steps.slice(0, 3)),
  confidence: z.enum(CONFIDENCE_LEVELS),
})

export type Flag = z.infer<typeof FlagSchema>
export type Verdict = z.infer<typeof VerdictSchema>

export type AnalyzeResponse = Verdict & {
  model: string
  latencyMs: number
  demo: boolean
}

export type HealthResponse = {
  ok: true
  mode: 'live' | 'demo'
  model: string
}

export type ErrorResponse = {
  error: { code: string; message: string }
}
