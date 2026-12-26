import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { 
  ArrowLeft, 
  Truck, 
  MapPin,
  Check,
  ShoppingBag,
  Award,
  Building2,
  Copy,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Gift,
  X,
  Lock,
  Tag,
} from 'lucide-react';
import ProductImage from '@/components/ProductImage';
import { useCart } from '@/context/CartContext';
import { resolveCartItemImageUrl } from '@/lib/product-images';
import { useRewards, REDEMPTION_TIERS } from '@/context/RewardsContext';
import { useAffiliate } from '@/context/AffiliateContext';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { CONFIG } from '@/lib/config';
import { getSiteSetting, DEFAULT_BANK_DETAILS, type BankDetails } from '@/lib/settings';
import { recordAffiliateOrder } from '@/lib/affiliates';
import { sendOrderConfirmation } from '@/lib/email';
import { generateOrderNumberForCheckout } from '@/lib/orderNumber';
import { copyTextToClipboard } from '@/lib/clipboard';
import { formatOrderNumberDisplay } from '@/utils/order-number';
import {
  createStripePaymentIntent,
  type CreateStripeSessionRequest,
} from '@/lib/stripe';
import { useCurrency } from '@/context/CurrencyContext';
import { useLanguage } from '@/context/LanguageContext';
import type { TranslationKey } from '@/context/LanguageContext';
import {
  composePersistedShippingState,
  getCheckoutCountryOptions,
  GB_NATIONS,
} from '@/lib/checkoutCountries';
import {
  flushStashedPurchase,
  stashPurchaseEvent,
  trackAddPaymentInfo,
  trackBeginCheckout,
  trackPurchase,
} from '@/lib/analytics';

interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: string;
}

const shippingMethodDefs = [
  { id: 'express', price: 15, nameKey: 'checkout.shippingExpress', descKey: 'checkout.shippingExpressDesc', daysKey: 'checkout.shippingExpressDays' },
  { id: 'standard', price: 10, nameKey: 'checkout.shippingStandard', descKey: 'checkout.shippingStandardDesc', daysKey: 'checkout.shippingStandardDays' },
] as const;

/** Native selects — solid dark bg + dark color-scheme so the open list matches the site. */
const checkoutSelectClasses =
  'w-full px-3 py-2 rounded-lg bg-[#0C090E] text-white text-xs border border-white/10 focus:border-[#FF72A7] outline-none scheme-dark [&>option]:bg-[#0C090E] [&>option]:text-white';

function formatShippingForEmail(a: {
  firstName: string;
  lastName: string;
  address: string;
  apartment: string;
  suburb: string;
  region: string;
  postcode: string;
  countryName: string;
  phone: string;
}): string {
  const name = [a.firstName, a.lastName].filter(Boolean).join(' ').trim();
  const locality = [a.suburb, a.region, a.postcode].filter(Boolean).join(', ').trim();
  return [name, a.address, a.apartment, locality, a.countryName || undefined, a.phone].filter(Boolean).join(', ');
}

const stripePromise = CONFIG.STRIPE_PUBLISHABLE_KEY
  ? loadStripe(CONFIG.STRIPE_PUBLISHABLE_KEY)
  : null;

function StripeElementsInline({
  amountLabel,
  onSuccess,
}: {
  amountLabel: string;
  onSuccess: () => Promise<void>;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { t } = useLanguage();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elementReady, setElementReady] = useState(false);

  const handlePay = async () => {
    if (!stripe || !elements || !elementReady) return;
    setPaying(true);
    setError(null);
    try {
      const { error: submitErr } = await elements.submit();
      if (submitErr) {
        setError(submitErr.message || t('checkout.cardLoading'));
        return;
      }
      const { error: confirmErr } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      });
      if (confirmErr) {
        setError(confirmErr.message || t('checkout.paymentFailed'));
        return;
      }
      await onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('checkout.paymentFailed'));
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-3">
      <h3 className="text-xs font-semibold text-white">{t('checkout.cardDetails')}</h3>
      <PaymentElement
        onReady={() => setElementReady(true)}
        options={{
          paymentMethodOrder: ['card'],
          wallets: { applePay: 'never', googlePay: 'never' },
        }}
      />
      {error && (
        <p className="text-[11px] text-red-400">{error}</p>
      )}
      <button
        type="button"
        onClick={handlePay}
        disabled={!stripe || !elements || !elementReady || paying}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF72A7] to-[#8B5CF6] text-white font-semibold text-sm disabled:opacity-50"
      >
        {paying ? t('checkout.processingPayment') : t('checkout.payNow', { amount: amountLabel })}
      </button>
    </div>
  );
}

function translateRedemptionReason(reason: string | undefined, t: (key: TranslationKey, vars?: Record<string, string | number>) => string) {
  if (!reason) return '';
  if (reason.includes('lifetime spend')) return t('checkout.redeemReasonLifetime');
  if (reason.includes('order subtotal')) return t('checkout.redeemReasonSubtotal');
  return reason;
}

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const { items, paidItemsTotal, clearCart, isLoading: cartLoading } = useCart();
  const hasPreorderItems = items.some((item) => !item.isFree && item.isPreorder);
  const beganCheckoutRef = useRef(false);
  const paymentInfoTrackedRef = useRef(false);
  const { balance, redeemPoints, canRedeemPoints } = useRewards();
  const { appliedCode, appliedPromotion, applyCode, clearCode } = useAffiliate();
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Affiliate code input state
  const [affiliateInput, setAffiliateInput] = useState('');
  const [affiliateLoading, setAffiliateLoading] = useState(false);
  const [affiliateError, setAffiliateError] = useState<string | null>(null);

  const [contactEmail, setContactEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState({
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    suburb: '',
    /** ISO 3166-1 alpha-2 */
    countryCode: '',
    /** UK nation when country is GB; state/province free text elsewhere */
    region: '',
    postcode: '',
    phone: '',
  });

  const countryOptions = useMemo(() => getCheckoutCountryOptions(), []);
  const resolvedCountryName = shippingAddress.countryCode
    ? countryOptions.find((c) => c.code === shippingAddress.countryCode)?.name ?? ''
    : '';
  const [selectedShipping, setSelectedShipping] = useState<string>('express');

  // Preorders always use standard shipping (no express).
  useEffect(() => {
    if (hasPreorderItems) {
      setSelectedShipping('standard');
    }
  }, [hasPreorderItems]);
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [ageVerified, setAgeVerified] = useState(false);

  // Redemption: selected tier held locally — points deducted ONLY on order submit
  const [selectedTier, setSelectedTier] = useState<typeof REDEMPTION_TIERS[0] | null>(null);
  const pointsDiscount = selectedTier?.value ?? 0;
  const redeemPointsAmount = selectedTier?.points ?? 0;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [orderTotal, setOrderTotal] = useState(0);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  /** Shown on success screen if Resend failed (order still saved). */
  const [orderEmailNotice, setOrderEmailNotice] = useState<string | null>(null);
  const [copyNotice, setCopyNotice] = useState<string | null>(null);

  const [bankDetails, setBankDetails] = useState<BankDetails>(DEFAULT_BANK_DETAILS);
  const { currency: selectedCurrency, symbol: ccySymbol, convert: toSelectedCurrency } = useCurrency();
  const { t } = useLanguage();
  const [elementsClientSecret, setElementsClientSecret] = useState<string | null>(null);

  const shippingMethods = useMemo<ShippingMethod[]>(() =>
    shippingMethodDefs.map((method) => ({
      id: method.id,
      price: method.price,
      name: t(method.nameKey as TranslationKey),
      description: t(method.descKey as TranslationKey),
      estimatedDays: t(method.daysKey as TranslationKey),
    })),
  [t]);

  // Get current user on mount
  useEffect(() => {
    const getUser = async () => {
      const user = await getCurrentUser();
      if (user) {
        setUserId(user.id);
        setIsLoggedIn(true);
        if (user.email) setContactEmail(user.email);
      }
    };
    getUser();
  }, []);

  // Load admin-editable bank details for the order confirmation page.
  useEffect(() => {
    let cancelled = false;
    const loadBankDetails = async () => {
      try {
        const data = await getSiteSetting<BankDetails>('bank_details', DEFAULT_BANK_DETAILS);
        if (!cancelled) setBankDetails(data);
      } catch (e) {
        // Keep fallback defaults if DB is unavailable.
        console.error('Failed to load bank_details:', e);
      }
    };
    loadBankDetails();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-apply affiliate code from URL/sessionStorage
  useEffect(() => {
    if (appliedCode) return;
    try {
      const saved = sessionStorage.getItem('primepep_affiliate_code');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.autoApply && parsed.code && !appliedCode) {
          applyCode(parsed.code);
        }
      }
    } catch (_) {}
  }, []);

  const affiliateDiscountPercent = appliedPromotion?.valid ? (appliedPromotion.discount_percent ?? 10) : 0;
  const affiliateDiscountAmount = appliedPromotion?.valid
    ? Math.round(paidItemsTotal * affiliateDiscountPercent) / 100
    : 0;

  const handleApplyAffiliate = async () => {
    if (!affiliateInput.trim()) return;
    setAffiliateLoading(true);
    setAffiliateError(null);

    // Fraud check: self-referral
    if (contactEmail && appliedPromotion?.promoter_id) {
      // Already applied — skip
    }

    const result = await applyCode(affiliateInput.trim());
    if (!result.valid) {
      setAffiliateError(result.error || t('checkout.invalidCode'));
    } else {
      setAffiliateInput('');
    }
    setAffiliateLoading(false);
  };

  const effectiveShippingId = hasPreorderItems ? 'standard' : selectedShipping;
  const shippingCost =
    paidItemsTotal >= CONFIG.SHIPPING.FREE_THRESHOLD
      ? 0
      : shippingMethods.find((m) => m.id === effectiveShippingId)?.price || 10;
  const checkoutShippingOptions = hasPreorderItems
    ? shippingMethods.filter((m) => m.id === 'standard')
    : shippingMethods;
  const finalTotal = paidItemsTotal + shippingCost - pointsDiscount - affiliateDiscountAmount;

  const handleSelectTier = (tier: typeof REDEMPTION_TIERS[0]) => {
    setSelectedTier(prev => prev?.points === tier.points ? null : tier);
  };

  const redemptionCheck = canRedeemPoints(paidItemsTotal);

  // Auto-apply a points redemption selected from Dashboard.
  useEffect(() => {
    if (!isLoggedIn || selectedTier) return;
    try {
      const saved = sessionStorage.getItem('primepep_pending_redemption');
      if (!saved) return;
      const parsed = JSON.parse(saved) as { points?: number };
      const matchedTier = REDEMPTION_TIERS.find((tier) => tier.points === parsed?.points);
      if (!matchedTier) {
        sessionStorage.removeItem('primepep_pending_redemption');
        return;
      }
      const canApply = balance >= matchedTier.points && canRedeemPoints(paidItemsTotal).canRedeem;
      if (canApply) {
        setSelectedTier(matchedTier);
      }
      sessionStorage.removeItem('primepep_pending_redemption');
    } catch (error) {
      console.error('Failed to load pending redemption:', error);
      sessionStorage.removeItem('primepep_pending_redemption');
    }
  }, [isLoggedIn, selectedTier, balance, paidItemsTotal, canRedeemPoints]);

  // GA4 begin_checkout once cart is ready with items.
  useEffect(() => {
    if (cartLoading || beganCheckoutRef.current || orderComplete) return;
    if (!items.length) return;
    beganCheckoutRef.current = true;
    trackBeginCheckout({
      currency: selectedCurrency,
      items,
      valueGbp: paidItemsTotal,
    });
  }, [cartLoading, items, paidItemsTotal, selectedCurrency, orderComplete]);

  // Legacy: Stripe or bookmarks pointed at `/checkout?order=…` or `?cancelled=1` (success/cancel use dedicated routes now).
  useEffect(() => {
    if (window.location.pathname !== '/checkout') return;
    const fromHash = window.location.hash.includes('?')
      ? new URLSearchParams(window.location.hash.split('?')[1] || '')
      : null;
    const orderParam =
      searchParams.get('order') ??
      fromHash?.get('order') ??
      new URLSearchParams(window.location.search.slice(1)).get('order');
    const cancelled =
      searchParams.get('cancelled') === '1' ||
      searchParams.get('cancelled') === 'true' ||
      fromHash?.get('cancelled') === '1' ||
      fromHash?.get('cancelled') === 'true';
    if (orderParam && !cancelled) {
      let decoded = orderParam;
      try {
        decoded = decodeURIComponent(orderParam);
      } catch {
        decoded = orderParam;
      }
      setOrderNumber(decoded);
      flushStashedPurchase(decoded);
      setOrderComplete(true);
      try {
        clearCart();
      } catch (err) {
        console.error('clearCart after Stripe redirect failed:', err);
      }
    }
    if (cancelled) {
      setSubmitError(t('checkout.paymentCancelled'));
    }
    // Run once on mount — we explicitly don't want this rerunning when clearCart's
    // identity changes mid-session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setOrderEmailNotice(null);

    if (!shippingAddress.countryCode.trim()) {
      setSubmitError(t('checkout.selectCountry'));
      setIsSubmitting(false);
      return;
    }

    const countryLabel = resolvedCountryName || shippingAddress.countryCode;
    if (shippingAddress.countryCode === 'GB' && !shippingAddress.region.trim()) {
      setSubmitError(t('checkout.selectUkNation'));
      setIsSubmitting(false);
      return;
    }

    const persistedShippingState = composePersistedShippingState(
      countryLabel,
      shippingAddress.region
    ).trim();

    if (!persistedShippingState) {
      setSubmitError(t('checkout.completeRegion'));
      setIsSubmitting(false);
      return;
    }

    const finalOrderTotal = paidItemsTotal + shippingCost - pointsDiscount - affiliateDiscountAmount;
    const shippingCombined = `${shippingAddress.address}${shippingAddress.apartment ? ', ' + shippingAddress.apartment : ''}`;

    try {
      if (CONFIG.PAYMENT_PROVIDER === 'stripe') {
        // === Stripe Elements path ==============================================
        // One call creates pending order + PaymentIntent and returns client secret.
        const stripePayload: CreateStripeSessionRequest = {
          customer_email: contactEmail.trim(),
          customer_first_name: shippingAddress.firstName,
          customer_last_name: shippingAddress.lastName,
          customer_phone: shippingAddress.phone,
          shipping_address: shippingCombined,
          shipping_suburb: shippingAddress.suburb,
          shipping_state: persistedShippingState,
          shipping_postcode: shippingAddress.postcode,
          shipping_method: effectiveShippingId,
          shipping_cost: shippingCost,
          subtotal: paidItemsTotal,
          discount_amount: pointsDiscount + affiliateDiscountAmount,
          points_redeemed: redeemPointsAmount,
          total: finalOrderTotal,
          currency: selectedCurrency,
          age_verified: ageVerified,
          affiliate_code: appliedCode && appliedPromotion?.valid ? appliedCode : null,
          user_id: userId,
          is_preorder: hasPreorderItems,
          items: items.map((item) => ({
            product_id: item.productId,
            name: item.name,
            dosage: typeof item.dosage === 'number' ? `${item.dosage}mg` : String(item.dosage),
            price: item.price,
            quantity: item.quantity,
            is_free: item.isFree,
            is_preorder: !!item.isPreorder,
          })),
        };
        const intent = await createStripePaymentIntent(stripePayload);
        setElementsClientSecret(intent.client_secret);
        setOrderNumber(intent.order_number);
        setOrderTotal(toSelectedCurrency(finalOrderTotal));
        if (!paymentInfoTrackedRef.current) {
          paymentInfoTrackedRef.current = true;
          trackAddPaymentInfo({
            currency: selectedCurrency,
            items,
            valueGbp: finalOrderTotal,
            paymentType: 'card',
          });
        }
        stashPurchaseEvent({
          transactionId: intent.order_number,
          currency: selectedCurrency,
          items,
          valueGbp: finalOrderTotal,
          shippingGbp: shippingCost,
        });
        return;
      }

      // === Bank-transfer fallback (legacy) ===================================
      const newOrderNumber = await generateOrderNumberForCheckout();
      setOrderNumber(newOrderNumber);
      setOrderTotal(finalOrderTotal);
      const shippingForEmail = formatShippingForEmail({
        ...shippingAddress,
        countryName: countryLabel,
      });

      const orderPayload: Record<string, unknown> = {
        order_number: newOrderNumber,
        user_id: userId,
        customer_email: contactEmail,
        customer_first_name: shippingAddress.firstName,
        customer_last_name: shippingAddress.lastName,
        customer_phone: shippingAddress.phone,
        shipping_address: shippingCombined,
        shipping_suburb: shippingAddress.suburb,
        shipping_state: persistedShippingState,
        shipping_postcode: shippingAddress.postcode,
        shipping_method: effectiveShippingId,
        is_preorder: hasPreorderItems,
        subtotal: paidItemsTotal,
        shipping_cost: shippingCost,
        discount_amount: pointsDiscount + affiliateDiscountAmount,
        points_redeemed: redeemPointsAmount,
        total: finalOrderTotal,
        age_verified: ageVerified,
        status: 'pending_payment',
        payment_status: 'pending',
        payment_method: 'bank_transfer',
        items: items.map(item => ({
          product_id: item.productId,
          name: item.name,
          dosage: item.dosage,
          quantity: item.quantity,
          price: item.price,
          is_free: item.isFree,
          is_preorder: !!item.isPreorder,
        })),
      };

      if (appliedCode && appliedPromotion?.valid) {
        orderPayload.affiliate_code = appliedCode;
        orderPayload.affiliate_discount = affiliateDiscountAmount;
      }

      const { error } = await supabase.from('orders').insert(orderPayload);

      if (error) {
        console.error('Order save error:', error);
        const fallbackOrder = { ...orderPayload, created_at: new Date().toISOString() };
        const orders = JSON.parse(localStorage.getItem('primepep_orders') || '[]');
        orders.push(fallbackOrder);
        localStorage.setItem('primepep_orders', JSON.stringify(orders));
      }

      if (!error && appliedCode && appliedPromotion?.valid && appliedPromotion.promoter_id) {
        try {
          const { data: orderId, error: idErr } = await supabase.rpc('get_order_id_by_number', {
            p_order_number: newOrderNumber,
            p_email: contactEmail,
          });
          if (!idErr && orderId) {
            await recordAffiliateOrder({
              promoter_id: appliedPromotion.promoter_id,
              order_id: orderId as string,
              order_number: newOrderNumber,
              customer_email: contactEmail,
              order_total: finalOrderTotal,
              customer_discount: affiliateDiscountAmount,
            }).catch((e) => console.error('Affiliate tracking error:', e));
            clearCode();
          } else if (idErr) {
            console.error('Could not resolve order id for affiliate tracking:', idErr);
          }
        } catch (e) {
          console.error('Affiliate id-resolution error:', e);
        }
      }

      if (contactEmail.trim()) {
        const itemsForEmail = items
          .filter((item) => !item.isFree || item.isPromoFree)
          .map((item) => ({
            name: item.isPromoFree ? `${item.name} (FREE — Black Month 2×1)` : item.name,
            dosage: item.dosage,
            quantity: item.quantity,
            price: item.price,
          }));
        const emailResult = await sendOrderConfirmation(contactEmail.trim(), {
          order_number: newOrderNumber,
          total: finalOrderTotal,
          items: itemsForEmail,
          shipping_address: shippingForEmail,
        });
        if (!emailResult.ok) {
          setOrderEmailNotice(
            emailResult.error
              ? t('checkout.emailFailedWithError', { error: emailResult.error })
              : t('checkout.emailFailed')
          );
        }
      }

      if (selectedTier && userId) {
        await redeemPoints(selectedTier.points, `Checkout discount - ${ccySymbol}${toSelectedCurrency(selectedTier.value).toFixed(2)} off`, paidItemsTotal);
      }

      if (!paymentInfoTrackedRef.current) {
        paymentInfoTrackedRef.current = true;
        trackAddPaymentInfo({
          currency: selectedCurrency,
          items,
          valueGbp: finalOrderTotal,
          paymentType: 'bank_transfer',
        });
      }
      trackPurchase({
        transactionId: newOrderNumber,
        currency: selectedCurrency,
        items,
        valueGbp: finalOrderTotal,
        shippingGbp: shippingCost,
      });

      clearCart();
      setOrderComplete(true);
    } catch (err) {
      console.error('Order submission error:', err);
      const msg = err instanceof Error ? err.message : t('checkout.orderFailed');
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = async (text: string, field: string) => {
    setCopyNotice(null);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } else {
      setCopyNotice(t('checkout.copyFailed'));
      setTimeout(() => setCopyNotice(null), 5000);
    }
  };

  // ORDER CONFIRMATION PAGE
  if (orderComplete) {
    return (
      <div className="min-h-screen bg-[#0C090E]">

        <main className="px-4 py-6 max-w-md mx-auto">
          {/* Success */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <h1 className="text-xl font-bold text-white mb-1">{t('checkout.orderConfirmed')}</h1>
            <p className="text-sm text-gray-400">{t('checkout.thanks', { name: shippingAddress.firstName })}</p>
          </div>

          {orderEmailNotice && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 mb-4 text-left">
              <p className="text-xs text-rose-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{orderEmailNotice}</span>
              </p>
            </div>
          )}

          {CONFIG.PAYMENT_PROVIDER === 'stripe' ? (
            <>
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 mb-4">
                <h2 className="text-lg font-bold text-emerald-400 text-center mb-1">{t('checkout.paymentReceived')}</h2>
                <p className="text-xs text-emerald-300/80 text-center">{t('checkout.paymentReceivedNote')}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-4">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-400">{t('checkout.orderNumber')}</span>
                  <span className="text-sm font-mono text-white">{formatOrderNumberDisplay(orderNumber)}</span>
                </div>
                {orderTotal > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">{t('checkout.paid')}</span>
                    <span className="text-lg font-bold text-[#FF72A7]">{ccySymbol}{orderTotal.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
          <>
          {/* MAKE PAYMENT Reminder */}
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 mb-4">
            <h2 className="text-lg font-bold text-amber-500 text-center mb-1">{t('checkout.makePayment')}</h2>
            <p className="text-xs text-amber-400 text-center">{t('checkout.makePaymentNote')}</p>
          </div>

          {/* Order Details */}
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-400">{t('checkout.orderNumber')}</span>
              <span className="text-sm font-mono text-white">{formatOrderNumberDisplay(orderNumber)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-400">{t('checkout.amountToPay')}</span>
              <span className="text-lg font-bold text-[#FF72A7]">{ccySymbol}{toSelectedCurrency(orderTotal).toFixed(2)}</span>
            </div>
          </div>

          {/* Bank Details */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-[#FF72A7]/10 to-[#8B5CF6]/10 border border-[#FF72A7]/20 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="w-5 h-5 text-[#FF72A7]" />
              <span className="font-semibold text-white">{t('checkout.bankTransfer')}</span>
            </div>

            {copyNotice && (
              <p className="mb-2 text-xs text-amber-200/95 bg-amber-500/15 border border-amber-500/25 rounded-lg px-3 py-2">
                {copyNotice}
              </p>
            )}

            <div className="space-y-2">
              {/* Sort Code & Account Number (UK Faster Payments) */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-400">{t('checkout.sortCode')}</p>
                      <p className="text-sm font-mono text-white break-all">{bankDetails.sort_code}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyToClipboard(bankDetails.sort_code, 'sort_code')}
                      className="p-2 rounded bg-white/10 shrink-0"
                      aria-label={t('checkout.copySortCode')}
                    >
                      {copiedField === 'sort_code' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
                    </button>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-400">{t('checkout.account')}</p>
                      <p className="text-sm font-mono text-white break-all">{bankDetails.account_number}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyToClipboard(bankDetails.account_number, 'account')}
                      className="p-2 rounded bg-white/10 shrink-0"
                      aria-label={t('checkout.copyAccount')}
                    >
                      {copiedField === 'account' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Account Name */}
              <div className="p-3 rounded-lg bg-black/30 border border-white/10">
                <div className="flex justify-between items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-400">{t('checkout.accountName')}</p>
                    <p className="text-sm text-white">{bankDetails.account_name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyToClipboard(bankDetails.account_name, 'account_name')}
                    className="p-2 rounded bg-white/10 shrink-0"
                    aria-label={t('checkout.copyAccountName')}
                  >
                    {copiedField === 'account_name' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
                  </button>
                </div>
              </div>

              {/* Reference */}
              <div className="p-3 rounded-lg bg-amber-500/15 border border-amber-500/30">
                <p className="text-xs text-amber-500 font-bold">{t('checkout.referenceRequired')}</p>
                <div className="flex justify-between items-center">
                  <p className="text-sm font-mono text-white font-bold">{formatOrderNumberDisplay(orderNumber)}</p>
                  <button
                    type="button"
                    onClick={() => void copyToClipboard(formatOrderNumberDisplay(orderNumber), 'ref')}
                    className="p-1"
                    aria-label={t('checkout.copyReference')}
                  >
                    {copiedField === 'ref' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-amber-500" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-4">
            <p className="text-xs text-gray-400 mb-2">{t('checkout.howToPay')}</p>
            <ol className="text-sm text-white space-y-1">
              <li>{t('checkout.howToPay1', { amount: `${ccySymbol}${toSelectedCurrency(orderTotal).toFixed(2)}` })}</li>
              <li>{t('checkout.howToPay2', { reference: formatOrderNumberDisplay(orderNumber) })}</li>
              <li>{t('checkout.howToPay3')}</li>
            </ol>
          </div>
          </>
          )}

          {/* Telegram Support */}
          <a 
            href={CONFIG.SOCIAL.TELEGRAM}
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full py-3 rounded-xl bg-[#0088cc] text-white font-semibold text-center flex items-center justify-center gap-2 mb-3"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
            </svg>
            {t('checkout.telegramSupport')}
          </a>

          <a href="/" className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF72A7] to-[#8B5CF6] text-white font-semibold text-center block">
            {t('checkout.continueShopping')}
          </a>

          {/* Research Disclaimer */}
          <p className="mt-4 text-[10px] text-gray-500 text-center">
            {t('checkout.researchDisclaimer')}
          </p>
        </main>
      </div>
    );
  }

  // Empty cart
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#0C090E] flex items-center justify-center">
        <div className="text-center px-4">
          <ShoppingBag className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <h1 className="text-xl font-bold text-white mb-2">{t('checkout.cartEmpty')}</h1>
          <a href="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF72A7] to-[#8B5CF6] text-white font-semibold">
            <ArrowLeft className="w-4 h-4" />
            {t('checkout.continueShopping')}
          </a>
        </div>
      </div>
    );
  }

  // CHECKOUT FORM
  return (
    <div className="min-h-screen bg-[#0C090E]">
      {/* Header */}
      <nav className="px-4 py-4 border-b border-white/10 flex items-center justify-between">
        <a href="/" className="text-sm text-gray-400 flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />
          {t('checkout.back')}
        </a>
      </nav>

      <main className="px-4 py-3 max-w-lg mx-auto">
        {/* Title */}
        <h1 className="text-lg font-bold text-white mb-3">{t('checkout.completeOrder')}</h1>

        {submitError && (
          <div className="mb-3 p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <p className="text-xs text-red-400">{submitError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Order Summary */}
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-xs font-semibold text-white mb-2 flex items-center gap-2">
              <ShoppingBag className="w-3.5 h-3.5 text-[#FF72A7]" />
              {t('checkout.orderItems', { count: items.length })}
            </h2>
            <div className="space-y-1.5 mb-2">
              {items.map((item) => (
                <div key={`${item.productId}-${item.dosage}-${item.isPreorder ? 'pre' : 'std'}-${item.isPromoFree ? 'promo' : item.isFree ? 'gift' : 'paid'}`} className="flex items-center gap-2">
                  <ProductImage
                    src={resolveCartItemImageUrl(item.image, item.productId)}
                    slug={item.isFree && !item.isPromoFree ? 'bac-water' : item.productId}
                    size="card"
                    alt={item.name} cantidad={item.dosage}
                    width={40}
                    height={40}
                    className="w-10 h-10 object-contain rounded bg-black/30"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white truncate">
                      {item.name}
                      {item.isPreorder && (
                        <span className="ml-1 text-[9px] font-semibold text-amber-400">{t('checkout.preorder')}</span>
                      )}
                      {item.isPromoFree && (
                        <span className="ml-1 text-[9px] font-semibold text-[#EC4899]">{t('promo.freeLine')}</span>
                      )}
                    </p>
                    <p className="text-[10px] text-gray-400">{item.dosage} x{item.quantity}</p>
                  </div>
                  <span className="text-xs text-[#FF72A7]">{item.isFree ? t('checkout.free') : `${ccySymbol}${toSelectedCurrency(item.price * item.quantity).toFixed(2)}`}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-2 space-y-0.5">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">{t('checkout.subtotal')}</span>
                <span className="text-white">{ccySymbol}{toSelectedCurrency(paidItemsTotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">{t('checkout.shipping')}</span>
                <span className={paidItemsTotal >= CONFIG.SHIPPING.FREE_THRESHOLD ? 'text-green-400' : 'text-white'}>
                  {paidItemsTotal >= CONFIG.SHIPPING.FREE_THRESHOLD
                    ? t('checkout.free')
                    : `${ccySymbol}${toSelectedCurrency(shippingCost).toFixed(2)}`}
                </span>
              </div>
              {affiliateDiscountAmount > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="flex items-center gap-1 text-[#22C55E]">
                    <Tag className="w-3 h-3" />
                    {t('checkout.codeDiscount', { code: appliedCode ?? '', percent: affiliateDiscountPercent })}
                  </span>
                  <span className="text-[#22C55E] font-medium">−{ccySymbol}{toSelectedCurrency(affiliateDiscountAmount).toFixed(2)}</span>
                </div>
              )}
              {pointsDiscount > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="flex items-center gap-1 text-[#8B5CF6]">
                    <Gift className="w-3 h-3" />
                    {t('checkout.pointsDiscount', { points: redeemPointsAmount })}
                  </span>
                  <span className="text-[#8B5CF6] font-medium">−{ccySymbol}{toSelectedCurrency(pointsDiscount).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold pt-1.5 border-t border-white/10">
                <span className="text-white">{t('checkout.total')}</span>
                <span className="text-[#FF72A7]">{ccySymbol}{toSelectedCurrency(finalTotal).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-xs font-semibold text-white mb-2">{t('checkout.contact')}</h2>
            <input 
              type="email" 
              value={contactEmail} 
              onChange={(e) => setContactEmail(e.target.value)} 
              required
              className="w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white text-xs focus:border-[#FF72A7] outline-none"
              placeholder={t('checkout.email')}
            />
          </div>

          {/* Delivery */}
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-xs font-semibold text-white mb-2 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#8B5CF6]" />
              {t('checkout.delivery')}
            </h2>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input 
                  type="text" 
                  value={shippingAddress.firstName} 
                  onChange={(e) => setShippingAddress({...shippingAddress, firstName: e.target.value})} 
                  required
                  className="w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white text-xs focus:border-[#FF72A7] outline-none"
                  placeholder={t('checkout.firstName')}
                />
                <input 
                  type="text" 
                  value={shippingAddress.lastName} 
                  onChange={(e) => setShippingAddress({...shippingAddress, lastName: e.target.value})} 
                  required
                  className="w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white text-xs focus:border-[#FF72A7] outline-none"
                  placeholder={t('checkout.lastName')}
                />
              </div>
              <input 
                type="text" 
                value={shippingAddress.address} 
                onChange={(e) => setShippingAddress({...shippingAddress, address: e.target.value})} 
                required
                className="w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white text-xs focus:border-[#FF72A7] outline-none"
                placeholder={t('checkout.streetAddress')}
              />
              <div className="grid grid-cols-2 gap-2">
                <input 
                  type="text" 
                  value={shippingAddress.suburb} 
                  onChange={(e) => setShippingAddress({...shippingAddress, suburb: e.target.value})} 
                  required
                  className="w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white text-xs focus:border-[#FF72A7] outline-none"
                  placeholder={t('checkout.townCity')}
                />
                <input 
                  type="text" 
                  value={shippingAddress.postcode} 
                  onChange={(e) => setShippingAddress({ ...shippingAddress, postcode: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white text-xs focus:border-[#FF72A7] outline-none"
                  placeholder={t('checkout.postalCode')}
                  autoComplete="postal-code"
                  maxLength={20}
                />
              </div>
              <select
                value={shippingAddress.countryCode}
                onChange={(e) =>
                  setShippingAddress((prev) => ({
                    ...prev,
                    countryCode: e.target.value,
                    region: '',
                  }))
                }
                required
                className={checkoutSelectClasses}
              >
                <option value="" className="bg-[#0C090E] text-white">
                  {t('checkout.country')}
                </option>
                {countryOptions.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#0C090E] text-white">
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                {shippingAddress.countryCode === 'GB' ? (
                  <select
                    value={shippingAddress.region}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, region: e.target.value })
                    }
                    required
                    className={checkoutSelectClasses}
                  >
                    <option value="" className="bg-[#0C090E] text-white">
                      {t('checkout.nationUk')}
                    </option>
                    {GB_NATIONS.map((n) => (
                      <option key={n} value={n} className="bg-[#0C090E] text-white">
                        {n}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input 
                    type="text" 
                    value={shippingAddress.region} 
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, region: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white text-xs focus:border-[#FF72A7] outline-none"
                    placeholder={t('checkout.stateProvince')}
                  />
                )}
                <input 
                  type="tel" 
                  value={shippingAddress.phone} 
                  onChange={(e) => setShippingAddress({...shippingAddress, phone: e.target.value})} 
                  required
                  className="w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white text-xs focus:border-[#FF72A7] outline-none"
                  placeholder={t('checkout.phone')}
                />
              </div>
            </div>
          </div>

          {/* Shipping */}
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-xs font-semibold text-white mb-2 flex items-center gap-2">
              <Truck className="w-3.5 h-3.5 text-blue-400" />
              {t('checkout.shipping')}
            </h2>
            {hasPreorderItems && (
              <p className="text-[11px] text-gray-300 leading-relaxed rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2.5 mb-2">
                {t('checkout.preorderNote')}
              </p>
            )}
            <div className="space-y-1.5">
              {checkoutShippingOptions.map((method) => (
                <label 
                  key={method.id} 
                  className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${
                    effectiveShippingId === method.id ? 'border-[#FF72A7] bg-[#FF72A7]/5' : 'border-white/10'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="shipping" 
                    value={method.id} 
                    checked={effectiveShippingId === method.id} 
                    onChange={() => setSelectedShipping(method.id)} 
                    disabled={hasPreorderItems}
                    className="w-3.5 h-3.5 accent-[#FF72A7]"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="text-xs text-white">{method.name}</span>
                      <span className="text-xs text-[#FF72A7]">
                        {paidItemsTotal >= CONFIG.SHIPPING.FREE_THRESHOLD ? t('checkout.free') : `${ccySymbol}${toSelectedCurrency(method.price).toFixed(2)}`}
                      </span>
                    </div>
                    {!hasPreorderItems && (
                      <p className="text-[10px] text-gray-400">{method.estimatedDays}</p>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* ── AFFILIATE / REFERRAL CODE ── */}
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-xs font-semibold text-white mb-2 flex items-center gap-2">
              <Tag className="w-3.5 h-3.5 text-[#22C55E]" />
              {t('checkout.referralCode')}
            </h2>
            {appliedCode && appliedPromotion?.valid ? (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-green-500/10 border border-green-500/25">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Check className="w-3 h-3 text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-green-400">
                      {t('checkout.codeOff', { code: appliedCode, percent: affiliateDiscountPercent })}
                    </p>
                    <p className="text-[10px] text-green-500/70">
                      {t('checkout.saving', { amount: `${ccySymbol}${toSelectedCurrency(affiliateDiscountAmount).toFixed(2)}` })}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearCode}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/15 border border-red-500/20 text-[10px] text-red-400 hover:bg-red-500/25 transition-colors"
                >
                  <X className="w-3 h-3" />
                  {t('checkout.remove')}
                </button>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={affiliateInput}
                    onChange={(e) => { setAffiliateInput(e.target.value.toUpperCase()); setAffiliateError(null); }}
                    placeholder={t('checkout.enterCode')}
                    className="flex-1 px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white text-xs focus:border-[#22C55E] outline-none uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyAffiliate}
                    disabled={affiliateLoading || !affiliateInput.trim()}
                    className="px-4 py-2 rounded-lg bg-[#22C55E] text-[#0C090E] text-xs font-semibold hover:bg-[#16A34A] disabled:opacity-50 transition-colors"
                  >
                    {affiliateLoading ? '...' : t('checkout.apply')}
                  </button>
                </div>
                {affiliateError && (
                  <p className="mt-1.5 text-[10px] text-red-400">{affiliateError}</p>
                )}
              </>
            )}
          </div>

          {/* ── REWARDS REDEMPTION ── */}
          <div className="rounded-xl border overflow-hidden"
            style={{ borderColor: selectedTier ? 'rgba(139,92,246,0.4)' : 'rgba(139,92,246,0.2)', background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(255,114,167,0.06) 100%)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#8B5CF6]/20 flex items-center justify-center">
                  <Gift className="w-3.5 h-3.5 text-[#8B5CF6]" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{t('checkout.redeemPoints')}</p>
                  <p className="text-[10px] text-gray-400">{t('checkout.redeemSubtitle')}</p>
                </div>
              </div>
              {/* Balance badge */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/25">
                <Award className="w-3 h-3 text-[#8B5CF6]" />
                <span className="text-xs font-bold text-[#8B5CF6]">
                  {isLoggedIn ? t('checkout.pts', { count: balance }) : t('checkout.loginToUse')}
                </span>
              </div>
            </div>

            <div className="p-3">
              {/* Not logged in */}
              {!isLoggedIn ? (
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-white/5">
                  <Lock className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  <p className="text-[11px] text-gray-400">
                    <a href="/login" className="text-[#8B5CF6] underline font-medium">{t('checkout.signInToRedeem')}</a>{t('checkout.signInToRedeemSuffix')}
                  </p>
                </div>
              ) : balance === 0 ? (
                /* No points */
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-white/5">
                  <Award className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
                  <p className="text-[11px] text-gray-400">{t('checkout.noPointsYet')}</p>
                </div>
              ) : !redemptionCheck.canRedeem ? (
                /* Has points but doesn't meet requirements */
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-300">{translateRedemptionReason(redemptionCheck.reason, t)}</p>
                </div>
              ) : (
                /* Can redeem — show tier cards */
                <>
                  {selectedTier ? (
                    /* Applied state */
                    <div className="flex items-center justify-between p-3 rounded-xl bg-green-500/10 border border-green-500/25 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 text-green-400" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-green-400">{t('checkout.offApplied', { amount: `${ccySymbol}${toSelectedCurrency(selectedTier.value).toFixed(2)}` })}</p>
                          <p className="text-[10px] text-green-500/70">{t('checkout.offAppliedDetail', {
                            points: selectedTier.points,
                            amount: `${ccySymbol}${toSelectedCurrency(selectedTier.value).toFixed(2)}`,
                          })}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedTier(null)}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/15 border border-red-500/20 text-[10px] text-red-400 hover:bg-red-500/25 transition-colors"
                      >
                        <X className="w-3 h-3" />
                        {t('checkout.remove')}
                      </button>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-2 gap-2">
                    {REDEMPTION_TIERS.map((tier) => {
                      const canAfford = balance >= tier.points;
                      const isSelected = selectedTier?.points === tier.points;
                      return (
                        <button
                          key={tier.points}
                          type="button"
                          disabled={!canAfford}
                          onClick={() => handleSelectTier(tier)}
                          className={`relative p-3 rounded-xl border text-left transition-all duration-200 ${
                            isSelected
                              ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 shadow-lg shadow-[#8B5CF6]/10'
                              : canAfford
                              ? 'border-white/10 bg-white/5 hover:border-[#8B5CF6]/50 hover:bg-[#8B5CF6]/10'
                              : 'border-white/5 bg-white/[0.02] opacity-40 cursor-not-allowed'
                          }`}
                        >
                          {isSelected && (
                            <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#8B5CF6] flex items-center justify-center">
                              <Check className="w-2.5 h-2.5 text-white" />
                            </div>
                          )}
                          <p className="text-base font-bold text-white leading-none mb-0.5">{tier.points}</p>
                          <p className="text-[10px] text-gray-400 mb-1.5">{t('checkout.pointsLabel')}</p>
                          <p className="text-sm font-bold text-[#FF72A7]">{t('checkout.off', { amount: `${ccySymbol}${toSelectedCurrency(tier.value).toFixed(2)}` })}</p>
                          {!canAfford && (
                            <p className="text-[9px] text-gray-500 mt-1">{t('checkout.needMorePts', { count: tier.points - balance })}</p>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {!selectedTier && (
                    <p className="text-[10px] text-gray-500 text-center mt-2">
                      {t('checkout.selectTier')}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Payment Info */}
          <div className="p-3 rounded-xl bg-gradient-to-br from-[#FF72A7]/10 to-[#8B5CF6]/10 border border-[#FF72A7]/20">
            <div className="flex items-center gap-2 mb-1.5">
              {CONFIG.PAYMENT_PROVIDER === 'stripe' ? (
                <Lock className="w-3.5 h-3.5 text-[#FF72A7]" />
              ) : (
                <Building2 className="w-3.5 h-3.5 text-[#FF72A7]" />
              )}
              <span className="text-xs font-medium text-white">{t('checkout.paymentMethods')}</span>
            </div>
            {CONFIG.PAYMENT_PROVIDER === 'stripe' ? (
              <ul className="text-[10px] text-gray-400 space-y-0.5">
                <li>{t('checkout.stripeInfo1')}</li>
                <li>{t('checkout.stripeInfo2')}</li>
                <li>• <a href={CONFIG.SOCIAL.TELEGRAM} target="_blank" rel="noopener noreferrer" className="text-[#FF72A7] underline">{t('checkout.telegramLink')}</a></li>
              </ul>
            ) : (
              <ul className="text-[10px] text-gray-400 space-y-0.5">
                <li>{t('checkout.bankInfo1')}</li>
                <li>{t('checkout.bankInfo2')}</li>
                <li>• <a href={CONFIG.SOCIAL.TELEGRAM} target="_blank" rel="noopener noreferrer" className="text-[#FF72A7] underline">{t('checkout.telegramLink')}</a> {t('checkout.bankInfo3')}</li>
              </ul>
            )}
          </div>

          {/* Age Verification */}
          <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
            <div className="flex items-start gap-2">
              <input 
                type="checkbox" 
                id="age" 
                checked={ageVerified} 
                onChange={(e) => setAgeVerified(e.target.checked)} 
                required
                className="w-3.5 h-3.5 mt-0.5 accent-amber-500"
              />
              <label htmlFor="age" className="text-[10px] text-gray-400">
                <span className="text-amber-500 font-medium">{t('checkout.ageConfirm')}</span>{t('checkout.ageConfirmSuffix')}
              </label>
            </div>
          </div>

          {/* Terms */}
          <div className="flex items-start gap-2">
            <input 
              type="checkbox" 
              id="terms" 
              checked={agreedToTerms} 
              onChange={(e) => setAgreedToTerms(e.target.checked)} 
              required
              className="w-3.5 h-3.5 mt-0.5 accent-[#FF72A7]"
            />
            <label htmlFor="terms" className="text-[10px] text-gray-400">
              {t('checkout.agreeTerms')}<a href="/terms" className="text-[#FF72A7]">{t('checkout.terms')}</a>{t('checkout.and')}<a href="/privacy" className="text-[#FF72A7]">{t('checkout.privacy')}</a>
            </label>
          </div>

          {/* Submit */}
          {!(CONFIG.PAYMENT_PROVIDER === 'stripe' && elementsClientSecret) && (
            <button 
              type="submit" 
              disabled={!agreedToTerms || !ageVerified || isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF72A7] to-[#8B5CF6] text-white font-semibold text-sm disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {CONFIG.PAYMENT_PROVIDER === 'stripe' ? t('checkout.preparingCard') : t('checkout.processing')}
                </span>
              ) : (
                CONFIG.PAYMENT_PROVIDER === 'stripe'
                  ? t('checkout.continueToCard', { amount: `${ccySymbol}${toSelectedCurrency(finalTotal).toFixed(2)}` })
                  : t('checkout.completeOrderBtn', { amount: `${ccySymbol}${toSelectedCurrency(finalTotal).toFixed(2)}` })
              )}
            </button>
          )}

          {CONFIG.PAYMENT_PROVIDER === 'stripe' && elementsClientSecret && stripePromise && (
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret: elementsClientSecret,
                appearance: {
                  theme: 'night',
                  variables: {
                    colorBackground: '#0A0A0A',
                    colorText: '#F5F5F5',
                    colorDanger: '#EF4444',
                    colorPrimary: '#FF72A7',
                  },
                },
              }}
            >
              <StripeElementsInline
                amountLabel={`${ccySymbol}${toSelectedCurrency(finalTotal).toFixed(2)}`}
                onSuccess={async () => {
                  if (selectedTier && userId) {
                    await redeemPoints(selectedTier.points, `Checkout discount - ${ccySymbol}${toSelectedCurrency(selectedTier.value).toFixed(2)} off`, paidItemsTotal);
                  }
                  if (appliedCode && appliedPromotion?.valid) clearCode();
                  const purchaseTxn = orderNumber || `order-${Date.now()}`;
                  trackPurchase({
                    transactionId: purchaseTxn,
                    currency: selectedCurrency,
                    items,
                    valueGbp: finalTotal,
                    shippingGbp: shippingCost,
                  });
                  clearCart();
                  setOrderComplete(true);
                }}
              />
            </Elements>
          )}

          {/* Research Disclaimer */}
          <p className="text-[9px] text-gray-500 text-center">
            {t('checkout.researchDisclaimer')}
          </p>
        </form>
      </main>
    </div>
  );
}
