import { useId } from 'react';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import './BlackMonthBanner.css';

/** Same neon ring as EuStockBanner */
const NEON_BORDER = 'linear-gradient(100deg, #FF72A7 0%, #3B82F6 35%, #8B5CF6 65%, #EC4899 100%)';
const BANNER_BG = '#05070D';

interface BlackMonthBannerProps {
  className?: string;
  /** Kept for call-site compatibility; layout scales via container queries. */
  variant?: 'hero' | 'compact';
}

export default function BlackMonthBanner({ className = '' }: BlackMonthBannerProps) {
  const { blackMonthActive } = useCart();
  const { t } = useLanguage();
  const reindeerId = useId().replace(/:/g, '');

  if (!blackMonthActive) return null;

  return (
    <div
      className={`relative rounded-2xl p-[2px] ${className}`.trim()}
      style={{
        background: NEON_BORDER,
        boxShadow: '0 0 18px rgba(255,114,167,0.35), 0 0 32px rgba(236,72,153,0.3)',
      }}
      role="region"
      aria-label={t('promo.ariaLabel')}
    >
      <div className="promo-banner" style={{ background: BANNER_BG }}>
        <div className="promo-stars" aria-hidden="true">
          <i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
        </div>

        <svg
          className="promo-gift"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="15" width="42" height="10" rx="1" />
          <path d="M6 25V46H42V25" />
          <path d="M21 15V46M27 15V46" />
          <path d="M24 15 C20 6 14 1 10 5 C5 11 13 15 24 15" />
          <path d="M24 15 C28 6 34 1 38 5 C43 11 35 15 24 15" />
          <path d="M24 15L17 21M24 15L31 21" />
        </svg>

        <svg
          className="promo-sleigh"
          viewBox="0 0 170 60"
          fill="currentColor"
          aria-hidden="true"
        >
          <defs>
            <g id={reindeerId}>
              <path d="M3 13 Q0 7 2 6 L6 9 Q12 6 18 9 L22 3 L26 2 L29 5 L26 7 L23 7 L21 13 Q17 16 8 15Z" />
              <path
                d="M7 13L3 19L0 20 M10 14L8 20L5 22 M18 13L22 17L27 16 M20 12L25 13L29 11 M24 4L21 0 M24 4L26 0 M22 3L19 2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>
          </defs>

          <circle cx="20" cy="26" r="5" />
          <path d="M14 24 Q17 14 25 22 L29 24 L24 24Z" />
          <path d="M12 39 Q9 28 18 28 Q25 27 29 35 L37 33 L39 37 L28 40Z" />
          <path d="M2 31 Q8 34 12 37 L36 39 Q43 40 45 32 Q52 40 41 46 L15 46 Q7 44 2 31Z" />

          <g
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          >
            <path d="M7 49Q9 53 17 53H42Q51 53 51 46" />
            <path d="M17 45L14 53M37 45L40 53" />
            <path d="M36 34Q64 44 83 26T146 16" />
            <path d="M36 35Q70 49 102 26T158 13" />
          </g>

          <use href={`#${reindeerId}`} transform="translate(60 23)" />
          <use href={`#${reindeerId}`} transform="translate(95 15)" />
          <use href={`#${reindeerId}`} transform="translate(130 6)" />
        </svg>

        <div className="promo-content">
          <h2 className="promo-title">{t('promo.christmasTitle')}</h2>
          <div className="promo-subtitle">{t('promo.christmasSubtitle')}</div>

          <div className="promo-offer">
            <div className="promo-number">2×1</div>
            <div className="promo-divider" aria-hidden="true" />
            <div className="promo-products">
              {t('promo.productsLine1')}
              <br />
              {t('promo.productsLine2')}
            </div>
          </div>

          <div className="promo-label">{t('promo.subline')}</div>
          <div className="promo-note">{t('promo.excludesBac')}</div>
        </div>
      </div>
    </div>
  );
}
