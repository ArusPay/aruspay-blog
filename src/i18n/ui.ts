import type { Lang } from '../lib/posts';
export const ui: Record<Lang, Record<string, string>> = {
  en: {
    blogName: 'ArusPay Blog', latest: 'Latest articles', readMore: 'Read article',
    updated: 'Updated', sources: 'Sources', faq: 'Frequently asked questions',
    ctaTitle: 'Collect payments with ArusPay', ctaButton: 'Talk to our team', switchLang: 'Baca dalam Bahasa Melayu',
    tagged: 'Tagged', asOf: 'Data as of', backHome: 'Back to blog',
    heroLead: 'ArusPay', heroAccent: 'Blog', all: 'All', newPost: 'New post', categories: 'Categories',
    navAbout: 'About', navProduct: 'Product', navCompany: 'Company', navSecurity: 'Security', navPricing: 'Pricing', navBlog: 'Blog',
    footerSite: 'ArusPay', footerHome: 'Home',
    navPrimary: 'Primary navigation', menu: 'Menu', langSwitch: 'Language',
  },
  ms: {
    blogName: 'Blog ArusPay', latest: 'Artikel terkini', readMore: 'Baca artikel',
    updated: 'Dikemas kini', sources: 'Sumber', faq: 'Soalan lazim',
    ctaTitle: 'Terima bayaran dengan ArusPay', ctaButton: 'Hubungi pasukan kami', switchLang: 'Read in English',
    tagged: 'Tag', asOf: 'Data setakat', backHome: 'Kembali ke blog',
    heroLead: 'Blog', heroAccent: 'ArusPay', all: 'Semua', newPost: 'Artikel baharu', categories: 'Kategori',
    navAbout: 'Tentang', navProduct: 'Produk', navCompany: 'Syarikat', navSecurity: 'Keselamatan', navPricing: 'Harga', navBlog: 'Blog',
    footerSite: 'ArusPay', footerHome: 'Laman utama',
    navPrimary: 'Navigasi utama', menu: 'Menu', langSwitch: 'Bahasa',
  },
};
export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'ms' : 'en');
export const dateFmt = (lang: Lang, d: Date) =>
  d.toLocaleDateString(lang === 'en' ? 'en-MY' : 'ms-MY', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
export const shortDateFmt = (lang: Lang, d: Date) =>
  d.toLocaleDateString(lang === 'en' ? 'en-MY' : 'ms-MY', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' });

const WORDS: Record<string, string> = { fpx: 'FPX', duitnow: 'DuitNow', sst: 'SST', api: 'API', pos: 'POS', aruspay: 'ArusPay' };
/** Tag slugs are kebab-case ("payment-gateway"); show them as words ("Payment gateway", "FPX"). */
export const tagLabel = (tag: string) =>
  tag.split('-').map((w, i) => WORDS[w] ?? (i === 0 ? w[0].toUpperCase() + w.slice(1) : w)).join(' ');
