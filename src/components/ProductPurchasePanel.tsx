import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  FileText,
  Gift,
  Plus,
  Star,
  Zap,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/products';
import { formatDosageLabel, getDefaultStorefrontDosage } from '@/products';
import {
  getStorefrontPrice,
  getStorefrontBundleUnitPrice,
  getStorefrontBundleTotal,
} from '@/utils/pricing';
import type { DiscountSettings } from '@/lib/settings';
import { openProductCoa } from '@/lib/coa-utils';
import { useCurrency } from '@/context/CurrencyContext';
import { useLanguage } from '@/context/LanguageContext';
import { trackAddToCart } from '@/lib/analytics';
import { isBacWaterItem } from '@/lib/blackMonth';

interface ProductPurchasePanelProps {
  product: Product;
  discountSettings?: Partial<DiscountSettings>;
  onDosageChange?: (dosage: NonNullable<ReturnType<typeof getDefaultStorefrontDosage>> | null) => void;
}

const NO_VOLUME_BUNDLE_PRODUCT_IDS = new Set<string>(['syringes-1ml-31g']);

function productExcludesVolumeBundle(productId: string, productName?: string | null): boolean {
  if (NO_VOLUME_BUNDLE_PRODUCT_IDS.has(productId)) return true;
  const id = productId.toLowerCase();
  if (id.includes('syringe')) return true;
  return (productName ?? '').toLowerCase().includes('syringe');
}

export default function ProductPurchasePanel({
  product,
  discountSettings = {},
  onDosageChange,
}: ProductPurchasePanelProps) {
  const dosageToNum = (d: { mg: number | string }) => {
    const n = typeof d?.mg === 'number' ? d.mg : parseFloat(String(d?.mg));
    return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY;
  };

  const dosages = [...(product.dosages ?? [])].sort((a, b) => dosageToNum(a) - dosageToNum(b));
  const defaultDosage = getDefaultStorefrontDosage(product);
  const [sel, setSel] = useState(defaultDosage);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [preorderAdding, setPreorderAdding] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const ddRef = useRef<HTMLDivElement>(null);
  const { addItem, blackMonthActive } = useCart();
  const { format: formatSelectedCurrency, currency } = useCurrency();
  const { t } = useLanguage();

  useEffect(() => {
    const next = getDefaultStorefrontDosage(product);
    setSel(next);
    setQty(1);
    onDosageChange?.(next ?? null);
  }, [product.id]);

  useEffect(() => {
    onDosageChange?.(sel ?? null);
  }, [sel, onDosageChange]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ddRef.current && !ddRef.current.contains(e.target as Node)) setDdOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!sel) return null;

  const anyIn = dosages.some((d) => d.inStock);
  const oos = !anyIn;
  const noVolBundle = productExcludesVolumeBundle(product.id, product.name);
  const dEn = discountSettings.discount_enabled ?? true;
  const dP = discountSettings.discount_percentage ?? 20;
  const b2 = discountSettings.buy2_percentage ?? 5;
  const b3 = discountSettings.buy3_percentage ?? 10;

  const unitPrice = getStorefrontPrice(sel.originalPrice, dEn, dP);
  const save = dEn && !noVolBundle ? sel.originalPrice - unitPrice : 0;

  const addToCart = (quantity = qty, preorder = false) => {
    if (!sel) return;
    if (!preorder && !sel.inStock) return;
    const dosageLabel = formatDosageLabel(sel.mg, sel.unit);
    const lineUnitPrice =
      quantity === 1
        ? unitPrice
        : quantity === 2
          ? getStorefrontBundleUnitPrice(sel.originalPrice, dEn, dP, b2)
          : getStorefrontBundleUnitPrice(sel.originalPrice, dEn, dP, b3);
    addItem({
      productId: product.id,
      name: product.name,
      dosage: dosageLabel,
      basePrice: sel.originalPrice,
      price: lineUnitPrice,
      originalPrice: sel.originalPrice,
      quantity,
      image: product.image ?? '',
      isPreorder: preorder || undefined,
    });
    trackAddToCart({
      currency,
      itemId: product.id,
      itemName: product.name,
      priceGbp: lineUnitPrice,
      quantity,
      itemVariant: dosageLabel,
    });
    if (preorder) {
      setPreorderAdding(true);
      setTimeout(() => setPreorderAdding(false), 1500);
    } else {
      setAdding(true);
      setTimeout(() => setAdding(false), 1500);
    }
  };

  const tiers = [
    {
      q: 2,
      pct: b2,
      u: getStorefrontBundleUnitPrice(sel.originalPrice, dEn, dP, b2),
      total: getStorefrontBundleTotal(sel.originalPrice, 2, dEn, dP, b2),
    },
    {
      q: 3,
      pct: b3,
      u: getStorefrontBundleUnitPrice(sel.originalPrice, dEn, dP, b3),
      total: getStorefrontBundleTotal(sel.originalPrice, 3, dEn, dP, b3),
    },
  ];

  const showBundles = !noVolBundle && (product.bundlePricing?.length ?? 0) > 0;
  const coaUrl = product.coaUrl?.trim();

  const handleOpenCoa = () => {
    openProductCoa(coaUrl);
  };

  return (
    <div className="rounded-2xl border border-[rgba(244,246,250,0.08)] bg-[rgba(17,24,39,0.72)] p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#EF4444] mb-2">
            {t('product.researchUseOnly')}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold text-[#F4F6FA]">{product.name} Research Material</h1>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={12} fill="#F59E0B" color="#F59E0B" />
            ))}
          </div>
          <span className="text-xs text-[#A9B3C7]">({product.reviewCount})</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <span className={`inline-flex items-center gap-2 text-xs font-semibold ${sel.inStock ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
          <span className={`w-2 h-2 rounded-full ${sel.inStock ? 'bg-[#22C55E]' : 'bg-[#EF4444]'}`} />
          {sel.inStock ? t('product.inStock') : t('product.outOfStock')}
        </span>
        {coaUrl ? (
          <button
            type="button"
            onClick={handleOpenCoa}
            className="inline-flex items-center gap-1.5 text-xs text-[#A9B3C7] hover:text-[#FF72A7] transition-colors"
          >
            <FileText size={12} />
            {t('product.viewCoa')}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[rgba(251,191,36,0.65)]">
            <Clock size={12} />
            {t('product.awaitingLabResults')}
          </span>
        )}
      </div>

      <div className="mb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A9B3C7] mb-2">{t('product.size')}</p>
        <div className="hidden md:flex flex-wrap gap-2">
          {dosages.map((d) => {
            const active = String(sel.mg) === String(d.mg) && (sel.unit ?? 'MG') === (d.unit ?? 'MG');
            return (
              <button
                key={`${d.mg}-${d.unit ?? 'MG'}`}
                type="button"
                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                  active
                    ? 'border-[rgba(255,114,167,0.45)] bg-[rgba(255,114,167,0.12)] text-[#5EEAD4]'
                    : 'border-[rgba(244,246,250,0.08)] bg-[rgba(255,255,255,0.02)] text-[#A9B3C7] hover:border-[rgba(255,114,167,0.25)]'
                } ${!d.inStock ? 'opacity-70' : ''}`}
                onClick={() => setSel(d)}
              >
                {formatDosageLabel(d.mg, d.unit)}
              </button>
            );
          })}
        </div>

        <div className="md:hidden relative" ref={ddRef}>
          <button
            type="button"
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-[rgba(244,246,250,0.08)] bg-[rgba(255,255,255,0.03)] text-[#F4F6FA]"
            onClick={() => setDdOpen((v) => !v)}
          >
            <span>{formatDosageLabel(sel.mg, sel.unit)}</span>
            <ChevronDown size={14} className={`transition-transform ${ddOpen ? 'rotate-180' : ''}`} />
          </button>
          {ddOpen && (
            <div className="absolute z-20 top-full left-0 right-0 mt-2 rounded-xl border border-[rgba(244,246,250,0.1)] bg-[#0C1018] overflow-hidden shadow-xl">
              {dosages.map((d) => {
                const active = String(sel.mg) === String(d.mg) && (sel.unit ?? 'MG') === (d.unit ?? 'MG');
                return (
                  <button
                    key={`${d.mg}-${d.unit ?? 'MG'}-mobile`}
                    type="button"
                    className={`w-full flex items-center justify-between px-4 py-3 text-sm ${active ? 'bg-[rgba(255,114,167,0.08)] text-[#FF72A7]' : 'text-[#F4F6FA]'}`}
                    onClick={() => {
                      setSel(d);
                      setDdOpen(false);
                    }}
                  >
                    <span>{formatDosageLabel(d.mg, d.unit)}</span>
                    <span className={d.inStock ? 'text-[#22C55E]' : 'text-[#EF4444]'}>
                      {d.inStock ? t('product.inStock') : t('product.outOfStock')}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mb-5">
        <div className="flex items-end gap-3 flex-wrap">
          {dEn && !noVolBundle && (
            <span className="text-sm text-[#A9B3C7] line-through">{formatSelectedCurrency(sel.originalPrice)}</span>
          )}
          <span className="text-3xl font-bold text-[#FF72A7]">{formatSelectedCurrency(unitPrice)}</span>
          {save > 0 && (
            <span className="text-xs font-semibold text-[#34D399] px-2 py-1 rounded-md bg-[rgba(52,211,153,0.1)]">
              {t('product.percentOff', { percent: dP })}
            </span>
          )}
        </div>
        <p className="text-xs text-[#A9B3C7] mt-1">
          {t('product.perVial', { dosage: formatDosageLabel(sel.mg, sel.unit) })}
        </p>
      </div>

      {blackMonthActive && !isBacWaterItem({ productId: product.id, name: product.name }) && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-[rgba(236,72,153,0.35)] bg-gradient-to-r from-[rgba(255,114,167,0.08)] via-[rgba(139,92,246,0.08)] to-[rgba(236,72,153,0.08)] px-4 py-3">
          <Gift size={16} className="mt-0.5 shrink-0 text-[#EC4899]" />
          <p className="text-xs text-[#F4F6FA]">{t('promo.productNote')}</p>
        </div>
      )}

      {showBundles && (
        <div className="mb-5 rounded-xl border border-[rgba(139,92,246,0.15)] bg-[rgba(139,92,246,0.05)] overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-[rgba(139,92,246,0.1)] text-[11px] font-bold uppercase tracking-[0.12em] text-[#C4B5FD]">
            <Zap size={12} />
            {t('product.bundleAndSave')}
          </div>
          <div className="p-2 space-y-1">
            {tiers.map((tier) => (
              <button
                key={tier.q}
                type="button"
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[rgba(139,92,246,0.08)] transition-colors text-left"
                onClick={() => addToCart(tier.q, !sel.inStock)}
              >
                <span className="text-sm text-[#F4F6FA]">{t('product.buyQuantity', { quantity: tier.q })}</span>
                <div className="text-right">
                  <div className="text-sm font-semibold text-[#F4F6FA]">{formatSelectedCurrency(tier.total)}</div>
                  <div className="text-[11px] text-[#A9B3C7]">
                    {t('product.perEach', { price: formatSelectedCurrency(tier.u) })} · {t('product.bundleExtraOff', { percent: tier.pct })}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center rounded-xl border border-[rgba(244,246,250,0.08)] overflow-hidden">
          <button
            type="button"
            className="px-3 py-2 text-[#F4F6FA] hover:bg-[rgba(255,255,255,0.04)]"
            onClick={() => setQty((v) => Math.max(1, v - 1))}
          >
            −
          </button>
          <span className="px-4 py-2 text-sm font-semibold text-[#F4F6FA] min-w-[3rem] text-center">{qty}</span>
          <button
            type="button"
            className="px-3 py-2 text-[#F4F6FA] hover:bg-[rgba(255,255,255,0.04)]"
            onClick={() => setQty((v) => v + 1)}
          >
            +
          </button>
        </div>
      </div>

      {oos ? (
        <button
          type="button"
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold bg-[rgba(251,191,36,0.15)] text-[#FDE68A] border border-[rgba(251,191,36,0.35)]"
          onClick={() => addToCart(qty, true)}
          disabled={preorderAdding}
        >
          {preorderAdding ? <><Check size={16} /> {t('product.addedToCart')}</> : <><Clock size={16} /> {t('product.preorder')}</>}
        </button>
      ) : sel.inStock ? (
        <button
          type="button"
          className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold bg-[#0B1220] text-[#F4F6FA] border border-[rgba(139,92,246,0.38)] hover:bg-[rgba(139,92,246,0.16)] hover:border-[rgba(139,92,246,0.58)] hover:shadow-[0_16px_48px_-20px_rgba(139,92,246,0.7)] active:translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:bg-[#0B1220] disabled:hover:border-[rgba(139,92,246,0.28)]"
          onClick={() => addToCart(qty)}
          disabled={adding}
        >
          {adding ? <><Check size={16} /> {t('product.added')}</> : <><Plus size={16} /> {t('product.addToCart')}</>}
        </button>
      ) : (
        <button
          type="button"
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold bg-[rgba(251,191,36,0.15)] text-[#FDE68A] border border-[rgba(251,191,36,0.35)]"
          onClick={() => addToCart(qty, true)}
          disabled={preorderAdding}
        >
          {preorderAdding ? <><Check size={16} /> {t('product.addedToCart')}</> : <><Clock size={16} /> {t('product.preorderThisSize')}</>}
        </button>
      )}

      {coaUrl ? (
        <button
          type="button"
          onClick={handleOpenCoa}
          className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold border border-[rgba(255,114,167,0.25)] bg-[rgba(255,114,167,0.06)] text-[#FF72A7] hover:bg-[rgba(255,114,167,0.12)] transition-colors"
        >
          <FileText size={16} />
          {t('product.viewCertificateOfAnalysis')}
        </button>
      ) : (
        <div className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-[rgba(251,191,36,0.2)] bg-[rgba(251,191,36,0.06)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[rgba(251,191,36,0.75)]">
          <Clock size={16} />
          {t('product.awaitingLabResults')}
        </div>
      )}
    </div>
  );
}
