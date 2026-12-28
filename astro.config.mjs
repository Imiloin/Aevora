import { defineConfig } from 'astro/config';

import astroExpressiveCode from 'astro-expressive-code';
import { satteri } from '@astrojs/markdown-satteri';
import satteriCallouts from 'satteri-callouts';
import { satteriEmoji } from 'satteri-emoji';

import viteConfig from './vite.config.js';

import { bareTextDirectives } from '@plugins/bare-text-directives';
import { citations } from '@plugins/citations';
import { indexableSitemap } from '@plugins/indexable-sitemap';
import { mathjax } from '@plugins/mathjax';

// https://astro.build/config
export default defineConfig({
  site: 'https://imiloin.netlify.app/',
  trailingSlash: 'always',
  integrations: [astroExpressiveCode(), indexableSitemap()],
  markdown: {
    processor: satteri({
      features: { math: true, directive: true },
      mdastPlugins: [
        bareTextDirectives,
        citations,
        mathjax,
        satteriEmoji({ shortcodes: ['github'] }),
      ],
      hastPlugins: [satteriCallouts({ theme: 'github' })],
    }),
  },
  vite: viteConfig,
});
