import catalog from './seo-pages.json';

export type SeoPage = {
  path: string;
  title: string;
  description: string;
  h1: string;
  index: boolean;
  productName?: string;
};

export const SEO_SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin;
export const SEO_OG_IMAGE = SEO_SITE_URL + '/assets/portada.png';
export const SEO_PAGES = catalog.pages as SeoPage[];

const PAGE_BY_PATH = new Map(SEO_PAGES.map((page) => [page.path, page]));

const NOINDEX_PREFIXES = [
  '/login',
  '/track-order',
  '/checkout',
  '/dashboard',
  '/settings',
  '/forgot-password',
  '/reset-password',
  '/admin',
  '/promoter',
  '/rewards-terms',
];

export function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function canonicalUrl(pathname: string): string {
  const path = normalizePathname(pathname);
  return path === '/' ? `${SEO_SITE_URL}/` : `${SEO_SITE_URL}${path}`;
}

export function getSeoPage(pathname: string): SeoPage | undefined {
  return PAGE_BY_PATH.get(normalizePathname(pathname));
}

export function isNoIndexPath(pathname: string): boolean {
  const path = normalizePathname(pathname);
  if (PAGE_BY_PATH.get(path)?.index === false) return true;
  return NOINDEX_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function productSeoFromSlug(slug: string, productName?: string): SeoPage {
  const known = getSeoPage(`/product/${slug}`);
  if (known) return known;
  const name = productName?.trim() || slug;
  return {
    path: `/product/${slug}`,
    title: `${name} Research Material | PRIMEPEP`,
    description: `Explore ${name} research material from PRIMEPEP. Review available sizes, product specifications and certificates of analysis. For laboratory research use only.`,
    h1: `${name} Research Material`,
    index: true,
    productName: name,
  };
}

export const INDEXABLE_SITEMAP_PATHS = SEO_PAGES.filter((page) => page.index).map((page) => page.path);
