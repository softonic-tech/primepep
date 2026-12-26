import { useId, useLayoutEffect, useRef, type ComponentProps } from 'react';
import { Check, ExternalLink, FileText, Shield, X } from 'lucide-react';
import { gsap } from 'gsap';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import CountUp from '@/components/CountUp';
import type { CoaDisplayData } from '@/lib/coa-utils';
import { CONFIG } from '@/lib/config';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';

const LAB_NAME = 'JANOSHIK';

interface CoaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: CoaDisplayData | null;
}

export default function CoaDialog({ open, onOpenChange, data }: CoaDialogProps) {
  const { t } = useLanguage();
  const contentRef = useRef<HTMLDivElement>(null);

  const purityValue = data ? parseFloat(data.purity.replace('%', '')) || 99 : 99;
  const purityDecimals = data?.purity.includes('.') ? 2 : 0;
  const coaPdfBlurred = CONFIG.COA_PDF_BLURRED;

  useLayoutEffect(() => {
    if (!open || !data) return;

    const root = contentRef.current;
    if (!root) return;

    const paths = root.querySelectorAll<SVGPathElement>('[data-coa-chart-path]');
    const progressBars = root.querySelectorAll<HTMLDivElement>('[data-coa-progress]');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetWidth = `${Math.min(purityValue, 100)}%`;

    if (reduced) {
      paths.forEach((path) => gsap.set(path, { strokeDashoffset: 0 }));
      progressBars.forEach((bar) => gsap.set(bar, { width: targetWidth }));
      return;
    }

    paths.forEach((path) => {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 2,
        delay: 0.45,
        ease: 'power2.inOut',
      });
    });

    progressBars.forEach((bar) => {
      gsap.set(bar, { width: '0%' });
      gsap.to(bar, {
        width: targetWidth,
        duration: 1.4,
        delay: 1.1,
        ease: 'power2.out',
      });
    });
  }, [open, purityValue, data]);

  if (!data) return null;

  const pdfPreviewUrl = `${data.coaUrl}#toolbar=0&navpanes=0&view=FitH`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        showCloseButton={false}
        className={cn(
          'coa-rg-dialog flex flex-col gap-0 overflow-hidden p-0 text-[#F4F6FA] shadow-2xl outline-none',
          'fixed !left-[50%] !top-[50%] h-[min(94vh,680px)] max-h-[min(94vh,680px)] w-[calc(100vw-1rem)] max-w-[calc(100vw-1rem)] !translate-x-[-50%] !translate-y-[-50%] rounded-2xl',
          'sm:h-[min(92vh,720px)] sm:max-h-[min(92vh,720px)] sm:w-[calc(100vw-2rem)] sm:max-w-[min(920px,calc(100vw-2rem))]',
        )}
      >
        <DialogTitle className="sr-only">
          {t('coa.dialogTitle', { productName: data.productName })}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {t('coa.dialogDescription', { labName: LAB_NAME, productName: data.productName })}
        </DialogDescription>

        <div className="coa-rg-dialog-glow pointer-events-none absolute inset-0" aria-hidden />

        <DialogClose
          className="absolute right-2 top-2 z-[70] flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(239,68,68,0.45)] bg-[#111827] text-[#EF4444] shadow-sm transition-all hover:border-[rgba(239,68,68,0.7)] hover:bg-[rgba(239,68,68,0.12)] hover:text-[#F87171] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0f] sm:right-3 sm:top-3 sm:h-9 sm:w-9"
          aria-label={t('coa.closeDialog')}
        >
          <X size={18} strokeWidth={2.25} className="sm:hidden" />
          <X size={16} strokeWidth={2.25} className="hidden sm:block" />
        </DialogClose>

        <CoaHeader productName={data.productName} />

        {/* Mobile — stacked full-width */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden sm:hidden">
          <div className="flex min-h-0 flex-1 flex-col gap-2.5 px-3 pb-2 pt-2">
            <CoaAnalyticsPanel
              data={data}
              purityValue={purityValue}
              purityDecimals={purityDecimals}
              animate={open}
              compact
              className="shrink-0"
            />
            <div className="flex min-h-0 flex-1 flex-col">
              <CoaPreviewLabel />
              <CoaPdfPreview
                title={t('coa.previewTitle', { productName: data.productName })}
                src={pdfPreviewUrl}
                blurred={coaPdfBlurred}
                fill
              />
            </div>
          </div>
          <CoaFooter coaUrl={data.coaUrl} blurred={coaPdfBlurred} compact />
        </div>

        {/* Desktop */}
        <div className="relative hidden min-h-0 flex-1 flex-col overflow-hidden sm:flex">
          <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
            <section className="flex min-h-0 flex-col border-b border-[rgba(244,246,250,0.06)] p-4 lg:border-b-0 lg:border-r lg:border-[rgba(139,92,246,0.12)]">
              <CoaPreviewLabel desktop />
              <CoaPdfPreview
                title={t('coa.previewTitle', { productName: data.productName })}
                src={pdfPreviewUrl}
                blurred={coaPdfBlurred}
                fill
              />
            </section>

            <section className="flex min-h-0 flex-col overflow-hidden p-4">
              <CoaPreviewLabel desktop className="invisible" aria-hidden />
              <CoaAnalyticsPanel
                data={data}
                purityValue={purityValue}
                purityDecimals={purityDecimals}
                animate={open}
                fill
                className="min-h-0 flex-1"
              />
            </section>
          </div>
          <CoaFooter coaUrl={data.coaUrl} blurred={coaPdfBlurred} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CoaHeader({ productName }: { productName: string }) {
  const { t } = useLanguage();

  return (
    <header className="relative shrink-0 border-b border-[rgba(139,92,246,0.15)] bg-[rgba(16,18,32,0.85)] px-3 pb-2 pt-2.5 sm:px-4 sm:pb-3 sm:pt-3.5">
      <div className="flex items-start gap-2 pr-11 sm:pr-10">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[rgba(139,92,246,0.14)] text-[#36ea51] sm:h-9 sm:w-9">
          <Shield size={15} strokeWidth={2.2} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#a9b3c7] sm:text-[10px] sm:tracking-[0.14em]">
            {t('coa.verifiedTestedBy', { labName: LAB_NAME })}
          </p>
          <h2 className="mt-0.5 text-[15px] font-bold leading-tight text-[#F4F6FA] sm:text-lg">
            {t('coa.title')}
          </h2>
          <p className="mt-0.5 truncate text-xs font-medium text-[#a9b3c7]">{productName}</p>
        </div>
      </div>
    </header>
  );
}

function CoaFooter({
  coaUrl,
  blurred,
  compact = false,
}: {
  coaUrl: string;
  blurred: boolean;
  compact?: boolean;
}) {
  const { t } = useLanguage();

  return (
    <footer
      className={cn(
        'shrink-0 border-t border-[rgba(139,92,246,0.12)] bg-[#0a0a0f]',
        compact ? 'px-3.5 py-2' : 'px-4 py-2.5 sm:px-5',
      )}
    >
      <div className={cn('flex gap-2', compact ? 'flex-col' : 'flex-col sm:flex-row')}>
        <OpenCoaButton coaUrl={coaUrl} blurred={blurred} size={compact ? 'sm' : 'md'} className="sm:flex-1" />
        <a
          href="/standards"
          className={cn(
            'coa-rg-btn-secondary flex items-center justify-center rounded-lg border border-[rgba(244,246,250,0.12)] bg-[rgba(17,24,39,0.65)] font-bold uppercase tracking-[0.08em] text-[#F4F6FA] transition-colors hover:bg-[rgba(139,92,246,0.08)] active:scale-[0.99] sm:flex-1 sm:rounded-xl',
            compact ? 'min-h-[44px] px-3 py-2.5 text-[11px]' : 'min-h-[40px] px-4 py-2.5 text-[11px]',
          )}
        >
          {t('coa.fullLabArchive')}
        </a>
      </div>
      <p
        className={cn(
          'mt-2 flex items-center justify-center gap-1.5 text-center font-semibold uppercase leading-snug tracking-[0.06em] text-[#6B7280]',
          compact ? 'px-1 text-[8px]' : 'text-[9px]',
        )}
      >
        <Check size={compact ? 9 : 10} className="shrink-0 text-[#36ea51]" strokeWidth={3} />
        <span>{t('coa.footerCertified', { labName: LAB_NAME })}</span>
      </p>
    </footer>
  );
}

function CoaPreviewLabel({
  desktop = false,
  className,
  ...props
}: {
  desktop?: boolean;
  className?: string;
} & ComponentProps<'p'>) {
  const { t } = useLanguage();

  return (
    <p
      className={cn(
        'mb-1 inline-flex shrink-0 items-center gap-1 font-bold uppercase tracking-[0.08em] text-[#8b93a8]',
        desktop ? 'mb-2 gap-1.5 text-[10px]' : 'text-[9px]',
        className,
      )}
      {...props}
    >
      <FileText size={desktop ? 11 : 10} />
      {t('coa.previewLabel')}
    </p>
  );
}

function CoaAnalyticsPanel({
  data,
  purityValue,
  purityDecimals,
  animate,
  compact = false,
  fill = false,
  className,
}: {
  data: CoaDisplayData;
  purityValue: number;
  purityDecimals: number;
  animate: boolean;
  compact?: boolean;
  fill?: boolean;
  className?: string;
}) {
  const { t } = useLanguage();

  return (
    <div
      className={cn(
        'coa-rg-panel relative overflow-hidden rounded-xl border',
        fill ? 'flex h-full min-h-0 flex-col justify-between' : 'flex min-h-0 flex-col',
        compact ? 'p-2.5' : 'p-3',
        className,
      )}
    >
      <div className="coa-rg-panel-glow pointer-events-none absolute inset-0 rounded-xl" aria-hidden />

      <div className="relative shrink-0">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[9px] font-semibold uppercase tracking-[0.06em] text-[#F4F6FA] sm:text-[10px]">
            {t('coa.testedBy', { labName: LAB_NAME })}
          </span>
          <span className="coa-rg-badge shrink-0 rounded-full px-2 py-0.5 text-[7px] font-bold uppercase tracking-[0.08em] sm:text-[8px]">
            {t('coa.badgeIndependent')}
          </span>
        </div>

        <div
          className={cn(
            'relative mb-2 grid shrink-0 gap-x-2 gap-y-1.5 border-b border-[rgba(244,246,250,0.06)] pb-2',
            compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4 sm:gap-2',
          )}
        >
          <MetaItem label={t('coa.meta.method')} value={data.method} compact={compact} />
          <MetaItem label={t('coa.meta.tested')} value={data.testedDate} compact={compact} />
          <MetaItem label={t('coa.meta.dose')} value={data.dose} compact={compact} />
        </div>

        <CoaHplcChart purityLabel={data.purity} compact={compact} />
      </div>

      <div className={cn('relative flex shrink-0 flex-col', compact ? 'gap-1.5' : 'gap-2')}>
        <div className="flex items-end justify-between gap-1.5">
          <div className="min-w-0 pb-0.5">
            <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-[#8b93a8] sm:text-[9px]">
              {t('coa.hplcPurity')}
            </p>
            <p
              className={cn(
                'coa-rg-purity-accent mt-0.5 font-extrabold tabular-nums',
                compact ? 'text-2xl leading-tight' : 'text-3xl leading-[1.1] sm:text-[2rem]',
              )}
            >
              <CountUp
                end={purityValue}
                decimals={purityDecimals}
                suffix="%"
                delay={0.9}
                duration={1.2}
                active={animate}
              />
            </p>
            {!compact && (
              <p className="mt-0.5 text-[9px] text-[#6B7280] sm:text-[10px]">
                {t('coa.primaryResultThreshold')}
              </p>
            )}
          </div>
          <span className="coa-rg-verified inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em]">
            <Check size={compact ? 9 : 11} strokeWidth={3} className="text-[#36ea51]" />
            {t('coa.verified')}
          </span>
        </div>

        <div className="coa-rg-progress-track h-1 shrink-0 overflow-hidden rounded-full">
          <div data-coa-progress className="coa-rg-progress-bar h-full rounded-full" style={{ width: '0%' }} />
        </div>
      </div>
    </div>
  );
}

function CoaHplcChart({
  purityLabel,
  compact = false,
}: {
  purityLabel: string;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const gradientId = useId().replace(/:/g, '');

  return (
    <div
      className={cn(
        'coa-rg-chart relative shrink-0 rounded-lg p-1.5',
        compact ? 'h-[6.5rem]' : 'h-[9rem] sm:h-[11rem]',
      )}
      aria-hidden
    >
      <svg viewBox="0 0 360 110" className="relative z-[1] h-full w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="55%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <text x="4" y="12" fill="#6B7280" fontSize="7" fontWeight="600">
          {t('coa.chart.mau')}
        </text>
        <text x="320" y="108" fill="#6B7280" fontSize="7" fontWeight="600">
          {t('coa.chart.rtMin')}
        </text>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <line
            key={n}
            x1={(n - 1) * 40 + 20}
            y1="18"
            x2={(n - 1) * 40 + 20}
            y2="92"
            stroke="rgba(244,246,250,0.05)"
            strokeWidth="1"
          />
        ))}
        <line x1="0" y1="92" x2="360" y2="92" stroke="rgba(244,246,250,0.1)" strokeWidth="1" />
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <text
            key={`x-${n}`}
            x={(n - 1) * 40 + 20}
            y="104"
            textAnchor="middle"
            fill="#6B7280"
            fontSize="6"
          >
            {n}
          </text>
        ))}
        <path
          data-coa-chart-path
          d="M0,92 L52,92 L68,24 L82,92 L320,92"
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect x="158" y="14" width="34" height="15" rx="3" fill="rgba(244,246,250,0.08)" />
        <text x="175" y="25" textAnchor="middle" fill="#F4F6FA" fontSize="7" fontWeight="700">
          {t('coa.chart.main')}
        </text>
        <rect
          x="188"
          y="32"
          width="96"
          height="18"
          rx="4"
          fill="rgba(139,92,246,0.18)"
          stroke="rgba(139,92,246,0.45)"
          strokeWidth="1"
        />
        <text x="236" y="44" textAnchor="middle" fill="#C4B5FD" fontSize="7" fontWeight="600">
          {t('coa.chart.peakLabel', { purity: purityLabel })}
        </text>
      </svg>
    </div>
  );
}

function CoaPdfPreview({
  title,
  src,
  blurred,
  className,
  fill = false,
}: {
  title: string;
  src: string;
  blurred: boolean;
  className?: string;
  fill?: boolean;
}) {
  const { t } = useLanguage();

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border border-[rgba(139,92,246,0.15)] bg-[#08080B]',
        fill && 'min-h-0 flex-1',
        className,
      )}
    >
      <iframe
        title={title}
        src={src}
        className={cn(
          'w-full bg-[#111827] transition-[filter] duration-300',
          fill ? 'h-full min-h-0' : 'h-full',
          blurred && 'pointer-events-none select-none blur-[10px]',
        )}
      />
      {blurred && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0a0a0f]/55 backdrop-blur-[2px]">
          <p className="max-w-[12rem] rounded-lg border border-[rgba(139,92,246,0.2)] bg-[rgba(16,18,32,0.95)] px-2.5 py-1.5 text-center text-[9px] font-semibold uppercase tracking-[0.08em] text-[#a9b3c7] shadow-sm sm:max-w-xs sm:text-[10px]">
            {t('coa.previewUpdating')}
          </p>
        </div>
      )}
    </div>
  );
}

function OpenCoaButton({
  coaUrl,
  blurred,
  size,
  className,
}: {
  coaUrl: string;
  blurred: boolean;
  size: 'sm' | 'md';
  className?: string;
}) {
  const { t } = useLanguage();

  if (blurred) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        title={t('coa.updatingTooltip')}
        className={cn(
          'flex w-full cursor-not-allowed items-center justify-center gap-2 bg-[#374151] font-bold uppercase tracking-[0.08em] text-[#9CA3AF]',
          size === 'sm' ? 'min-h-[44px] rounded-lg px-3 py-2.5 text-[11px]' : 'min-h-[40px] rounded-xl px-4 py-2.5 text-[11px]',
          className,
        )}
      >
        {t('coa.updatingButton')}
      </button>
    );
  }

  return (
    <a
      href={coaUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'coa-rg-btn-primary flex w-full items-center justify-center gap-2 font-bold uppercase tracking-[0.08em] transition-[filter] active:scale-[0.99]',
        size === 'sm' ? 'min-h-[44px] rounded-lg px-3 py-2.5 text-[11px]' : 'min-h-[40px] rounded-xl px-4 py-2.5 text-[11px]',
        className,
      )}
    >
      {t('coa.openFullCoa')}
      <ExternalLink size={size === 'sm' ? 12 : 13} />
    </a>
  );
}

function MetaItem({
  label,
  value,
  highlight = false,
  compact = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="min-w-0">
      <span
        className={cn(
          'mb-0.5 block font-semibold uppercase tracking-[0.1em] text-[#8b93a8]',
          compact ? 'text-[8px]' : 'text-[8px]',
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          'block truncate font-mono font-semibold tracking-[0.04em] text-[#F4F6FA]',
          highlight ? 'text-sm font-bold' : compact ? 'text-[11px]' : 'text-[11px]',
        )}
      >
        {value}
      </span>
    </div>
  );
}
