// Vercel entry point. vercel.json rewrites every /api/* request to this one
// serverless function, which runs the same Express app as local development.
import { createApp } from '../server/app.js'

export default createApp()
