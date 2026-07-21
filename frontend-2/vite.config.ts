import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          // ponytail: @xyflow/react is ~400kb and only the Canvas route needs it;
          // splitting it out keeps the Home page load light and silences the bundle warning.
          flow: ['@xyflow/react'],
          icons: ['lucide-react'],
        },
      },
    },
  },
})
