import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-expect-error plain JavaScript, shared with the build
import { devData } from './scripts/seo/devData.mjs';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), devData()],
  // Vite only exposes VITE_* variables to the app by default
  envPrefix: ['VITE_', 'BACKEND_URL'],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
