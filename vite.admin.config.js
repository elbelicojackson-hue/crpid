import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: 'src',
  build: {
    outDir: '../dist-admin',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        'admin-dashboard': resolve(__dirname, 'src/pages/admin-dashboard/index.html'),
      },
    },
  },
  server: {
    port: 3001,
    open: '/pages/admin-dashboard/index.html',
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@components': resolve(__dirname, 'src/components'),
      '@lib': resolve(__dirname, 'src/lib'),
      '@styles': resolve(__dirname, 'src/styles'),
      '@locales': resolve(__dirname, 'src/locales'),
    },
  },
});
