// Environment configuration. Read at call time so tests can change it.
// The API key is returned only to analyze.ts and is never logged or sent out.

export const DEFAULT_MODEL = 'openai/gpt-oss-20b'

export type ReasoningEffort = 'low' | 'medium' | 'high'

export function getConfig(env: NodeJS.ProcessEnv = process.env) {
  const effort = env.GROQ_REASONING_EFFORT?.trim().toLowerCase()
  return {
    apiKey: env.GROQ_API_KEY?.trim() || null,
    model: env.GROQ_MODEL?.trim() || DEFAULT_MODEL,
    reasoningEffort: (effort === 'medium' || effort === 'high' ? effort : 'low') as ReasoningEffort,
  }
}

export type Config = ReturnType<typeof getConfig>
