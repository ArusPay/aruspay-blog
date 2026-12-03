import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { safeContent } from './src/lib/remark-safe-content.mjs';
import { stagingLinks } from './src/lib/remark-staging-links.mjs';
import { readPostDates, sitemapSerializer } from './src/lib/sitemap.ts';

const staging = process.env.BLOG_ENV !== 'production'; // same rule as BLOG_ENV in src/lib/posts.ts

export default defineConfig({
  site: 'https://aruspay.com.my',
  base: '/blog',
  trailingSlash: 'always',
  // Files land in dist/blog/ so the assets-only Worker serves /blog/... as-is.
  outDir: './dist/blog',
  build: { format: 'directory' },
  // Astro 7's default markdown processor is Sätteri (remarkPlugins is ignored), so the guard is an mdast plugin.
  markdown: { processor: satteri({ mdastPlugins: staging ? [safeContent, stagingLinks] : [safeContent] }) },
  // lastmod from each post's `updated`, plus the same en/ms/x-default links the pages carry.
  integrations: [sitemap({ serialize: sitemapSerializer(readPostDates('./src/content/posts', staging ? 'staging' : 'production')) })],
  // Lightning CSS (Vite's default CSS minifier here) folds animation-timeline into the
  // animation shorthand (`animation: reveal linear both view()`). Chrome rejects a timeline
  // in the shorthand, drops the whole declaration, and every scroll-driven animation dies
  // in the built site while dev (unminified) looks fine. esbuild keeps the longhand.
  vite: { build: { cssMinify: 'esbuild' } },
});
