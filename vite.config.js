import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function preloadAboveFoldFonts() {
  const targets = [
    /bricolage-grotesque-latin-wght-normal-.*\.woff2$/,
    /geist-latin-wght-normal-.*\.woff2$/,
  ];

  return {
    name: 'preload-above-fold-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const tags = [];
        for (const fileName of Object.keys(ctx.bundle)) {
          if (targets.some((re) => re.test(fileName))) {
            tags.push({
              tag: 'link',
              attrs: {
                rel: 'preload',
                as: 'font',
                type: 'font/woff2',
                href: `/${fileName}`,
                crossorigin: '',
              },
              injectTo: 'head',
            });
          }
        }
        return { html, tags };
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadAboveFoldFonts()],
});
