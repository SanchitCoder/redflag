// A simple in-memory sliding-window limiter. On serverless hosting each running
// instance keeps its own counts, so treat it as a speed bump, not a guarantee.
import type { RequestHandler } from 'express'

export function rateLimit({ limit = 20, windowMs = 60_000 } = {}): RequestHandler {
  const hits = new Map<string, number[]>()

  return (req, res, next) => {
    const now = Date.now()
    const key = req.ip ?? 'unknown'

    // Stop the map growing for ever on a long-running server.
    if (hits.size > 5000) {
      for (const [ip, times] of hits) {
        if (times.every((time) => now - time >= windowMs)) hits.delete(ip)
      }
    }

    const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs)
    if (recent.length >= limit) {
      hits.set(key, recent)
      res.setHeader('Retry-After', Math.ceil((recent[0]! + windowMs - now) / 1000))
      res.status(429).json({
        error: { code: 'rate_limited', message: 'Too many checks in a short time. Wait a minute and try again.' },
      })
      return
    }
    recent.push(now)
    hits.set(key, recent)
    next()
  }
}
