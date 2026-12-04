import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
  },
  // sockjs-client (used for the chat WebSocket fallback transport) references the
  // Node.js `global` object, which Vite doesn't polyfill for the browser by default.
  define: {
    global: 'globalThis',
  },
})
