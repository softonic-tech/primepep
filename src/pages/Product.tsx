import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Beaker, Clock, FileText, Shield } from 'lucide-react';
import ProductPurchasePanel from '@/components/ProductPurchasePanel';
import ProductImage from '@/components/ProductImage';
import { productImageUrl, hasLocalProductImage } from '@/lib/product-images';
import StorefrontLayout from '@/components/StorefrontLayout';
import { SEO } from '@/components/SEO';
import { Skeleton } from '@/components/ui/skeleton';
import type { Product } from '@/products';
import { getProductBySlug, loadProductsFromSupabase } from '@/lib/supabase-db';
import { getSiteSetting, DEFAULT_DISCOUNT_SETTINGS, type DiscountSettings } from '@/lib/settings';
import {
  getTechnicalPropertyRows,
  isStepByStepSection,
  parseLabPreparationSections,
  parseLabPreparationSteps,
} from '@/lib/product-detail-content';
import { getPeptidexProductDetail } from '@/lib/peptidex-product-details';
import { openProductCoa } from '@/lib/coa-utils';
import LanguageDropdown from '@/components/LanguageDropdown';
import { useLanguage } from '@/context/LanguageContext';
import { useCurrency } from '@/context/CurrencyContext';
import { trackViewItem } from '@/lib/analytics';
import { formatDosageLabel, getDefaultStorefrontDosage } from '@/products';
import { getStorefrontPrice } from '@/utils/pricing';
import { canonicalUrl, productSeoFromSlug, SEO_SITE_URL } from '@/lib/seo-pages';

type DetailTab = 'description' | 'technical' | 'lab';

export default function ProductPage() {
  const navigate = useNavigate();
  const params = useParams();
  const { t } = useLanguage();
  const { currency } = useCurrency();
  const slug = params.slug;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [discountSettings, setDiscountSettings] = useState<DiscountSettings>(DEFAULT_DISCOUNT_SETTINGS);
  const [activeTab, setActiveTab] = useState<DetailTab>('description');
  const [imgOk, setImgOk] = useState(false);
  const [imgFallbackSrc, setImgFallbackSrc] = useState<string | null>(null);
  const [selectedDosage, setSelectedDosage] = useState<ReturnType<typeof getDefaultStorefrontDosage> | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  useEffect(() => {
    setImgOk(false);
    setImgFallbackSrc(null);
  }, [product?.id, product?.image]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    const dosage = getDefaultStorefrontDosage(product);
    if (!dosage) return;
    const unitPrice = getStorefrontPrice(dosage.originalPrice, discountSettings.discount_enabled, discountSettings.discount_percentage);
    trackViewItem({
      currency,
      itemId: product.id,
      itemName: product.name,
      priceGbp: unitPrice,
      itemVariant: formatDosageLabel(dosage.mg, dosage.unit),
    });
  }, [product?.id, currency, discountSettings.discount_enabled, discountSettings.discount_percentage]);

  useEffect(() => {
    let cancelled = false;
    if (!slug) {
      setLoading(false);
      setError(t('product.error.missingSlug'));
      return;
    }

    setLoading(true);
    setError(null);

    Promise.all([
      getProductBySlug(slug),
      getSiteSetting('discount_settings', DEFAULT_DISCOUNT_SETTINGS),
    ])
      .then(([p, discount]) => {
        if (cancelled) return;
        if (!p) {
          setProduct(null);
          setError(t('product.error.notFound'));
          return;
        }
        setProduct(p);
        setSelectedDosage(getDefaultStorefrontDosage(p));
        setDiscountSettings(discount);
      })
      .catch((e) => {
        console.error('Product load failed:', e);
        if (!cancelled) setError(t('product.error.loadFailed'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, t]);

  useEffect(() => {
    let cancelled = false;
    loadProductsFromSupabase()
      .then((items) => {
        if (cancelled || !product) return;
        setRelatedProducts(items.filter((item) => item.id !== product.id).slice(0, 4));
      })
      .catch(() => {
        if (!cancelled) setRelatedProducts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [product]);

  const seo = useMemo(() => {
    if (!product) return null;
    return productSeoFromSlug(product.id, product.name);
  }, [product]);

  const productJsonLd = useMemo(() => {
    if (!product || !seo) return undefined;
    const dosage = selectedDosage ?? getDefaultStorefrontDosage(product);
    const price = dosage
      ? getStorefrontPrice(dosage.originalPrice, discountSettings.discount_enabled, discountSettings.discount_percentage)
      : undefined;
    const availability = dosage?.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
    const url = canonicalUrl(`/product/${product.id}`);
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: seo.description,
        sku: product.id,
        image: `${SEO_SITE_URL}/product-images/opt/${product.id}-card.webp`,
        brand: { '@type': 'Brand', name: 'PRIMEPEP' },
        offers: price != null ? {
          '@type': 'Offer',
          url,
          priceCurrency: 'GBP',
          price: price.toFixed(2),
          availability,
          itemCondition: 'https://schema.org/NewCondition',
        } : undefined,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SEO_SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Catalogue', item: `${SEO_SITE_URL}/shop` },
          { '@type': 'ListItem', position: 3, name: product.name, item: url },
        ],
      },
    ];
  }, [product, seo, selectedDosage, discountSettings.discount_enabled, discountSettings.discount_percentage]);

  const peptidexDetail = useMemo(
    () => (product ? getPeptidexProductDetail(product.id) : undefined),
    [product],
  );

  const technicalRows = useMemo(() => {
    if (!product) return [];
    const rows = peptidexDetail?.technicalProperties?.length
      ? peptidexDetail.technicalProperties
      : getTechnicalPropertyRows(product);
    const dosage = selectedDosage ?? getDefaultStorefrontDosage(product);
    if (!dosage) return rows;
    const sizeLabel = formatDosageLabel(dosage.mg, dosage.unit);
    const mapped = rows.map((row) => {
      const label = row.label.toLowerCase();
      if (label.includes('vial size') || label === 'size') return { ...row, value: sizeLabel };
      if (label === 'compound' && product.id === 'ghk-cu') return { ...row, value: `GHK-Cu (${sizeLabel})` };
      return row;
    });
    if (!mapped.some((row) => /vial size|^size$/i.test(row.label))) {
      mapped.push({ label: 'Vial Size', value: sizeLabel });
    }
    return mapped;
  }, [product, peptidexDetail, selectedDosage]);

  const labSections = useMemo(
    () => (product?.labPreparation ? parseLabPreparationSections(product.labPreparation) : []),
    [product?.labPreparation],
  );

  const coaUrl = product?.coaUrl?.trim();

  const tabs: Array<{ id: DetailTab; label: string }> = [
    { id: 'description', label: t('product.tab.description') },
    { id: 'technical', label: t('product.tab.technical') },
    { id: 'lab', label: t('product.tab.lab') },
  ];

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate('/shop');
  };

  if (loading) {
    return (
      <StorefrontLayout>
        <main className="min-h-screen pt-24 pb-16" style={{ background: '#0C090E' }}>
          <div className="max-w-6xl mx-auto px-6">
            <Skeleton className="h-4 w-24 rounded mb-8" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Skeleton className="aspect-square rounded-2xl" />
              <div className="space-y-4">
                <Skeleton className="h-10 w-2/3 rounded" />
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            </div>
          </div>
        </main>
      </StorefrontLayout>
    );
  }

  if (!product || error) {
    return (
      <StorefrontLayout>
        <SEO
          title="Page Not Found | PRIMEPEP"
          description="The requested PRIMEPEP page could not be found."
          noIndex
        />
        <div className="min-h-screen flex flex-col items-center justify-center px-6 pt-24" style={{ background: '#0C090E' }}>
          <p className="text-[#EF4444] text-sm mb-4">{error || t('product.error.notFound')}</p>
          <button
            className="px-4 py-2 rounded-xl bg-[#FF72A7] text-white hover:bg-[#25b89d]"
            type="button"
            onClick={() => navigate('/shop')}
          >
            {t('product.backToShop')}
          </button>
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      {seo && (
        <SEO
          title={seo.title}
          description={seo.description}
          path={seo.path}
          jsonLd={productJsonLd}
        />
      )}

      <main className="min-h-screen pt-24 pb-16" style={{ background: '#0C090E' }}>
        <div className="max-w-6xl mx-auto px-6">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-[#A9B3C7]">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-[#F4F6FA]">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/shop" className="hover:text-[#F4F6FA]">Catalogue</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-[#F4F6FA]">{product.name}</li>
            </ol>
          </nav>

          <div className="mb-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 rounded-lg border border-[rgba(244,246,250,0.1)] bg-[rgba(17,24,39,0.45)] px-3 py-2 text-sm font-medium text-[#A9B3C7] transition-colors hover:border-[rgba(255,114,167,0.25)] hover:text-[#F4F6FA]"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('product.back')}
            </button>
            <span className="text-sm font-semibold text-[#F4F6FA]">{product.name}</span>
            <div className="ml-auto">
              <LanguageDropdown variant="inline" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start mb-12">
            <div className="rounded-2xl border border-[rgba(244,246,250,0.08)] bg-[rgba(17,24,39,0.55)] overflow-hidden">
              <div className="aspect-square flex items-center justify-center p-8 bg-[#08080B]">
                {imgFallbackSrc ? (
                  <img
                    src={imgFallbackSrc}
                    alt={product.name}
                    width={560}
                    height={560}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <ProductImage
                    src={product.image}
                    slug={product.id}
                    size="hero-center"
                    priority
                    alt={product.name}
                    width={560}
                    height={560}
                    className={`max-h-full max-w-full object-contain transition-opacity duration-300 ${imgOk ? 'opacity-100' : 'opacity-0'}`}
                    onLoad={() => setImgOk(true)}
                    onError={() => {
                      if (hasLocalProductImage(product.id)) {
                        setImgFallbackSrc(productImageUrl(product.id));
                      } else {
                        setImgOk(true);
                      }
                    }}
                  />
                )}
              </div>
            </div>

            <ProductPurchasePanel
              product={product}
              discountSettings={discountSettings}
              onDosageChange={setSelectedDosage}
            />
          </div>

          <section className="rounded-2xl border border-[rgba(244,246,250,0.08)] bg-[rgba(17,24,39,0.55)] overflow-hidden">
            <div className="grid grid-cols-3 border-b border-[rgba(244,246,250,0.08)]">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-w-0 px-2 py-3 text-center text-[11px] font-semibold leading-tight transition-colors sm:px-5 sm:py-4 sm:text-sm ${
                    activeTab === tab.id
                      ? 'text-[#FF72A7] border-b-2 border-[#FF72A7] bg-[rgba(255,114,167,0.05)]'
                      : 'text-[#A9B3C7] hover:text-[#F4F6FA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6 md:p-8">
              {activeTab === 'description' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-[#F4F6FA] mb-1">
                      {peptidexDetail?.overviewTitle ?? t('product.overviewTitle')}
                    </h2>
                    {peptidexDetail?.overviewSubtitle && (
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#FF72A7] mb-3">
                        {peptidexDetail.overviewSubtitle}
                      </p>
                    )}
                    <p className="text-sm leading-relaxed text-[#A9B3C7] whitespace-pre-wrap">
                      {product.longDescription || product.description}
                    </p>
                  </div>

                  {peptidexDetail?.keyFeatures && peptidexDetail.keyFeatures.length > 0 && (
                    <div>
                      {peptidexDetail.keyFeaturesTitle && (
                        <h3 className="text-sm font-semibold text-[#F4F6FA] mb-3">
                          {peptidexDetail.keyFeaturesTitle}
                        </h3>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {peptidexDetail.keyFeatures.map((feature) => (
                          <div
                            key={feature.title}
                            className="rounded-xl border border-[rgba(244,246,250,0.08)] bg-[rgba(17,24,39,0.45)] p-4"
                          >
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF72A7] mb-2">
                              {feature.title}
                            </h4>
                            <p className="text-xs leading-relaxed text-[#A9B3C7]">{feature.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl border border-[rgba(239,68,68,0.18)] bg-[rgba(239,68,68,0.06)] p-4">
                    <h3 className="text-sm font-semibold text-[#EF4444] mb-2">
                      {peptidexDetail?.researchNoticeTitle ?? t('product.researchNoticeTitle')}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#A9B3C7]">
                      {peptidexDetail?.researchNotice ?? t('product.researchNoticeDefault')}
                    </p>
                  </div>

                  {product.moreInfo?.trim() && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold text-[#F4F6FA]">{t('product.importantInfoTitle')}</h3>
                      <p className="text-xs leading-relaxed text-[#A9B3C7] whitespace-pre-wrap">{product.moreInfo}</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'technical' && (
                <div>
                  <h2 className="text-lg font-bold text-[#F4F6FA] mb-4">{t('product.propertiesTitle')}</h2>
                  <div className="rounded-xl border border-[rgba(244,246,250,0.08)] overflow-hidden">
                    {technicalRows.map((row, idx) => (
                      <div
                        key={row.label}
                        className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 px-4 py-3 text-sm ${
                          idx > 0 ? 'border-t border-[rgba(244,246,250,0.06)]' : ''
                        }`}
                      >
                        <span className="text-[#A9B3C7] shrink-0">{row.label}</span>
                        <span className="text-[#F4F6FA] sm:text-right break-words">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'lab' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Beaker size={18} className="text-[#FF72A7]" />
                    <h2 className="text-lg font-bold text-[#F4F6FA]">
                      {peptidexDetail?.labPreparationTitle ?? t('product.labPreparationTitle')}
                    </h2>
                  </div>

                  {labSections.length > 0 ? (
                    labSections.map((section) => {
                      const steps = isStepByStepSection(section.title)
                        ? parseLabPreparationSteps(section.body)
                        : [];

                      return (
                        <div key={section.title}>
                          <h3 className="text-sm font-semibold text-[#F4F6FA] mb-2">{section.title}</h3>
                          {steps.length > 0 ? (
                            <ol className="space-y-3">
                              {steps.map((step) => (
                                <li
                                  key={step.number}
                                  className="flex items-start gap-3 text-sm leading-relaxed text-[#A9B3C7]"
                                >
                                  <span className="shrink-0 min-w-[1.75rem] font-mono text-xs font-bold tabular-nums text-[#FF72A7] pt-0.5">
                                    {step.number}
                                  </span>
                                  <span className="min-w-0 flex-1">{step.text}</span>
                                </li>
                              ))}
                            </ol>
                          ) : (
                            <p className="text-sm leading-relaxed text-[#A9B3C7] whitespace-pre-wrap">
                              {section.body}
                            </p>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-sm text-[#A9B3C7]">{t('product.labPreparationEmpty')}</p>
                  )}
                </div>
              )}
            </div>
          </section>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-3">
            <InfoBadge icon={<Shield size={14} />} title={t('product.badge.labVerifiedTitle')} text={t('product.badge.labVerifiedText')} />
            {coaUrl ? (
              <button
                type="button"
                onClick={() => openProductCoa(coaUrl)}
                className="rounded-xl border border-[rgba(255,114,167,0.2)] bg-[rgba(255,114,167,0.06)] px-4 py-3 text-left hover:bg-[rgba(255,114,167,0.1)] transition-colors"
              >
                <div className="flex items-center gap-2 text-[#FF72A7] text-xs font-semibold mb-1">
                  <FileText size={14} />
                  {t('product.badge.coaTitle')}
                </div>
                <p className="text-xs text-[#A9B3C7]">
                  {t('product.badge.coaText')}
                </p>
              </button>
            ) : (
              <InfoBadge
                icon={<Clock size={14} />}
                title={t('product.badge.awaitingResultsTitle')}
                text={t('product.badge.awaitingResultsText')}
                variant="pending"
              />
            )}
            <InfoBadge icon={<AlertTriangle size={14} />} title={t('product.badge.researchOnlyTitle')} text={t('product.badge.researchOnlyText')} />
          </div>

          {relatedProducts.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg font-bold text-[#F4F6FA] mb-4">Related research materials</h2>
              <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {relatedProducts.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/product/${item.id}`}
                      className="block rounded-xl border border-[rgba(244,246,250,0.08)] bg-[rgba(17,24,39,0.45)] px-4 py-3 text-sm text-[#F4F6FA] hover:border-[rgba(255,114,167,0.3)]"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>

    </StorefrontLayout>
  );
}

function InfoBadge({
  icon,
  title,
  text,
  variant = 'default',
}: {
  icon: ReactNode;
  title: string;
  text: string;
  variant?: 'default' | 'pending';
}) {
  const isPending = variant === 'pending';
  return (
    <div
      className={`rounded-xl border px-4 py-3 ${
        isPending
          ? 'border-[rgba(251,191,36,0.2)] bg-[rgba(251,191,36,0.06)]'
          : 'border-[rgba(244,246,250,0.08)] bg-[rgba(17,24,39,0.45)]'
      }`}
    >
      <div
        className={`flex items-center gap-2 text-xs font-semibold mb-1 ${
          isPending ? 'text-[rgba(251,191,36,0.85)]' : 'text-[#FF72A7]'
        }`}
      >
        {icon}
        {title}
      </div>
      <p className="text-xs text-[#A9B3C7]">{text}</p>
    </div>
  );
}
