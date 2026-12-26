import { useLanguage } from '@/context/LanguageContext';

const NEON_BORDER = 'linear-gradient(100deg, #FF72A7 0%, #3B82F6 35%, #8B5CF6 65%, #EC4899 100%)';
const BANNER_BG = '#05070D';

/** 5-point star path centered at origin. */
function starPath(outer = 1, inner = 0.38): string {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 2) * -1 + (i * Math.PI) / 5;
    points.push(`${(r * Math.cos(a)).toFixed(3)},${(r * Math.sin(a)).toFixed(3)}`);
  }
  return `M ${points.join(' L ')} Z`;
}

/**
 * EU-style ring of yellow stars only.
 * Opaque dark fill matches the banner so page aurora never reads as a blue disc.
 */
function EuStarsMark({ size = 28 }: { size?: number }) {
  const r = size / 2;
  const orbit = size * 0.33;
  const starScale = size * 0.09;
  const path = starPath();

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size, background: BANNER_BG }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        {Array.from({ length: 12 }, (_, i) => {
          const angle = ((i * 30) - 90) * (Math.PI / 180);
          const cx = r + orbit * Math.cos(angle);
          const cy = r + orbit * Math.sin(angle);
          return (
            <path
              key={i}
              d={path}
              fill="#FFD700"
              transform={`translate(${cx} ${cy}) scale(${starScale})`}
            />
          );
        })}
      </svg>
    </span>
  );
}

interface EuStockBannerProps {
  className?: string;
  variant?: 'hero' | 'compact';
}

export default function EuStockBanner({ className = '', variant = 'hero' }: EuStockBannerProps) {
  const { t } = useLanguage();
  const compact = variant === 'compact';

  return (
    <div
      className={`relative rounded-full p-[2px] ${className}`}
      style={{
        background: NEON_BORDER,
        boxShadow: '0 0 18px rgba(255,114,167,0.35), 0 0 32px rgba(236,72,153,0.3)',
      }}
      role="region"
      aria-label={t('promo.euStockTitle')}
    >
      <div
        className={`rounded-full ${compact ? 'px-3.5 py-2' : 'px-5 py-2.5 sm:px-7 sm:py-3'}`}
        style={{ background: BANNER_BG }}
      >
        <div className="flex items-center justify-center gap-2.5 sm:gap-3">
          <EuStarsMark size={compact ? 22 : 28} />
          <span
            className={`${compact ? 'h-6' : 'h-7'} w-px shrink-0 bg-white/45`}
            aria-hidden="true"
          />
          <div className="min-w-0 text-left">
            <p
              className={`${
                compact ? 'text-[11px] sm:text-sm' : 'text-sm sm:text-[15px]'
              } font-bold uppercase leading-tight tracking-[0.06em] text-white`}
            >
              {t('promo.euStockTitle')}
            </p>
            <p
              className={`${
                compact ? 'text-[10px]' : 'text-xs sm:text-[13px]'
              } mt-0.5 leading-snug text-white/85`}
            >
              {t('promo.euStockSubtitle')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
