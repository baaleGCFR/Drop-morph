import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `--mode preview` builds a single-page bundle with hash routing so it can be
// hosted anywhere (no server rewrites needed) for quick previews.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'preview' ? './' : '/',
  define: {
    __HASH_ROUTER__: JSON.stringify(mode === 'preview')
  },
  optimizeDeps: {
    exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util']
  },
  build: {
    outDir: mode === 'preview' ? 'dist-preview' : 'dist',
    target: 'es2020',
    chunkSizeWarningLimit: 1500
  },
  worker: { format: 'es' }
}));
