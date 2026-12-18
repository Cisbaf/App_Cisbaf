import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    // O navegador fala só com o painel, que repassa para a API. Assim a API não precisa liberar outro endereço (CORS).
    proxy: { '/api': process.env.API_URL ?? 'http://localhost:8090' },
  },
});
