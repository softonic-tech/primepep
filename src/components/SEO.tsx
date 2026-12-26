import { useEffect } from 'react';
import { CONFIG } from '@/lib/config';
import { canonicalUrl, SEO_OG_IMAGE } from '@/lib/seo-pages';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  noIndex?: boolean;
  path?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', href);
}

function upsertJsonLd(id: string, data: Record<string, unknown> | Record<string, unknown>[] | undefined) {
  const existing = document.getElementById(id);
  if (!data) {
    existing?.remove();
    return;
  }
  const script = existing ?? document.createElement('script');
  script.id = id;
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(script);
}

export function SEO({
  title = 'Research Peptides UK | PRIMEPEP',
  description = 'Explore PRIMEPEP research materials, product specifications and certificates of analysis. Review available options and ordering information. Research use only.',
  keywords = 'research peptides, laboratory research materials, PRIMEPEP',
  ogImage = SEO_OG_IMAGE,
  noIndex = false,
  path,
  jsonLd,
}: SEOProps) {
  useEffect(() => {
    const pathname = path ?? window.location.pathname;
    const url = canonicalUrl(pathname);
    const image = ogImage.startsWith('http') ? ogImage : `${CONFIG.SITE_URL}${ogImage}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', keywords);
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:image', image);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', image);
    upsertCanonical(url);
    upsertJsonLd('primepep-page-jsonld', jsonLd);
  }, [title, description, keywords, ogImage, noIndex, path, jsonLd]);

  return null;
}

export function GoogleAnalytics() {
  useEffect(() => {
    if (!CONFIG.GA_MEASUREMENT_ID || CONFIG.GA_MEASUREMENT_ID === 'G-XXXXXXXXXX') {
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${CONFIG.GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    function gtag(...args: any[]) {
      window.dataLayer.push(args);
    }
    gtag('js', new Date());
    gtag('config', CONFIG.GA_MEASUREMENT_ID);

    const trackPageView = () => {
      gtag('event', 'page_view', {
        page_path: window.location.pathname || '/',
        page_title: document.title,
      });
    };

    trackPageView();
    window.addEventListener('popstate', trackPageView);

    return () => {
      window.removeEventListener('popstate', trackPageView);
    };
  }, []);

  return null;
}

declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}
export default SEO;
