import type { AnalyzeResponse, ErrorResponse, HealthResponse } from '../../server/schema'

export type ApiErrorKind = 'network' | 'rate_limit' | 'invalid' | 'server'

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Slightly longer than the server's own worst case (a timeout plus a retry).
const CLIENT_TIMEOUT_MS = 55_000

const isErrorBody = (body: unknown): body is ErrorResponse =>
  typeof (body as ErrorResponse | null)?.error?.message === 'string'

export async function analyze(message: string): Promise<AnalyzeResponse> {
  let response: Response
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    })
  } catch {
    throw new ApiError('network', 'We could not reach RedFlag. Check your internet connection and try again.')
  }

  const body: unknown = await response.json().catch(() => null)
  if (response.ok && body) return body as AnalyzeResponse

  const detail = isErrorBody(body) ? body.error.message : null
  if (response.status === 429) {
    throw new ApiError('rate_limit', detail ?? 'Too many checks in a short time. Wait a minute and try again.')
  }
  if (response.status === 400 || response.status === 413) {
    throw new ApiError('invalid', detail ?? 'That message could not be checked.')
  }
  throw new ApiError('server', detail ?? 'The RedFlag server is not responding. Please try again.')
}

export async function fetchHealth(): Promise<HealthResponse | null> {
  try {
    const response = await fetch('/api/health')
    return response.ok ? ((await response.json()) as HealthResponse) : null
  } catch {
    return null
  }
}
