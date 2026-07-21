import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// ponytail: single EC2/Beanstalk deploy — backend serves frontend/dist
// In dev, proxy /api to backend. In prod, relative paths work same-origin.
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {
            '/api': {
                target: 'http://localhost:3001',
                changeOrigin: true,
            },
        },
    },
    build: {
        outDir: 'dist',
        emptyOutDir: true,
    },
});
