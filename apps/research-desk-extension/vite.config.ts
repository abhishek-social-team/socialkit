import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// `npm run build` writes the loadable extension to the dist/ folder.
// Files in public/ (including manifest.json) are copied into dist/ as-is.
export default defineConfig({
  plugins: [react()],
  server: {
    // Preview the popup in a normal tab at http://localhost:5174
    // (Chrome extension APIs are not available there).
    port: 5174,
    strictPort: true,
  },
})
