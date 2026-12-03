import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// base './' lets the same build work on Vercel and on a GitHub Pages sub-path
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900 },
})
