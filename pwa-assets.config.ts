import { defineConfig, type Preset } from '@vite-pwa/assets-generator/config';

// The master icon (assets/app-icon.png) is full-bleed with the portal inside Android's maskable
// safe zone, so no variant needs extra padding or a background colour.
const preset: Preset = {
  transparent: { sizes: [64, 192, 512], favicons: [[48, 'favicon.ico']], padding: 0 },
  maskable: { sizes: [512], padding: 0 },
  apple: { sizes: [180], padding: 0 },
  // The default 256-colour palette leaves blotches in the dark gradient; keep full colour.
  png: { compressionLevel: 9, palette: false },
};

// Run `npm run build-app-icon` to rebuild the master icon and every file generated from it,
// then commit assets/app-icon.png and the PNG/ICO files in public/.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset,
  images: ['assets/app-icon.png'],
});
