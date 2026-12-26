/**
 * Static product vial images shipped in `public/product-images/`.
 * Filenames match the backend storage export (mixed case / spaces).
 */
const PRODUCT_IMAGE_FILES: Record<string, string> = {
  'retatrutide': 'Retatrutide .png',
  'semaglutide': 'semaglutide.png',
  'tirzepatide': 'Tirzepatide.png',
  'nad': 'nad.png',
  'glow': 'glow.png',
  'klow': 'Klow.png',
  'ghk-cu': 'ghk-cu.png',
  'bac-water': 'bac-water.png',
  'semax': 'semax.png',
  'selank': 'selank .png',
  'mt-2': 'mt-2.png',
  'mt-1': 'mt-1.png',
  'cagrilintide': 'Cagrilintide .png',
  'cagrilintide-semaglutide': 'Cagrilintide+Semaglutide .png',
  'bpc-157': 'bpc-157.png',
  'tb-500': 'tb-500.png',
  /** DB slug (seed: bpc-157-tb-500) */
  'bpc-157-tb-500': 'BPC-157 + TB-500 .png',
  /** Legacy static catalog id */
  'bpc-tb-combo': 'BPC-157 + TB-500 .png',
  'cjc-1295-no-dac-ipa': 'cjc-1295-no-dac-ipa.png',
  'hgh-191aa': 'HGH.png',
  'tesamorelin': 'tesamorelin.png',
  'l-carnitine': 'L-Carnitine .png',
  'igf-1-lr3': 'igf-1-lr3.png',
  'ipamorelin': 'ipamorelin.png',
  'epithalon': 'Epithalon .png',
  'cjc-1295-no-dac': 'CJC-1295 No Dac .png',
  'cjc-1295-dac': 'CJC-1295 DAC.png',
  'pt-141': 'pt-141.png',
  'mots-c': 'mots-c.png',
  'glutathione': 'Glutatione.png',
  'ss-31': 'ss-31.png',
  'snap-8': 'Snap-8 .png',
  'dsip': 'dsip.png',
  'sharps-container': 'sharps-container.png',
  'syringes-1ml-31g': 'syringes-1ml-31g.png',
};

const PRODUCT_IMAGES_PREFIX = '/product-images';

/** Storage / legacy filenames → canonical slug for WebP + static lookup */
const FILENAME_TO_SLUG: Record<string, string> = {
  'bpc-tb-combo.png': 'bpc-157-tb-500',
  'BPC-157 + TB-500 .png': 'bpc-157-tb-500',
};

function encodePathSegment(filename: string): string {
  return filename.split('/').map((part) => encodeURIComponent(part)).join('/');
}

const OPT_PREFIX = `${PRODUCT_IMAGES_PREFIX}/opt`;

export type ProductImageSize = 'card' | 'hero' | 'hero-center' | 'hero-wing';

const OPT_SIZE_SUFFIX: Record<ProductImageSize, string> = {
  card: 'card',
  hero: 'hero-center',
  'hero-center': 'hero-center',
  'hero-wing': 'hero-wing',
};

/** Root-relative URL for a product slug's static vial image (PNG fallback). */
export function productImageUrl(slug: string): string {
  const canonical = canonicalProductImageSlug(slug);
  return '/productos/' + encodeURIComponent(canonical) + '.svg';
}

/** Pre-generated WebP (see `npm run optimize:images`). */
export function productImageOptUrl(slug: string, size: ProductImageSize = 'card'): string {
  const canonical = canonicalProductImageSlug(slug);
  const suffix = OPT_SIZE_SUFFIX[size];
  return `${OPT_PREFIX}/${encodeURIComponent(canonical)}-${suffix}.webp`;
}

export function hasLocalProductImage(slug: string): boolean {
  return canonicalProductImageSlug(slug) in PRODUCT_IMAGE_FILES;
}

/**
 * Resolve cart/checkout image URLs — handles stale API paths and localStorage carts.
 */
export function resolveCartItemImageUrl(image: string, productId?: string): string {
  const raw = (image ?? '').trim();

  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    try {
      const staticFromUrl = resolveStaticProductImage(new URL(raw).pathname);
      if (staticFromUrl) return staticFromUrl;
    } catch {
      // not a valid URL
    }
    return raw;
  }

  const staticPath = resolveStaticProductImage(raw.startsWith('/') ? raw : `/${raw}`);
  if (staticPath) return staticPath;

  const pid = productId === 'free-bac-water' ? 'bac-water' : productId;
  if (pid && hasLocalProductImage(pid)) {
    return productImageUrl(canonicalProductImageSlug(pid));
  }

  return raw;
}

/** DB slug aliases (e.g. bpc-tb-combo filename → bpc-157-tb-500). */
export function canonicalProductImageSlug(slug: string): string {
  if (slug in PRODUCT_IMAGE_FILES) return slug;
  if (slug === 'bpc-tb-combo') return 'bpc-157-tb-500';
  return slug;
}

/** Resolve slug from a product image path for WebP lookup. */
export function slugFromImagePath(raw: string): string | null {
  const s = (raw || '').trim();
  if (!s) return null;
  const withSlash = s.startsWith('/') ? s : `/${s}`;
  return (
    slugFromStoragePath(withSlash) ??
    slugFromProductImagesPath(withSlash) ??
    slugFromLegacyPublicPath(withSlash) ??
    slugFromOptPath(withSlash)
  );
}

function slugFromFilename(filename: string): string | null {
  const key = FILENAME_TO_SLUG[filename];
  if (key) return key;
  for (const [slug, file] of Object.entries(PRODUCT_IMAGE_FILES)) {
    if (file === filename) return slug;
  }
  return null;
}

function slugFromProductImagesPath(path: string): string | null {
  const m = path.match(/^\/product-images\/([^/?#]+)$/i);
  if (!m) return null;
  return slugFromFilename(decodeURIComponent(m[1]));
}

function slugFromOptPath(path: string): string | null {
  const m = path.match(/\/product-images\/opt\/([^/]+?)-(card|hero-center|hero-wing|hero)\.webp$/i);
  return m ? decodeURIComponent(m[1]) : null;
}

function slugFromStoragePath(path: string): string | null {
  const m = path.match(/\/storage\/product-images\/([^/?#]+)$/i);
  if (!m) return null;
  const filename = decodeURIComponent(m[1]);
  const byFile = slugFromFilename(filename);
  if (byFile) return byFile;
  const base = filename.replace(/\.(png|jpe?g|webp)$/i, '');
  return base.toLowerCase().replace(/\s+/g, '-').replace(/_/g, '-');
}

function slugFromLegacyPublicPath(path: string): string | null {
  const m = path.match(/^\/([^/]+)\.(png|jpe?g|webp)$/i);
  if (!m || m[1] === 'vial_white') return null;
  return m[1].toLowerCase();
}

/**
 * Prefer bundled static assets over API `/storage/...` when we have a local file.
 */
export function resolveStaticProductImage(raw: string): string | null {
  const s = (raw || '').trim();
  if (!s) return null;

  if (s.startsWith(`${PRODUCT_IMAGES_PREFIX}/`)) {
    const path = s.startsWith('/') ? s : `/${s}`;
    return path;
  }

  const withSlash = s.startsWith('/') ? s : `/${s}`;
  const slug =
    slugFromStoragePath(withSlash) ??
    slugFromLegacyPublicPath(withSlash);

  const canonical = slug ? canonicalProductImageSlug(slug) : null;
  if (canonical && PRODUCT_IMAGE_FILES[canonical]) {
    return productImageUrl(canonical);
  }

  if (withSlash.startsWith('/storage/product-images/')) {
    const filename = decodeURIComponent(withSlash.slice('/storage/product-images/'.length));
    const byFile = slugFromFilename(filename);
    if (byFile && PRODUCT_IMAGE_FILES[byFile]) {
      return productImageUrl(byFile);
    }
    const baseSlug = filename.replace(/\.(png|jpe?g|webp)$/i, '').toLowerCase().replace(/\s+/g, '-').replace(/_/g, '-');
    const canon = canonicalProductImageSlug(baseSlug);
    if (PRODUCT_IMAGE_FILES[canon]) {
      return productImageUrl(canon);
    }
    return `${PRODUCT_IMAGES_PREFIX}/${encodePathSegment(filename)}`;
  }

  return null;
}
