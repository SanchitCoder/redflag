import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from './app.js'
import { SAMPLES } from './demo.js'
import type { ErrorResponse } from './schema.js'

let server: Server
let base: string

beforeEach(async () => {
  vi.stubEnv('GROQ_API_KEY', '')
  vi.stubEnv('GROQ_MODEL', '')
  server = createApp().listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

afterEach(() => {
  server.close()
  vi.unstubAllEnvs()
})

const post = (body: string) =>
  fetch(`${base}/api/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })

describe('API', () => {
  it('reports demo mode without a key', async () => {
    const body = await (await fetch(`${base}/api/health`)).json()
    expect(body).toEqual({ ok: true, mode: 'demo', model: 'openai/gpt-oss-20b' })
  })

  it('reports live mode with a key, without revealing it', async () => {
    vi.stubEnv('GROQ_API_KEY', 'gsk_secret_value')
    const text = await (await fetch(`${base}/api/health`)).text()
    expect(JSON.parse(text).mode).toBe('live')
    expect(text).not.toContain('gsk_secret_value')
  })

  it('analyses a sample in demo mode', async () => {
    const response = await post(JSON.stringify({ message: SAMPLES[0]!.message }))
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ demo: true, risk_score: 92, risk_level: 'high' })
  })

  it.each([
    ['a short message', JSON.stringify({ message: 'hi' }), 400],
    ['broken JSON', '{oops', 400],
    ['an empty body', '', 400],
    ['a huge body', JSON.stringify({ message: 'a'.repeat(40_000) }), 413],
  ])('rejects %s with a friendly error', async (_name, body, status) => {
    const response = await post(body)
    expect(response.status).toBe(status)
    const json = (await response.json()) as ErrorResponse
    expect(json.error.code).toBe('invalid_input')
    expect(json.error.message).toMatch(/\w+/)
  })

  it('limits each client to 20 checks a minute', async () => {
    const statuses: number[] = []
    for (let i = 0; i < 21; i++) statuses.push((await post(JSON.stringify({ message: SAMPLES[0]!.message }))).status)
    expect(statuses.slice(0, 20).every((status) => status === 200)).toBe(true)
    expect(statuses[20]).toBe(429)
  })

  it('answers unknown API routes with JSON', async () => {
    const response = await fetch(`${base}/api/nope`)
    expect(response.status).toBe(404)
    expect(((await response.json()) as ErrorResponse).error.code).toBe('not_found')
  })
})
