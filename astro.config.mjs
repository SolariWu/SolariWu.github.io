import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  site: 'https://solariwu.github.io',
  trailingSlash: 'always',
  // Keeps the space when a line breaks before a link or a bold word.
  compressHTML: true,
  // Makes smaller copies of the pictures in posts, so that phones do not load big files.
  image: { layout: 'constrained' },
  markdown: {
    shikiConfig: { theme: 'github-light-high-contrast' },
  },
  vite: {
    build: {
      // The oldest browsers that the design must work in. iOS 15 is the last one for many older iPhones.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari15', 'ios15'],
    },
  },
  // The font files come from npm packages and are served with the site.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Aileron',
      cssVariable: '--font-aileron',
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          { weight: 400, style: 'normal', src: ['@fontsource/aileron/files/aileron-latin-400-normal.woff2'] },
          { weight: 600, style: 'normal', src: ['@fontsource/aileron/files/aileron-latin-600-normal.woff2'] },
          { weight: 400, style: 'italic', src: ['@fontsource/aileron/files/aileron-latin-400-italic.woff2'] },
          { weight: 600, style: 'italic', src: ['@fontsource/aileron/files/aileron-latin-600-italic.woff2'] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          { weight: '100 900', style: 'normal', src: ['@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2'] },
        ],
      },
    },
  ],
});
