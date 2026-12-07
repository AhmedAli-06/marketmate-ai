import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Libraries that only ever import React are safe to pull into their own chunk:
// nothing in the React vendor group imports them back, so there is no
// evaluation-order cycle (a manual chunk that imports another manual chunk can be
// evaluated in the wrong order at runtime, which once broke this build).
const CHART_LIBS =
  /[\\/]node_modules[\\/](recharts|recharts-scale|react-smooth|victory-vendor|d3-[a-z-]+|internmap|delaunator|robust-predicates|decimal\.js-light|fast-equals)[\\/]/;

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'motion';
          if (id.includes('lucide-react')) return 'icons';
          if (CHART_LIBS.test(id)) return 'charts';
          return 'vendor';
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
  preview: {
    port: 4173,
  },
});
