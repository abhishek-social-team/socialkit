import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// `npm run build` writes the loadable extension to the dist/ folder.
// Files in public/ (including manifest.json) are copied into dist/ as-is.
export default defineConfig({
  plugins: [react()],
  // Supabase settings come from the .env file in the main socialkit folder.
  envDir: '../..',
  build: {
    rolldownOptions: {
      input: {
        popup: 'index.html',
        // The background service worker must keep a fixed name (manifest.json points to it).
        background: 'src/background.ts',
      },
      output: {
        entryFileNames: (chunk) => (chunk.name === 'background' ? 'background.js' : 'assets/[name]-[hash].js'),
      },
    },
  },
  server: {
    // Preview the popup in a normal tab at http://localhost:5174
    // (Chrome extension APIs are not available there).
    port: 5174,
    strictPort: true,
  },
})
