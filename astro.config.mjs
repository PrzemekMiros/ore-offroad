import { defineConfig } from 'astro/config';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import robots from 'astro-robots-txt';
import sitemap from 'astro-sitemap';
import pagefind from 'astro-pagefind';
import addLinkTitles from './scripts/add-link-titles.mjs';
import articleLinks from './scripts/article-links.mjs';

const siteUrl = process.env.SITE_URL || 'https://offroadnews.pl';

// Unlisted articles remain accessible by URL but stay out of the sitemap.
const articlesDir = fileURLToPath(new URL('./src/content/artykuly/', import.meta.url));
const unlistedArticlePaths = readdirSync(articlesDir, { recursive: true })
  .filter((file) => file.endsWith('.md'))
  .filter((file) => {
    const source = readFileSync(path.join(articlesDir, file), 'utf8');
    const frontmatter = source.replace(/^\uFEFF+/, '').split(/^---\s*$/m)[1] ?? '';
    return /^unlisted:\s*true\s*$/m.test(frontmatter);
  })
  .map((file) => '/' + file.replaceAll('\\', '/').replace(/\.md$/, '') + '/');

export default defineConfig({
  site: siteUrl,
  markdown: {
    rehypePlugins: [[articleLinks, { siteUrl }]],
  },
  output: 'static',
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },
  integrations: [
    addLinkTitles(),
    react(),
    sitemap({
      filter: (page) => !unlistedArticlePaths.some((suffix) => new URL(page, siteUrl).pathname.endsWith(suffix)),
    }),
    robots({
      policy: [
        { userAgent: '*', allow: '/' }
      ],
      sitemap: `${siteUrl}/sitemap-index.xml`
    }),
    pagefind()
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
