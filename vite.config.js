import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Set VITE_BASE_PATH to the repository path when deploying to GitHub Pages.
// For example: VITE_BASE_PATH=/your-repository-name/
const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      // Generate the worker after Vite finishes writing the files to dist.
      integration: { closeBundleOrder: 'post' },
      includeAssets: ['daymark-background.svg', 'favicon.svg', 'pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'Daymark Personal Productivity Dashboard',
        short_name: 'Daymark',
        description: 'Plan your day, build habits, and make steady progress on personal goals.',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#F2E7D5',
        theme_color: '#5B8C76',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,webmanifest}'],
      },
    }),
  ],
});
