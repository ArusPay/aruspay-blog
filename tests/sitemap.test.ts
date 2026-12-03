import { describe, it, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readPostDates, sitemapSerializer, type PostDate } from '../src/lib/sitemap';

const posts: PostDate[] = [
  { slug: 'old', lang: 'en', updated: '2026-11-01', tags: ['fpx'] },
  { slug: 'old', lang: 'ms', updated: '2026-11-02', tags: ['fpx'] },
  { slug: 'new', lang: 'en', updated: '2026-11-30', tags: ['news'] },
  { slug: 'new', lang: 'ms', updated: '2026-11-30', tags: ['news'] },
];
const serialize = sitemapSerializer(posts);
const S = 'https://aruspay.com.my/blog';

describe('sitemapSerializer', () => {
  it('gives an article its own updated date and the en/ms/x-default links', () => {
    expect(serialize({ url: `${S}/ms/old/` })).toEqual({
      url: `${S}/ms/old/`,
      lastmod: '2026-11-02',
      links: [
        { url: `${S}/en/old/`, lang: 'en' },
        { url: `${S}/ms/old/`, lang: 'ms' },
        { url: `${S}/en/old/`, lang: 'x-default' },
      ],
    });
  });
  it('dates a tag page by its newest post in that language', () => {
    const item = serialize({ url: `${S}/en/tags/fpx/` });
    expect(item.lastmod).toBe('2026-11-01');
    expect(item.links?.map((l) => l.lang)).toEqual(['en', 'ms', 'x-default']);
    expect(item.links?.[2].url).toBe(`${S}/en/tags/fpx/`);
  });
  it('dates list pages and /blog/ by the newest post', () => {
    expect(serialize({ url: `${S}/en/` }).lastmod).toBe('2026-11-30');
    const root = serialize({ url: `${S}/` });
    expect(root.lastmod).toBe('2026-11-30');
    expect(root.links?.find((l) => l.lang === 'x-default')?.url).toBe(`${S}/`);
  });
  it('leaves URLs outside the blog untouched', () => {
    expect(serialize({ url: 'https://aruspay.com.my/other/' })).toEqual({ url: 'https://aruspay.com.my/other/' });
  });
});

describe('readPostDates', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sitemap-'));
  const write = (slug: string, lang: string, fm: string) => {
    mkdirSync(join(dir, slug), { recursive: true });
    writeFileSync(join(dir, slug, `${lang}.md`), `---\n${fm}\n---\n\nBody\n`);
  };
  write('live', 'en', 'date: 2026-11-17\nupdated: 2026-11-20\ntags: ["fpx", "education"]\ndraft: false');
  write('wip', 'en', 'updated: "2026-12-01"\ntags: ["news"]\ndraft: true');

  it('reads updated and tags, and drops drafts only in production', () => {
    expect(readPostDates(dir, 'production')).toEqual([{ slug: 'live', lang: 'en', updated: '2026-11-20', tags: ['fpx', 'education'] }]);
    expect(readPostDates(dir, 'staging').map((p) => `${p.slug}:${p.updated}`).sort()).toEqual(['live:2026-11-20', 'wip:2026-12-01']);
  });
  it('fails loudly on frontmatter it cannot read', () => {
    const bad = mkdtempSync(join(tmpdir(), 'sitemap-bad-'));
    mkdirSync(join(bad, 'x'));
    writeFileSync(join(bad, 'x', 'en.md'), '---\nupdated: 2026-11-20\ntags:\n  - fpx\n---\n');
    expect(() => readPostDates(bad, 'production')).toThrow(/inline list/);
  });
});
