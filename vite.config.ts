import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Vite only exposes VITE_* variables to the app by default
  envPrefix: ['VITE_', 'BACKEND_URL'],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
