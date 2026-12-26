import { X, Plus, Minus, ShoppingBag, Truck, Gift, Droplets, Tag, Award } from 'lucide-react';
import ProductImage from '@/components/ProductImage';
import { useCart } from '@/context/CartContext';
import { resolveCartItemImageUrl } from '@/lib/product-images';
import { useEffect, useState } from 'react';
import { formatDosageLabel, getDefaultStorefrontDosage } from '@/products';
import { loadEssentialProductsFromSupabase } from '@/lib/supabase-db';
import { getSiteSetting, DEFAULT_DISCOUNT_SETTINGS } from '@/lib/settings';
import { getStorefrontPrice, getListPriceDiscountPercent } from '@/utils/pricing';
import { useCurrency } from '@/context/CurrencyContext';
import { useLanguage } from '@/context/LanguageContext';
import { trackAddToCart } from '@/lib/analytics';

export default function CartDrawer() {
  const {
    items,
    addItem,
    removeItem,
    updateQuantity,
    totalItems,
    isCartOpen,
    setIsCartOpen,
    freeGiftAdded,
    blackMonthActive,
  } = useCart();
  const { format, convert, symbol, currency } = useCurrency();
  const { t } = useLanguage();

  type SuggestedItem = {
    productId: string;
    name: string;
    description?: string;
    image: string;
    dosage: number | string;
    inStock: boolean;
    originalPrice: number;
    unitPrice: number; // price for quantity=1 (already discounted)
    discountEnabled: boolean;
    discountPercentage: number;
    savings: number;
  };

  const [suggestedItems, setSuggestedItems] = useState<SuggestedItem[]>([]);

  const freeShippingThreshold = 250;
  const freeGiftThreshold = 300;
  
  const paidItems = items.filter(item => !item.isFree);
  const paidTotal = paidItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  // Calculate points to be earned (1 point per £1 on subtotal)
  const pointsToEarn = Math.floor(paidTotal);
  
  // Calculate total savings using originalPrice stored on each CartItem
  const totalSavings = paidItems.reduce((sum, item) => {
    if (item.originalPrice && item.originalPrice > item.price) {
      return sum + (item.originalPrice - item.price) * item.quantity;
    }
    return sum;
  }, 0);
  
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - paidTotal);
  const remainingForFreeGift = Math.max(0, freeGiftThreshold - paidTotal);

  const paidProductIdsInCart = new Set(
    items.filter((item) => !item.isFree).map((item) => item.productId),
  );
  const suggestedToShow = suggestedItems.filter((s) => !paidProductIdsInCart.has(s.productId));

  const handleAddSuggested = (product: SuggestedItem) => {
    if (!product.inStock) return;
    addItem({
      productId: product.productId,
      name: product.name,
      dosage: product.dosage,
      basePrice: product.originalPrice,
      price: product.unitPrice,
      originalPrice: product.originalPrice,
      quantity: 1,
      image: product.image,
    });
    trackAddToCart({
      currency,
      itemId: product.productId,
      itemName: product.name,
      priceGbp: product.unitPrice,
      quantity: 1,
      itemVariant: String(product.dosage),
    });
  };

  useEffect(() => {
    if (!isCartOpen) return;

    let cancelled = false;

    const loadSuggested = async () => {
      try {
        const [discountSettings, essentials] = await Promise.all([
          getSiteSetting('discount_settings', DEFAULT_DISCOUNT_SETTINGS),
          loadEssentialProductsFromSupabase(),
        ]);

        if (cancelled) return;

        const discountEnabled = discountSettings.discount_enabled ?? true;
        const discountPercentage = discountSettings.discount_percentage ?? 20;

        const list: SuggestedItem[] = [];
        for (const product of essentials) {
          if (!product.dosages?.length) continue;
          const dosage = getDefaultStorefrontDosage(product);
          if (!dosage) continue;
          const unitPrice = getStorefrontPrice(dosage.originalPrice, discountEnabled, discountPercentage);
          const savings = Math.max(0, Math.round((dosage.originalPrice - unitPrice) * 100) / 100);
          list.push({
            productId: product.id,
            name: product.name,
            description: product.description,
            image: product.image,
            dosage: formatDosageLabel(dosage.mg, dosage.unit),
            inStock: dosage.inStock,
            originalPrice: dosage.originalPrice,
            unitPrice,
            discountEnabled,
            discountPercentage,
            savings,
          });
        }

        setSuggestedItems(list);
      } catch (e) {
        console.error('Failed to load suggested products:', e);
        if (!cancelled) setSuggestedItems([]);
      }
    };

    loadSuggested();
    return () => {
      cancelled = true;
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer - More compact on mobile */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-[#0D1117] border-l border-[rgba(244,246,250,0.08)] z-50 flex flex-col">
        {/* Header - Compact */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-[rgba(244,246,250,0.08)]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF72A7]" />
            <h2 className="text-sm sm:text-base font-semibold text-[#F4F6FA]">{t('cart.title')}</h2>
            <span className="px-1.5 py-0.5 rounded-full bg-[rgba(255,114,167,0.15)] text-[#FF72A7] text-[10px] sm:text-xs font-medium">
              {totalItems}
            </span>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1 sm:p-1.5 rounded-full hover:bg-[rgba(244,246,250,0.08)] transition-colors"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5 text-[#A9B3C7]" />
          </button>
        </div>

        {blackMonthActive && (
          <div className="px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-[rgba(255,114,167,0.12)] via-[rgba(139,92,246,0.12)] to-[rgba(236,72,153,0.12)] border-b border-[rgba(236,72,153,0.3)]">
            <div className="flex items-center gap-1.5">
              <Gift className="w-3 h-3 sm:w-4 sm:h-4 text-[#EC4899]" />
              <span className="text-[10px] sm:text-xs text-[#F4F6FA] font-medium">
                {t('promo.cartBanner')}
              </span>
            </div>
          </div>
        )}

        {/* Free Gift Banner - Compact */}
        {freeGiftAdded && (
          <div className="px-3 py-1.5 sm:px-4 sm:py-2 bg-[rgba(139,92,246,0.1)] border-b border-[rgba(139,92,246,0.2)]">
            <div className="flex items-center gap-1.5">
              <Gift className="w-3 h-3 sm:w-4 sm:h-4 text-[#8B5CF6]" />
              <span className="text-[10px] sm:text-xs text-[#8B5CF6] font-medium">
                {t('cart.freeGiftAdded')}
              </span>
            </div>
          </div>
        )}

        {/* Progress Section - Compact */}
        <div className="px-3 py-2 sm:px-4 sm:py-3 bg-[rgba(7,10,18,0.5)] border-b border-[rgba(244,246,250,0.08)] space-y-2 sm:space-y-3">
          {/* Free Shipping Progress */}
          <div>
            <div className="flex items-center justify-between mb-0.5 sm:mb-1">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <Truck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FF72A7]" />
                {remainingForFreeShipping > 0 ? (
                  <span className="text-[10px] sm:text-xs text-[#A9B3C7]">
                    {t('cart.addForFreeShipping', {
                      amount: `${symbol}${convert(remainingForFreeShipping).toFixed(0)}`,
                    })}
                  </span>
                ) : (
                  <span className="text-[10px] sm:text-xs text-[#FF72A7] font-medium">
                    {t('cart.freeShippingUnlocked')}
                  </span>
                )}
              </div>
              <span className="text-[9px] sm:text-[10px] text-[#A9B3C7]">
                {t('cart.progressAmount', {
                  current: `${symbol}${convert(paidTotal).toFixed(0)}`,
                  target: `${symbol}${convert(freeShippingThreshold).toFixed(0)}`,
                })}
              </span>
            </div>
            <div className="h-1 sm:h-1.5 bg-[rgba(244,246,250,0.08)] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FF72A7] to-[#3B82F6] transition-all duration-500"
                style={{ width: `${Math.min(100, (paidTotal / freeShippingThreshold) * 100)}%` }}
              />
            </div>
          </div>

          {/* Free Gift Progress */}
          <div>
            <div className="flex items-center justify-between mb-0.5 sm:mb-1">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <Droplets className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#8B5CF6]" />
                {remainingForFreeGift > 0 ? (
                  <span className="text-[10px] sm:text-xs text-[#A9B3C7]">
                    {t('cart.addForFreeGift', {
                      amount: `${symbol}${convert(remainingForFreeGift).toFixed(0)}`,
                    })}
                  </span>
                ) : (
                  <span className="text-[10px] sm:text-xs text-[#8B5CF6] font-medium">
                    {t('cart.freeGiftUnlocked')}
                  </span>
                )}
              </div>
              <span className="text-[9px] sm:text-[10px] text-[#A9B3C7]">
                {t('cart.progressAmount', {
                  current: `${symbol}${convert(paidTotal).toFixed(0)}`,
                  target: `${symbol}${convert(freeGiftThreshold).toFixed(0)}`,
                })}
              </span>
            </div>
            <div className="h-1 sm:h-1.5 bg-[rgba(244,246,250,0.08)] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] transition-all duration-500"
                style={{ width: `${Math.min(100, (paidTotal / freeGiftThreshold) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Cart Items - Compact */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-4 sm:p-6">
              <ShoppingBag className="w-10 h-10 sm:w-12 sm:h-12 text-[rgba(244,246,250,0.2)] mb-2 sm:mb-3" />
              <p className="text-[#A9B3C7] text-sm mb-0.5">{t('cart.emptyTitle')}</p>
              <p className="text-[10px] sm:text-xs text-[rgba(169,179,199,0.6)]">
                {t('cart.emptySubtitle')}
              </p>
            </div>
          ) : (
            <div className="p-2 sm:p-3 space-y-1.5 sm:space-y-2">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.dosage}-${item.isPreorder ? 'pre' : 'std'}-${item.isPromoFree ? 'promo' : item.isFree ? 'gift' : 'paid'}`}
                  className={`flex gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-lg border ${
                    item.isPromoFree
                      ? 'bg-[rgba(236,72,153,0.08)] border-[rgba(236,72,153,0.35)]'
                      : item.isFree
                        ? 'bg-[rgba(139,92,246,0.1)] border-[rgba(139,92,246,0.3)]'
                        : 'bg-[rgba(17,24,39,0.6)] border-[rgba(244,246,250,0.08)]'
                  }`}
                >
                  <ProductImage
                    src={resolveCartItemImageUrl(item.image, item.productId)}
                    slug={item.isFree && !item.isPromoFree ? 'bac-water' : item.productId}
                    size="card"
                    alt={item.name} cantidad={item.dosage}
                    width={48}
                    height={48}
                    className="w-10 h-10 sm:w-12 sm:h-12 object-contain rounded bg-[rgba(7,10,18,0.5)] flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <h3 className="font-medium text-[#F4F6FA] text-xs sm:text-sm truncate">{item.name}</h3>
                      {item.isFree && (
                        <span className="px-1 py-0.5 rounded-full bg-[#8B5CF6] text-white text-[8px] sm:text-[10px] font-bold flex-shrink-0">
                          {t('cart.badgeFree')}
                        </span>
                      )}
                      {item.isPreorder && !item.isFree && (
                        <span className="px-1 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[8px] sm:text-[10px] font-bold flex-shrink-0">
                          {t('cart.badgePreorder')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-[9px] sm:text-[10px] text-[#A9B3C7]">{item.dosage}</p>
                      {(() => {
                        if (item.isFree || item.quantity <= 1) return null;
                        const list = item.originalPrice ?? item.basePrice ?? 0;
                        const pct = getListPriceDiscountPercent(list, item.price);
                        if (pct <= 0) return null;
                        return (
                          <span className="px-1 py-0.5 rounded bg-[rgba(34,197,94,0.15)] text-[#22C55E] text-[7px] sm:text-[8px] font-bold">
                            {t('cart.percentOff', { percent: pct })}
                          </span>
                        );
                      })()}
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      {!item.isFree ? (
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          <button
                            onClick={() =>
                              updateQuantity(item.productId, item.dosage, item.quantity - 1)
                            }
                            className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[rgba(244,246,250,0.08)] flex items-center justify-center hover:bg-[rgba(244,246,250,0.15)] transition-colors"
                          >
                            <Minus className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-[#F4F6FA]" />
                          </button>
                          <span className="text-[10px] sm:text-xs font-medium text-[#F4F6FA] w-3 sm:w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => {
                              updateQuantity(item.productId, item.dosage, item.quantity + 1);
                              trackAddToCart({
                                currency,
                                itemId: item.productId,
                                itemName: item.name,
                                priceGbp: item.price,
                                quantity: 1,
                                itemVariant: String(item.dosage),
                              });
                            }}
                            className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[rgba(244,246,250,0.08)] flex items-center justify-center hover:bg-[rgba(244,246,250,0.15)] transition-colors"
                          >
                            <Plus className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-[#F4F6FA]" />
                          </button>
                        </div>
                      ) : item.isPromoFree ? (
                        <span className="text-[9px] sm:text-[10px] text-[#EC4899] font-medium">
                          {t('promo.freeLine')} · x{item.quantity}
                        </span>
                      ) : (
                        <span className="text-[9px] sm:text-[10px] text-[#8B5CF6]">{t('cart.giftItem')}</span>
                      )}
                      <span className={`text-[10px] sm:text-xs font-medium ${item.isFree ? 'text-[#8B5CF6]' : 'text-[#FF72A7]'}`}>
                        {item.isFree ? t('cart.badgeFree') : format(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                  {!item.isFree && (
                    <button
                      onClick={() => removeItem(item.productId, item.dosage)}
                      className="p-0.5 sm:p-1 h-fit rounded-full hover:bg-[rgba(244,246,250,0.08)] transition-colors flex-shrink-0"
                    >
                      <X className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#A9B3C7]" />
                    </button>
                  )}
                </div>
              ))}

              {/* Suggested: all Essentials category products from Supabase (one query) */}
              {items.length > 0 && suggestedToShow.length > 0 && (
                <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-[rgba(244,246,250,0.08)]">
                  <p className="text-[10px] sm:text-xs text-[#A9B3C7] mb-2">{t('cart.suggestedHeading')}</p>
                  <div className="space-y-1.5 sm:space-y-2">
                    {suggestedToShow.map((s) => (
                      <div
                        key={s.productId}
                        className="flex items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-lg bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]"
                      >
                        <ProductImage
                          src={resolveCartItemImageUrl(s.image, s.productId)}
                          slug={s.productId}
                          size="card"
                          alt={s.name}
                          width={40}
                          height={40}
                          className="w-8 h-8 sm:w-10 sm:h-10 object-contain rounded bg-[rgba(7,10,18,0.5)]"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-[#F4F6FA] truncate">{s.name}</p>
                          <p className="text-[9px] sm:text-[10px] text-[#A9B3C7] truncate">{s.dosage}</p>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="flex flex-col items-end leading-tight">
                            {s.discountEnabled && s.savings > 0 ? (
                              <span className="text-[9px] sm:text-[10px] text-[#A9B3C7] line-through">
                                {format(s.originalPrice)}
                              </span>
                            ) : null}
                            <span className="text-xs sm:text-sm font-medium text-[#FF72A7]">
                              {format(s.unitPrice)}
                            </span>
                            {s.discountEnabled && s.savings > 0 ? (
                              <span className="text-[9px] sm:text-[10px] text-[#22C55E] font-medium">
                                {t('cart.savePercentAmount', {
                                  percent: s.discountPercentage,
                                  amount: format(s.savings),
                                })}
                              </span>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleAddSuggested(s)}
                            disabled={!s.inStock}
                            className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center transition-colors ${
                              s.inStock
                                ? 'bg-[#FF72A7] hover:bg-[#25b89d]'
                                : 'bg-[rgba(169,179,199,0.3)] cursor-not-allowed'
                            }`}
                          >
                            <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#0C090E]" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer - Compact */}
        {items.length > 0 && (
          <div className="p-3 sm:p-4 border-t border-[rgba(244,246,250,0.08)] space-y-2 sm:space-y-3">
            {/* Savings Banner */}
            {totalSavings > 0 && (
              <div className="p-1.5 sm:p-2 rounded-lg bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.2)] flex items-center gap-1.5 sm:gap-2">
                <Tag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#22C55E]" />
                <span className="text-[10px] sm:text-xs text-[#22C55E] font-medium">
                  {t('cart.savingTotal', { amount: format(totalSavings) })}
                </span>
              </div>
            )}
            
            {/* Points Summary */}
            <div className="p-1.5 sm:p-2 rounded-lg bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.2)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <Award className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#8B5CF6]" />
                  <span className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('cart.pointsToEarn')}</span>
                </div>
                <span className="text-[10px] sm:text-xs font-bold text-[#8B5CF6]">
                  {t('cart.pointsValue', { points: pointsToEarn })}
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs sm:text-sm text-[#A9B3C7]">{t('cart.subtotal')}</span>
              <span className="text-base sm:text-lg font-semibold text-[#F4F6FA]">
                {format(paidTotal)}
              </span>
            </div>
            <a 
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="w-full py-2 sm:py-2.5 rounded-full bg-[#FF72A7] text-[#0C090E] font-medium text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-[#25b89d] transition-colors"
            >
              <span>{t('cart.checkout')}</span>
              <span className="opacity-80">{format(paidTotal)}</span>
            </a>
            <p className="text-[9px] sm:text-[10px] text-center text-[rgba(169,179,199,0.6)]">
              {t('cart.shippingTaxNote')}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
