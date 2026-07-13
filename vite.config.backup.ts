import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    // Stamped at build time so the running app can prove which build is
    // actually live (see src/main.tsx + the Owner Dashboard footer). This
    // directly addresses "I deployed but it still shows the old version" —
    // now you can check the visible build stamp against your latest commit
    // instead of guessing.
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0'),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    react(),
    VitePWA({
      // Manual registration (see src/main.tsx) so the app can show an
      // explicit "New version available" prompt and force-activate it,
      // instead of silently relying on the browser's own update timing —
      // this is what actually fixes "npm run build / redeploy still shows
      // the old version" for PWA-installed users.
      registerType: 'prompt',
      injectRegister: false,
      manifest: false,
      includeAssets: ['favicon.svg', 'offline.html', 'icons/*.png'],
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        // Take control of open tabs immediately once a new SW activates,
        // instead of waiting for every tab to be closed first.
        clientsClaim: true,
        skipWaiting: false, // controlled explicitly by the user accepting the update prompt in main.tsx
        runtimeCaching: [
          {
            // Never cache the AI proxy — answers must always be fresh
            // and we never want to serve a stale AI response offline.
            urlPattern: /^\/api\//,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'ain1-images',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          // Note: JS/CSS are intentionally NOT given a runtime-caching rule
          // here. Vite already fingerprints every build's JS/CSS filenames
          // with a content hash, so Workbox's precache (from globPatterns
          // above) already serves each build's assets correctly-versioned
          // with no risk of staleness — an additional StaleWhileRevalidate
          // rule on top of that only added a chance of serving a
          // once-cached response before revalidating, which is what was
          // producing the "shows the old version after I deploy" reports.
        ],
      },
      devOptions: {
        // Service workers are disabled in dev by default to avoid stale
        // cache confusion during `npm run dev`. Enabled automatically in
        // production builds.
        enabled: false,
      },
    }),
  ],
  build: {
    // Improves cacheability and initial load: vendor deps are split into
    // their own chunk so app code changes don't invalidate the (larger,
    // rarely-changing) React/lucide-react bundle.
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          icons: ['lucide-react'],
        },
      },
    },
    // Keep an eye on bundle size as features are added.
    chunkSizeWarningLimit: 600,
  },
})
