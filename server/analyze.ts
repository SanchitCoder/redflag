// Builds the prompt, calls Groq, validates the answer and post-processes it.
import Groq from 'groq-sdk'
import type { ChatCompletionCreateParamsNonStreaming as CompletionParams } from 'groq-sdk/resources/chat/completions'
import { getConfig, type Config } from './config.js'
import { matchDemo } from './demo.js'
import { postProcess } from './postprocess.js'
import { OUTPUT_JSON_SCHEMA, OUTPUT_SCHEMA_NAME, buildMessages } from './prompt.js'
import { VerdictSchema, type AnalyzeResponse, type Verdict } from './schema.js'

// Call settings (see README, "Prompt engineering").
const TEMPERATURE = 0.2
const MAX_COMPLETION_TOKENS = 1200
const TIMEOUT_MS = 20_000
const RETRIES = 1

/** An error with a status code and a message that is safe to show the user. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

class ModelOutputError extends Error {}

type FormatMode = 'json_schema' | 'json_object'

/** Sends one request to the model and returns the raw text it produced. */
export type Complete = (params: CompletionParams) => Promise<string>

function groqCompletion(apiKey: string): Complete {
  const client = new Groq({ apiKey, timeout: TIMEOUT_MS, maxRetries: 0 })
  return async (params) => {
    const completion = await client.chat.completions.create(params)
    return completion.choices[0]?.message?.content ?? ''
  }
}

export function buildParams(message: string, mode: FormatMode, config: Config): CompletionParams {
  const params: CompletionParams = {
    model: config.model,
    messages: buildMessages(message, { includeSchemaText: mode === 'json_object' }),
    temperature: TEMPERATURE,
    max_completion_tokens: MAX_COMPLETION_TOKENS,
    response_format:
      mode === 'json_schema'
        ? {
            type: 'json_schema',
            json_schema: { name: OUTPUT_SCHEMA_NAME, strict: true, schema: OUTPUT_JSON_SCHEMA },
          }
        : { type: 'json_object' },
  }
  // Reasoning controls exist only on reasoning models such as gpt-oss.
  if (config.model.includes('gpt-oss')) {
    params.reasoning_effort = config.reasoningEffort
    params.include_reasoning = false
  }
  return params
}

export function parseVerdict(raw: string): Verdict {
  let json: unknown
  try {
    json = JSON.parse(raw)
  } catch {
    throw new ModelOutputError('Model did not return valid JSON')
  }
  const parsed = VerdictSchema.safeParse(json)
  if (!parsed.success) throw new ModelOutputError('Model JSON did not match the schema')
  return parsed.data
}

const statusOf = (error: unknown) => (error instanceof Groq.APIError ? error.status : undefined)

const isRetryable = (error: unknown) =>
  error instanceof ModelOutputError || (statusOf(error) ?? 0) >= 500

async function askModel(message: string, config: Config, complete: Complete): Promise<Verdict> {
  let mode: FormatMode = 'json_schema'
  let retriesLeft = RETRIES

  for (;;) {
    try {
      return parseVerdict(await complete(buildParams(message, mode, config)))
    } catch (error) {
      // Strict schema mode rejected for this model: fall back to plain JSON mode.
      if (mode === 'json_schema' && statusOf(error) === 400) {
        console.warn('[redflag] strict schema mode failed, falling back to json_object')
        mode = 'json_object'
        continue
      }
      if (retriesLeft > 0 && isRetryable(error)) {
        retriesLeft -= 1
        continue
      }
      throw toAppError(error)
    }
  }
}

function toAppError(error: unknown): AppError {
  // Log only the kind of failure: never the key or the user's message.
  console.error(
    `[redflag] model call failed: ${error instanceof Error ? error.constructor.name : 'unknown'} ${statusOf(error) ?? ''}`,
  )
  if (error instanceof ModelOutputError) {
    return new AppError(502, 'bad_model_output', 'The AI gave an answer we could not read. Please try again.')
  }
  if (error instanceof Groq.APIConnectionTimeoutError) {
    return new AppError(504, 'ai_timeout', 'The AI took too long to answer. Please try again.')
  }
  const status = statusOf(error)
  if (status === 401 || status === 403) {
    return new AppError(502, 'ai_auth', "The AI service rejected the server's API key. Check GROQ_API_KEY.")
  }
  if (status === 404) {
    return new AppError(502, 'ai_model', 'The configured AI model was not found. Check GROQ_MODEL.')
  }
  if (status === 429) {
    return new AppError(429, 'ai_busy', 'The AI service is busy. Wait a few seconds and try again.')
  }
  return new AppError(502, 'ai_unavailable', 'We could not reach the AI service. Please try again.')
}

/** Analyses an already-validated message. Uses canned results without a key. */
export async function analyzeMessage(
  message: string,
  { config = getConfig(), complete }: { config?: Config; complete?: Complete } = {},
): Promise<AnalyzeResponse> {
  const startedAt = Date.now()

  if (!config.apiKey) {
    return {
      ...postProcess(matchDemo(message), message),
      model: 'demo',
      latencyMs: Date.now() - startedAt,
      demo: true,
    }
  }

  const verdict = await askModel(message, config, complete ?? groqCompletion(config.apiKey))
  return {
    ...postProcess(verdict, message),
    model: config.model,
    latencyMs: Date.now() - startedAt,
    demo: false,
  }
}
