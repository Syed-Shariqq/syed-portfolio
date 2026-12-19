import process from 'node:process';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { skills } from './src/data/portfolio.js';

const KNOWS_ABOUT = Object.values(skills).flat();
const DEFAULT_SITE_URL = 'https://syed-portfolio.vercel.app';

function injectJsonLdSkills() {
  return {
    name: 'inject-json-ld-skills',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace('"__KNOWS_ABOUT__"', JSON.stringify(KNOWS_ABOUT));
      },
    },
  };
}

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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const rawSiteUrl = env.VITE_SITE_URL || process.env.VITE_SITE_URL || DEFAULT_SITE_URL;
  process.env.VITE_SITE_URL = rawSiteUrl.replace(/\/+$/, '');

  return {
    plugins: [injectJsonLdSkills(), react(), tailwindcss(), preloadAboveFoldFonts()],
  };
});
