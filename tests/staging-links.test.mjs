import { describe, it, expect } from 'vitest';
import { markdownToHtml } from 'satteri';
import { stagingLinks } from '../src/lib/remark-staging-links.mjs';

const run = (md) => markdownToHtml(md, { mdastPlugins: [stagingLinks] }).html;

describe('stagingLinks plugin', () => {
  it('points production links at staging', () => {
    const html = run('[a](https://aruspay.com.my/) [b](https://aruspay.com.my/blog/) [c](https://www.aruspay.com.my/#x)\n\n[d][r]\n\n[r]: https://aruspay.com.my/?q=1');
    expect(html).toContain('href="https://staging.aruspay.com.my/"');
    expect(html).toContain('href="https://staging.aruspay.com.my/blog/"');
    expect(html).toContain('href="https://staging.aruspay.com.my/#x"');
    expect(html).toContain('href="https://staging.aruspay.com.my/?q=1"');
    expect(html).not.toMatch(/href="https:\/\/(www\.)?aruspay\.com\.my/);
  });
  it('leaves other sites and look-alike domains alone', () => {
    const html = run('[a](https://paynet.my/) [b](https://aruspay.com.my.evil.com/) [c](/blog/en/)');
    expect(html).toContain('href="https://paynet.my/"');
    expect(html).toContain('href="https://aruspay.com.my.evil.com/"');
    expect(html).toContain('href="/blog/en/"');
  });
});
