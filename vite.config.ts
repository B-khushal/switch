import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import crypto from 'crypto';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const rawAdminPassword = env.VITE_ADMIN_PASSWORD || 'password123';
  const adminPasswordHash = crypto
    .createHash('sha256')
    .update(`switchit_adm_v1:${rawAdminPassword}`)
    .digest('hex');
  const hasGoogleClientSecret = Boolean(env.VITE_GOOGLE_CLIENT_SECRET);

  return {
    plugins: [react(), tailwindcss()],
    define: {
      __ADMIN_PASSWORD_HASH__: JSON.stringify(adminPasswordHash),
      __HAS_GOOGLE_CLIENT_SECRET__: JSON.stringify(hasGoogleClientSecret),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react-dom') || id.includes('/react/') || id.includes('\\react\\')) {
                return 'react-vendor';
              }
              if (id.includes('motion') || id.includes('framer-motion')) {
                return 'motion-vendor';
              }
              if (id.includes('gsap')) {
                return 'gsap-vendor';
              }
              if (id.includes('lucide-react')) {
                return 'icons-vendor';
              }
              if (id.includes('lenis')) {
                return 'lenis-vendor';
              }
            }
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
