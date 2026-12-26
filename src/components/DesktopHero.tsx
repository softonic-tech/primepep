import { useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import ProductImage from '@/components/ProductImage';
import LandingHeroCarouselImage from '@/components/LandingHeroCarouselImage';
import './DesktopHero.css';

function ProductTrio() {
  return (
    <div className="pn-product-stage">
      <div className="pn-bottle pn-bottle--left" aria-hidden="true">
        <ProductImage
          slug="retatrutide"
          src=""
          alt=""
          size="hero-wing"
          fetchPriority="low"
          width={200}
          height={200}
          draggable={false}
        />
      </div>
      <div className="pn-bottle pn-bottle--right" aria-hidden="true">
        <ProductImage
          slug="ghk-cu"
          src=""
          alt=""
          size="hero-wing"
          fetchPriority="low"
          width={188}
          height={188}
          draggable={false}
        />
      </div>
      <div className="pn-bottle pn-bottle--center">
        <LandingHeroCarouselImage width={320} height={320} imageClassName="" />
      </div>
    </div>
  );
}

export default function DesktopHero() {
  const { t } = useLanguage();
  const { blackMonthActive } = useCart();
  const navigate = useNavigate();
  const euStarId = useId().replace(/:/g, '');

  return (
    <section className="pn-desktop" aria-label={t('hero.ariaLabel')}>
      {blackMonthActive && (
        <div className="pn-promo" role="region" aria-label={t('promo.ariaLabel')}>
          <div className="pn-stars" aria-hidden="true" />

          <div className="pn-promo-intro">
            <svg
              className="pn-gift"
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              aria-hidden="true"
            >
              <rect x="4" y="15" width="40" height="10" rx="1" />
              <path d="M7 25V45H41V25" />
              <path d="M21 15V45M27 15V45" />
              <path d="M24 15C18 0 5 2 9 10C11 14 18 15 24 15Z" />
              <path d="M24 15C30 0 43 2 39 10C37 14 30 15 24 15Z" />
            </svg>
            <div>
              <div className="pn-promo-title">{t('promo.christmasTitle')}</div>
              <div className="pn-promo-subtitle">{t('promo.christmasSubtitle')}</div>
            </div>
          </div>

          <div className="pn-separator" aria-hidden="true" />

          <div className="pn-promo-offer">
            <span className="pn-offer-number">2×1</span>
            <div className="pn-separator" aria-hidden="true" />
            <span className="pn-offer-text">
              {t('promo.productsLine1')}
              <br />
              {t('promo.productsLine2')}
            </span>
          </div>

          <div className="pn-separator" aria-hidden="true" />

          <div className="pn-promo-action">
            <span className="pn-promo-pill">{t('promo.subline')}</span>
            <span className="pn-promo-note">{t('promo.excludesBac')}</span>
          </div>
        </div>
      )}

      <div className="pn-hero">
        <div className="pn-content">
          <span className="pn-eyebrow">{t('hero.eyebrow')}</span>

          <h1 className="pn-heading">
            {t('hero.title')}
          </h1>

          <p className="pn-description">{t('hero.lede')}</p>

          <div className="pn-buttons">
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate('/shop')}
            >
              {t('hero.browseCatalog')}
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                const el = document.getElementById('quality');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              {t('hero.viewStandards')}
            </button>
          </div>
        </div>

        <div className="pn-visual">
          <div className="pn-product-wrapper">
            <ProductTrio />
          </div>
        </div>
      </div>

      <div className="pn-trust">
        <div className="pn-trust-item">
          <svg className="pn-trust-icon pn-eu" viewBox="0 0 60 60" fill="currentColor" aria-hidden="true">
            <defs>
              <path
                id={euStarId}
                d="M0 -3.4L.8 -1.1L3.3 -1.1L1.3 .4L2 2.8L0 1.4L-2 2.8L-1.3 .4L-3.3 -1.1L-.8 -1.1Z"
              />
            </defs>
            <use href={`#${euStarId}`} x="30" y="6" />
            <use href={`#${euStarId}`} x="42" y="9.2" />
            <use href={`#${euStarId}`} x="50.8" y="18" />
            <use href={`#${euStarId}`} x="54" y="30" />
            <use href={`#${euStarId}`} x="50.8" y="42" />
            <use href={`#${euStarId}`} x="42" y="50.8" />
            <use href={`#${euStarId}`} x="30" y="54" />
            <use href={`#${euStarId}`} x="18" y="50.8" />
            <use href={`#${euStarId}`} x="9.2" y="42" />
            <use href={`#${euStarId}`} x="6" y="30" />
            <use href={`#${euStarId}`} x="9.2" y="18" />
            <use href={`#${euStarId}`} x="18" y="9.2" />
          </svg>
          <div>
            <strong>{t('promo.euStockTitle')}</strong>
            <small>{t('promo.euStockSubtitle')}</small>
          </div>
        </div>

        <div className="pn-trust-item">
          <svg
            className="pn-trust-icon"
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M24 3C18 8 12 9 6 10V23C6 34 14 41 24 45C34 41 42 34 42 23V10C36 9 30 8 24 3Z" />
            <path d="M15 24L21 30L33 17" />
          </svg>
          <strong>{t('hero.trustPurity')}</strong>
        </div>

        <div className="pn-trust-item">
          <svg
            className="pn-trust-icon"
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 3H33" />
            <path d="M18 3V18L5 38Q2 44 9 44H39Q46 44 43 38L30 18V3" />
            <path d="M12 28Q18 24 24 28T36 28" />
            <circle cx="20" cy="35" r="1" />
            <circle cx="29" cy="38" r="1" />
            <circle cx="32" cy="32" r="1" />
          </svg>
          <strong>{t('hero.trustHplc')}</strong>
        </div>
      </div>
    </section>
  );
}
