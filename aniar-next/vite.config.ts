import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Use the repository path on GitHub Pages and root path for local development.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS === 'true' ? '/aniar-pro/' : '/',
  plugins: [react()],
})
