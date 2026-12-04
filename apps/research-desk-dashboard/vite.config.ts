import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Fixed port so the dashboard is always at http://localhost:5173
    port: 5173,
    strictPort: true,
  },
})
