import { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { CONFIG } from '@/lib/config';
import { formatOrderNumberDisplay } from '@/utils/order-number';
import { flushStashedPurchase } from '@/lib/analytics';

/**
 * Shown after Stripe redirects to `/checkout/success?order=…` (and optional `session_id`).
 * Not the full checkout form — only confirmation + next steps.
 */
export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const { t } = useLanguage();

  const orderRaw = searchParams.get('order');
  const sessionId = searchParams.get('session_id');
  let decodedOrder = '';
  let displayOrder = '';
  if (orderRaw) {
    try {
      decodedOrder = decodeURIComponent(orderRaw);
    } catch {
      decodedOrder = orderRaw;
    }
    displayOrder = formatOrderNumberDisplay(decodedOrder);
  }

  useEffect(() => {
    document.title = t('checkoutSuccess.documentTitle');
    flushStashedPurchase(decodedOrder || null);
    try {
      clearCart();
    } catch (err) {
      console.error('clearCart after checkout success:', err);
    }
  }, [clearCart, t, decodedOrder]);

  const isStripe = CONFIG.PAYMENT_PROVIDER === 'stripe';

  return (
    <div className="min-h-screen ">
      

      <main className="px-4 py-6 max-w-md mx-auto">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
          <h1 className="text-xl font-bold tinta mb-1">{t('checkoutSuccess.heading')}</h1>
          <p className="text-sm suave">{t('checkoutSuccess.subtitle')}</p>
        </div>

        {isStripe ? (
          <>
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 mb-4">
              <h2 className="text-lg font-bold text-emerald-400 text-center mb-1">
                {t('checkoutSuccess.orderConfirmedHeading')}
              </h2>
              <p className="text-xs text-emerald-300/80 text-center">
                {t('checkoutSuccess.orderConfirmedNote')}
              </p>
            </div>
            {displayOrder ? (
              <div className="p-4 rounded-xl papel border borde mb-4">
                <div className="flex justify-between">
                  <span className="text-sm suave">{t('checkoutSuccess.orderNumberLabel')}</span>
                  <span className="text-sm font-mono tinta">{displayOrder}</span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl papel border borde mb-4 text-center">
                <p className="text-xs suave">{t('checkoutSuccess.noOrderNumberHint')}</p>
              </div>
            )}
            {sessionId && (
              <p className="text-[10px] suave text-center mb-4 font-mono break-all">
                {t('checkoutSuccess.sessionRef', { sessionId })}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm suave text-center mb-4">{t('checkoutSuccess.bankTransferNote')}</p>
        )}

        <Link
          to="/track-order"
          className="w-full py-3 rounded-xl border border-white/15 tinta font-semibold text-center block mb-3 hover:papel transition-colors"
        >
          {t('checkoutSuccess.trackOrder')}
        </Link>

        <a
          href={CONFIG.SOCIAL.TELEGRAM}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 rounded-xl bg-[#0088cc] tinta font-semibold text-center flex items-center justify-center gap-2 mb-3"
        >
          {t('checkoutSuccess.supportTelegram')}
        </a>

        <Link
          to="/"
          className="w-full py-3 rounded-xl seda tinta font-semibold text-center block"
        >
          {t('checkoutSuccess.continueShopping')}
        </Link>

        <p className="mt-4 text-[10px] suave text-center">
          {t('checkoutSuccess.researchDisclaimer')}
        </p>
      </main>
    </div>
  );
}
