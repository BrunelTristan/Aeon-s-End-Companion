import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { catalogByLanguage } from './scripts/catalogByLanguage.ts';

const srcDir = (name: string): string => fileURLToPath(new URL(`./src/${name}`, import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    catalogByLanguage(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png'],
      // The 512 px icons (~300 KB each) are only read when installing the app: keep them out of the offline cache.
      includeManifestIcons: false,
      manifest: {
        name: "Aeon's End Companion",
        short_name: 'AE Companion',
        description: "Companion app for the Aeon's End board game: set up your games.",
        lang: 'en',
        // No start_url nor scope: the plugin sets them to Vite's base, a subfolder on GitHub Pages.
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#020617',
        theme_color: '#020617',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2,json}'],
        globIgnores: ['**/pwa-512x512.png', '**/maskable-icon-512x512.png'],
        navigateFallbackDenylist: [/^\/healthz$/],
      },
    }),
  ],
  resolve: {
    alias: {
      '@domain': srcDir('domain'),
      '@application': srcDir('application'),
      '@infrastructure': srcDir('infrastructure'),
      '@presentation': srcDir('presentation'),
      '@composition': srcDir('composition'),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
    // Vitest empties CSS files by default; useWideScreen.test.ts reads this one.
    css: { include: [/styles\/index\.css/] },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/vite-env.d.ts'],
    },
  },
});
