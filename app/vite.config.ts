import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Required because the site is published at https://<owner>.github.io/Creche/
  base: '/Creche/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
