import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// On GitHub Pages the app is served from /<repo-name>/.
// Set VITE_BASE in CI (the workflow does this automatically).
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
})
