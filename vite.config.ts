/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  // Only PORT is read here, to point the dev proxy at the API server.
  // Vite exposes nothing to the browser unless it is prefixed VITE_.
  const env = loadEnv(mode, process.cwd(), 'PORT')
  const apiPort = env.PORT || '3001'

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        '/api': `http://localhost:${apiPort}`,
      },
    },
    test: {
      environment: 'node',
      include: ['server/**/*.test.ts', 'src/**/*.test.ts'],
    },
  }
})
