import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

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
    react(),],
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
