import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/login': 'http://localhost:5000',
      '/register': 'http://localhost:5000'
    }
  }
});
