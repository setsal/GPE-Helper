import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Reuse static JSON datasets and problem snapshots from the legacy frontend/public
  // so we don't duplicate ratusan snapshot files while migrating.
  publicDir: path.resolve(__dirname, '../frontend/public'),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
