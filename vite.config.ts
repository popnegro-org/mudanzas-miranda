import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { destinations } from './src/data/destinations.ts';
import { servicePages } from './src/data/seoPages.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const seoEntryPointPaths = [
  'index.html',
  'nosotros.html',
  'destinos.html',
  'servicios.html',
  ...servicePages.map((service) => `servicios/${service.slug}.html`),
  ...destinations.map((destination) => `mudanzas-mendoza/${destination.slug}.html`),
];

const seoEntryPoints = seoEntryPointPaths.reduce<Record<string, string>>((entries, entry) => {
  entries[entry] = path.resolve(__dirname, entry);
  return entries;
}, {});

function googleSearchConsolePlugin(verificationToken: string): Plugin {
  return {
    name: 'mudanzas-miranda-gsc-verification',
    transformIndexHtml(html) {
      if (!verificationToken || html.includes('name="google-site-verification"')) return html;
      const escapedToken = verificationToken.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      return html.replace(
        '</head>',
        `    <meta name="google-site-verification" content="${escapedToken}" />\n  </head>`,
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, 'VITE_');

  return {
    plugins: [
      react(),
      tailwindcss(),
      googleSearchConsolePlugin(env.VITE_GSC_VERIFICATION?.trim() ?? ''),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      // Vite 8: prefer rolldownOptions (rollupOptions remains an alias).
      rolldownOptions: {
        input: seoEntryPoints,
        output: {
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return;
            if (id.includes('motion')) return 'motion';
            if (id.includes('lucide-react')) return 'lucide';
            if (id.includes('react-dom') || id.includes('/react/') || id.includes('\\react\\')) return 'react-vendor';
          },
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
