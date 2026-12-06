import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/imdb-api': {
        target: 'https://v3.sg.media-imdb.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/imdb-api/, ''),
      },
    },
  },
});
