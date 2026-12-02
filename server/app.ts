// The Express API. Shared by local development, `npm start` and Vercel.
import express, { type ErrorRequestHandler, type Express } from 'express'
import { AppError, analyzeMessage } from './analyze.js'
import { getConfig } from './config.js'
import { rateLimit } from './rateLimit.js'
import { AnalyzeRequestSchema, INPUT_MESSAGES, type ErrorResponse, type HealthResponse } from './schema.js'

const errorBody = (code: string, message: string): ErrorResponse => ({ error: { code, message } })

export function createApp(): Express {
  const app = express()
  app.disable('x-powered-by')
  // On Vercel the client IP arrives in X-Forwarded-For, set by Vercel's proxy.
  // Elsewhere that header can be forged, so it is not trusted.
  if (process.env.VERCEL) app.set('trust proxy', 1)

  app.get('/api/health', (_req, res) => {
    const { apiKey, model } = getConfig()
    const body: HealthResponse = { ok: true, mode: apiKey ? 'live' : 'demo', model }
    res.setHeader('Cache-Control', 'no-store')
    res.json(body)
  })

  app.post('/api/analyze', rateLimit(), express.json({ limit: '32kb' }), async (req, res) => {
    const input = AnalyzeRequestSchema.safeParse(req.body ?? {})
    if (!input.success) {
      const message = input.error.issues[0]?.message ?? INPUT_MESSAGES.missing
      res.status(400).json(errorBody('invalid_input', message))
      return
    }
    res.setHeader('Cache-Control', 'no-store')
    res.json(await analyzeMessage(input.data.message))
  })

  app.use('/api', (_req, res) => {
    res.status(404).json(errorBody('not_found', 'No such API route.'))
  })

  const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error instanceof AppError) {
      res.status(error.status).json(errorBody(error.code, error.message))
      return
    }
    const status = typeof error?.status === 'number' ? error.status : 500
    if (status === 413) {
      res.status(413).json(errorBody('invalid_input', INPUT_MESSAGES.tooLong))
    } else if (status >= 400 && status < 500) {
      res.status(400).json(errorBody('invalid_input', 'The request could not be read. Please try again.'))
    } else {
      console.error('[redflag] unexpected error:', error instanceof Error ? error.message : 'unknown')
      res.status(500).json(errorBody('server_error', 'Something went wrong on our side. Please try again.'))
    }
  }
  app.use(handleError)

  return app
}
