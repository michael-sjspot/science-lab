import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.split('\\').join('/')
          if (normalized.includes('/src/data/')) return 'data'
          if (!normalized.includes('node_modules')) return undefined
          if (
            normalized.includes('react-router') ||
            normalized.includes('/react/') ||
            normalized.includes('/react-dom/') ||
            normalized.includes('scheduler')
          ) {
            return 'react-vendor'
          }
          return 'vendor'
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
