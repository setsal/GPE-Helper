import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Remove Netlify-specific _redirects copied from ../frontend/public so Cloudflare
 * Workers Static Assets (which uses wrangler.jsonc not_found_handling) won't fail.
 */
function excludeNetlifyRedirects(): Plugin {
  return {
    name: 'exclude-netlify-redirects',
    closeBundle() {
      const redirectsPath = path.resolve(__dirname, 'dist/_redirects');
      if (fs.existsSync(redirectsPath)) {
        fs.unlinkSync(redirectsPath);
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), excludeNetlifyRedirects()],
  // Reuse static JSON datasets and problem snapshots from the legacy frontend/public
  publicDir: path.resolve(__dirname, '../frontend/public'),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
