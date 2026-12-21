import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import express from 'express';
import {defineConfig} from 'vite';

const runtimes={
 '/judge/python':path.resolve(__dirname,'node_modules/pyodide'),
 '/judge/java':path.resolve(__dirname,'node_modules/@live-codes/java-wasm/dist'),
};
export default defineConfig(() => {
  return {
    plugins: [
      react(),
      {
        name:'local-judge-runtimes',
        configureServer(server) {
          for(const [route,dir] of Object.entries(runtimes))server.middlewares.use(route,express.static(dir));
        },
        writeBundle(options) {
          for(const [route,dir] of Object.entries(runtimes))fs.cpSync(dir,path.join(options.dir??'dist',route),{recursive:true});
          for (const file of ['LICENSE','THIRD-PARTY-NOTICES.md']) fs.copyFileSync(path.join(runtimes['/judge/java'],'..',file),path.join(options.dir??'dist','judge/java',file));
        },
      },
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@shell': path.resolve(__dirname, 'src/shell'),
        '@design-system': path.resolve(__dirname, 'src/components/ui'),
        '@hoc': path.resolve(__dirname, 'src/components/hoc'),
        '@core': path.resolve(__dirname, 'src/core'),
        '@mfe': path.resolve(__dirname, 'src/features'),
        '@shared': path.resolve(__dirname, 'src/shared'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
      ],
    },
    build: {
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
                return 'vendor-react';
              }
              if (id.includes('lucide-react')) return 'vendor-icons';
              if (id.includes('zustand')) return 'vendor-state';
              if (id.includes('@dnd-kit')) return 'vendor-dnd';
              if (id.includes('@xyflow')) return 'vendor-flow';
              if (id.includes('/motion') || id.includes('framer-motion')) return 'vendor-motion';
              if (id.includes('@supabase')) return 'vendor-auth';
            }
            if (id.includes('src/data/canonicalDataRegistry')) return 'data-registry';
            if (id.includes('src/data/dsaCompleteLessons') || id.includes('src/data/dsaLineByLinePatterns')) {
              return 'data-dsa-lessons';
            }
            if (
              id.includes('src/data/algorithmsCatalog') ||
              id.includes('src/data/algorithmsMaster') ||
              id.includes('src/data/algorithmMasterMetadata') ||
              id.includes('src/data/algorithmsSpecialistPack') ||
              id.includes('src/data/algorithmsPracticeExtras')
            ) {
              return 'data-algorithms';
            }
            if (
              id.includes('src/data/caseStudies30MasterbookData') ||
              id.includes('src/data/realWorldSystemBlueprintsData') ||
              id.includes('src/data/realWorldPlaygroundBlueprints') ||
              id.includes('src/data/systemDesignMockInterviewData') ||
              id.includes('src/data/systemDesignHandbookData')
            ) {
              return 'data-system-design';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
