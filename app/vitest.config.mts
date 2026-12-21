import { defineConfig } from 'vitest/config'

// Separate from electron.vite.config.ts: tests run in plain Node, not inside Electron.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts']
  }
})
