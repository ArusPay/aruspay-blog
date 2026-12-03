// Sätteri mdast plugin, registered only for staging builds (astro.config.mjs): points
// links in post markdown at the staging site, so staging readers stay on staging.
// The markdown itself keeps production URLs; production builds leave them untouched.
const PROD = /^https:\/\/(www\.)?aruspay\.com\.my(?=\/|$|[?#])/;
export const STAGING_ORIGIN = 'https://staging.aruspay.com.my';

// Sätteri nodes are read-only views; changes go through ctx.setField.
const rewrite = (node, ctx) => {
  if (typeof node.url === 'string' && PROD.test(node.url)) ctx.setField(node, 'url', node.url.replace(PROD, STAGING_ORIGIN));
};

export const stagingLinks = { name: 'aruspay-staging-links', link: rewrite, definition: rewrite };
