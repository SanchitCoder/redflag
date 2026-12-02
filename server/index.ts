// Node entry point for `npm run dev` and `npm start` (Vercel uses api/index.ts).
import 'dotenv/config'
import { existsSync } from 'node:fs'
import path from 'node:path'
import express from 'express'
import { createApp } from './app.js'
import { getConfig } from './config.js'

const app = createApp()

// In production, serve the built frontend from the same server.
const dist = path.resolve(process.cwd(), 'dist')
if (existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist))
  app.get('/{*path}', (_req, res) => {
    res.sendFile(path.join(dist, 'index.html'))
  })
}

const port = Number(process.env.PORT) || 3001
app.listen(port, (error) => {
  if (error) {
    console.error(`[redflag] could not listen on port ${port}: ${error.message}`)
    process.exit(1)
  }
  const { apiKey, model } = getConfig()
  console.log(`[redflag] http://localhost:${port} (${apiKey ? `live, ${model}` : 'demo mode'})`)
})
