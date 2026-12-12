import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { serviceWorkerPrecache } from './vite/service-worker-precache.ts'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), serviceWorkerPrecache()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
