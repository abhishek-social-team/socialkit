import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Supabase settings come from the .env file in the main socialkit folder.
  envDir: '../..',
  // The Supabase library makes the app ~520 kB (150 kB compressed); that is fine.
  build: { chunkSizeWarningLimit: 800 },
  server: {
    // Fixed port so the dashboard is always at http://localhost:5173
    port: 5173,
    strictPort: true,
  },
})
