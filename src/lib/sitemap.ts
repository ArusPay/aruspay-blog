// Sitemap <lastmod> and hreflang links. The links mirror the <link rel="alternate"> tags that
// BaseLayout writes (alternates/tagAlternates), so the sitemap and the pages never disagree.
// Runs from astro.config.mjs, before content collections exist, so it reads frontmatter itself.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SITE, BASE, alternates, tagAlternates } from './seo';
import { LANGS, type Lang } from './posts';

export type PostDate = { slug: string; lang: Lang; updated: string; tags: string[] };
type SitemapItem = { url: string; lastmod?: string; links?: { url: string; lang: string }[] };

function field(frontmatter: string, name: string, file: string): string {
  const m = new RegExp(`^${name}:[ \\t]*(.*)$`, 'm').exec(frontmatter);
  if (!m) throw new Error(`${file}: frontmatter has no "${name}" (needed for the sitemap)`);
  return m[1].trim();
}

/** One entry per built post page. Drafts are left out in production, where they are not built. */
export function readPostDates(dir: string, env: 'staging' | 'production'): PostDate[] {
  const out: PostDate[] = [];
  for (const slug of readdirSync(dir)) {
    for (const lang of LANGS) {
      const file = join(dir, slug, `${lang}.md`);
      if (!existsSync(file)) continue;
      const frontmatter = /^---\n([\s\S]*?)\n---/.exec(readFileSync(file, 'utf8'))?.[1] ?? '';
      if (env === 'production' && /^draft:[ \t]*true\b/m.test(frontmatter)) continue;
      const updated = /^["']?(\d{4}-\d{2}-\d{2})["']?$/.exec(field(frontmatter, 'updated', file))?.[1];
      if (!updated) throw new Error(`${file}: "updated" must be a YYYY-MM-DD date`);
      const tagsRaw = field(frontmatter, 'tags', file);
      let tags: unknown;
      try { tags = JSON.parse(tagsRaw); } catch { tags = null; }
      if (!Array.isArray(tags) || !tags.every((t) => typeof t === 'string')) {
        throw new Error(`${file}: "tags" must be an inline list like ["a", "b"] (got ${tagsRaw})`);
      }
      out.push({ slug, lang, updated, tags });
    }
  }
  return out;
}

const latest = (dates: string[]) => (dates.length ? [...dates].sort().at(-1) : undefined);
const asLinks = (alts: { hreflang: string; href: string }[]) => alts.map((a) => ({ url: a.href, lang: a.hreflang }));

const PAGE_RE = new RegExp(`^${SITE}${BASE}/(?:(en|ms)/(?:tags/([^/]+)/|([^/]+)/)?)?$`);

/** `serialize` hook for @astrojs/sitemap: adds lastmod and en/ms/x-default links to blog URLs. */
export function sitemapSerializer(posts: PostDate[]) {
  return (item: SitemapItem): SitemapItem => {
    const m = PAGE_RE.exec(item.url);
    if (!m) return item;
    const [, lang, tag, slug] = m as unknown as [string, Lang | undefined, string | undefined, string | undefined];
    if (!lang) {
      // /blog/ lists posts in both languages' indexes: newest post overall.
      return { ...item, lastmod: latest(posts.map((p) => p.updated)), links: asLinks(alternates(null)) };
    }
    const inLang = posts.filter((p) => p.lang === lang);
    if (tag) {
      return { ...item, lastmod: latest(inLang.filter((p) => p.tags.includes(tag)).map((p) => p.updated)), links: asLinks(tagAlternates(tag)) };
    }
    if (slug) {
      return { ...item, lastmod: inLang.find((p) => p.slug === slug)?.updated, links: asLinks(alternates(slug)) };
    }
    return { ...item, lastmod: latest(inLang.map((p) => p.updated)), links: asLinks(alternates(null)) };
  };
}
