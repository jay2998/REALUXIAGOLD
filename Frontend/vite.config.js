import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5002',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // Group core framework libraries together to avoid circular dependencies
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/scheduler/') ||
              id.includes('node_modules/react-router/') ||
              id.includes('node_modules/@remix-run/')
            ) {
              return 'vendor-core';
            }
            if (id.includes('framer-motion') || id.includes('motion')) {
              return 'vendor-motion';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-ui';
            }
            // Group functional utilities (Data fetching, Forms, Validation, Sockets)
            if (
              id.includes('@tanstack') ||
              id.includes('react-hook-form') ||
              id.includes('zod') ||
              id.includes('socket.io')
            ) {
              return 'vendor-utils';
            }
            return 'vendor';
          }
        },
      },
    },
  },
})
