import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: 'src',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        homepage: resolve(__dirname, 'src/pages/homepage/index.html'),
        'api-docs': resolve(__dirname, 'src/pages/api-docs/index.html'),
        'secure-auth': resolve(__dirname, 'src/pages/secure-auth/index.html'),
        'user-console': resolve(__dirname, 'src/pages/user-console/index.html'),
        'admin-dashboard': resolve(__dirname, 'src/pages/admin-dashboard/index.html'),
      },
    },
  },
  server: {
    port: 3000,
    open: '/pages/homepage/index.html',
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
