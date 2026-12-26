import { productImageOptUrl } from '@/lib/product-images';

/** Center carousel vials (LCP = first item). */
export const HERO_CAROUSEL_SLUGS = ['bac-water', 'klow', 'bpc-157'] as const;

/** Decorative wing vials — smaller assets, lower fetch priority. */
export const HERO_WING_SLUGS = ['retatrutide', 'ghk-cu'] as const;

export type HeroCarouselSlug = (typeof HERO_CAROUSEL_SLUGS)[number];
export type HeroWingSlug = (typeof HERO_WING_SLUGS)[number];

function preloadUrl(url: string, priority: 'high' | 'low' | 'auto' = 'auto') {
  const img = new Image();
  if ('fetchPriority' in img) {
    (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = priority;
  }
  img.decoding = 'async';
  img.src = url;
}

/** Warm LCP + idle-load the rest of the hero stage. */
export function preloadHeroImages() {
  preloadUrl(productImageOptUrl(HERO_CAROUSEL_SLUGS[0], 'hero-center'), 'high');

  const runIdle =
    typeof requestIdleCallback === 'function'
      ? requestIdleCallback
      : (cb: () => void) => window.setTimeout(cb, 200);

  runIdle(() => {
    for (const slug of HERO_WING_SLUGS) {
      preloadUrl(productImageOptUrl(slug, 'hero-wing'), 'low');
    }
    for (const slug of HERO_CAROUSEL_SLUGS.slice(1)) {
      preloadUrl(productImageOptUrl(slug, 'hero-center'), 'low');
    }
  });
}

export function preloadHeroCarouselSlide(slug: HeroCarouselSlug) {
  preloadUrl(productImageOptUrl(slug, 'hero-center'), 'low');
}

export function nextHeroCarouselSlug(current: HeroCarouselSlug): HeroCarouselSlug {
  const i = HERO_CAROUSEL_SLUGS.indexOf(current);
  return HERO_CAROUSEL_SLUGS[(i + 1) % HERO_CAROUSEL_SLUGS.length];
}
