import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev server on 5173 (the backend CORS_ORIGIN default is http://localhost:5173).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
});
