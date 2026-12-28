import { readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import { parse } from 'ultrahtml';
import { querySelector } from 'ultrahtml/selector';

export function indexableSitemap() {
  let outputDir: URL;
  const integration = sitemap({
    filter(page) {
      const { pathname } = new URL(page);
      const file = new URL(`.${pathname}index.html`, outputDir);
      const [head] = readFileSync(file, 'utf8').split('</head>', 1);
      return !querySelector(parse(head), 'meta[name="robots"][content="noindex"]');
    },
  });

  integration.hooks['astro:build:generated'] = ({ dir }) => {
    outputDir = dir;
  };
  return integration;
}
