import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import ProductImage from '@/components/ProductImage';
import {
  nextHeroCarouselSlug,
  preloadHeroCarouselSlide,
  type HeroCarouselSlug,
} from '@/lib/hero-images';

const HERO_CAROUSEL_ITEMS: { slug: HeroCarouselSlug; alt: string }[] = [
  { slug: 'bac-water', alt: 'Bac Water research peptide vial' },
  { slug: 'klow', alt: 'Klow research peptide vial' },
  { slug: 'bpc-157', alt: 'BPC-157 research peptide vial' },
];

export default function LandingHeroCarouselImage({
  className = 'lp-hero-carousel-frame',
  imageClassName = 'lp-hero-bottle-img lp-hero-bottle-img--hero',
  width = 300,
  height = 300,
}: {
  className?: string;
  imageClassName?: string;
  width?: number;
  height?: number;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useLayoutEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const frame = frameRef.current;
    if (!frame) return;

    gsap.killTweensOf(frame);
    gsap.fromTo(
      frame,
      { scale: 0.68, rotation: -16, opacity: 0, transformOrigin: '50% 90%' },
      {
        scale: 1,
        rotation: 0,
        opacity: 1,
        duration: 0.72,
        ease: 'back.out(1.35)',
        transformOrigin: '50% 90%',
      }
    );

    const hold = gsap.delayedCall(2.35, () => {
      gsap.to(frame, {
        scale: 0.48,
        opacity: 0,
        rotation: 14,
        duration: 0.52,
        ease: 'power3.in',
        transformOrigin: '50% 90%',
        onComplete: () => setIndex((i) => (i + 1) % HERO_CAROUSEL_ITEMS.length),
      });
    });

    return () => {
      hold.kill();
      gsap.killTweensOf(frame);
    };
  }, [index, reducedMotion]);

  const item = HERO_CAROUSEL_ITEMS[index];

  useEffect(() => {
    preloadHeroCarouselSlide(nextHeroCarouselSlug(item.slug));
  }, [item.slug]);

  return (
    <div
      ref={frameRef}
      className={className}
      style={reducedMotion ? undefined : { willChange: 'transform, opacity' }}
    >
      <ProductImage
        key={item.slug}
        slug={item.slug}
        src=""
        alt={item.alt}
        size="hero-center"
        priority
        className={imageClassName}
        width={width}
        height={height}
        draggable={false}
      />
    </div>
  );
}
