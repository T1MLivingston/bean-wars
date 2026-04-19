import { defineConfig } from 'vite';

export default defineConfig({
  base: '/bean-wars/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
  },
  server: {
    port: 3000,
    open: true
  }
});
