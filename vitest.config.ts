import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/functions/**', 'src/services/**', 'src/atoms/**'],
      exclude: ['src/**/*.d.ts', 'src/__tests__/**'],
      thresholds: {
        // 90% coverage for business logic
        'src/functions/**': {
          statements: 90,
          branches: 90,
          functions: 90,
          lines: 90,
        },
        'src/services/**': {
          statements: 90,
          branches: 90,
          functions: 90,
          lines: 90,
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
