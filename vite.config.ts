import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * The theme/elementor stylesheets are bundled by Vite (imported with `?url`)
 * and injected at runtime by the React app, so during HTML parse the browser
 * cannot see them and downloads them late. This plugin adds a `preload` hint
 * for each emitted theme stylesheet into the built index.html so they start
 * downloading in parallel with the JS bundle. It is a hint only - the runtime
 * still injects the real <link rel="stylesheet"> in the exact cascade position.
 */
function preloadBundledThemeCss(): Plugin {
  const THEME_ASSET =
    /(?:^|\/)(elementor-all|elementor-max|elementor-below-max|elementor-small|block-library\.min)-[A-Za-z0-9_-]+\.css$/;

  return {
    name: 'provara-preload-bundled-theme-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const hrefs = Object.keys(bundle).filter((fileName) => THEME_ASSET.test(fileName));
      if (hrefs.length === 0) return;

      const html = bundle['index.html'];
      if (!html || html.type !== 'asset') return;

      const tags = hrefs
        .map((href) => `    <link rel="preload" as="style" href="/${href}" />`)
        .join('\n');

      html.source = String(html.source).replace('</head>', `${tags}\n  </head>`);
    },
  };
}

export default defineConfig({
  plugins: [react(), preloadBundledThemeCss()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
  server: {
    port: 3000,
    host: true,
  },
});
