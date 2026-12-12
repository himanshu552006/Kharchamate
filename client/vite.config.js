import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Proxying keeps the browser on one origin, so the auth cookie just works.
  server: { port: 5173, proxy: { '/api': 'http://localhost:5000' } },
});
