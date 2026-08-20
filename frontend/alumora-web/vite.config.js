import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// All API calls go to /api/* and are proxied to the Alumora API Gateway (port 8080).
// Real-time chat connects directly to the chat-service WebSocket (port 8085) in src/ws.js.
export default defineConfig({
  plugins: [react()],
  // FIX: 'global is not defined' error — sockjs-client ke liye
  define: {
    global: 'globalThis',
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
