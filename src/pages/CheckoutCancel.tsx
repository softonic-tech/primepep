import { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { formatOrderNumberDisplay } from '@/utils/order-number';

/**
 * Shown when the customer leaves Stripe Checkout without paying (`/checkout/cancel`).
 */
export default function CheckoutCancel() {
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();
  const orderRaw = searchParams.get('order');
  let displayOrder = '';
  if (orderRaw) {
    try {
      displayOrder = formatOrderNumberDisplay(decodeURIComponent(orderRaw));
    } catch {
      displayOrder = formatOrderNumberDisplay(orderRaw);
    }
  }

  useEffect(() => {
    document.title = t('checkoutCancel.documentTitle');
  }, [t]);

  return (
    <div className="min-h-screen ">
      

      <main className="px-4 py-10 max-w-md mx-auto text-center">
        <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto mb-4">
          <XCircle className="w-8 h-8 text-rose-400" />
        </div>
        <h1 className="text-xl font-bold tinta mb-2">{t('checkoutCancel.heading')}</h1>
        <p className="text-sm suave mb-6">{t('checkoutCancel.description')}</p>
        {displayOrder && (
          <p className="text-xs suave mb-6">
            {t('checkoutCancel.referenceOrder', { order: displayOrder })}
          </p>
        )}

        <div className="flex flex-col gap-3">
          <Link
            to="/checkout"
            className="w-full py-3 rounded-xl seda tinta font-semibold text-center block"
          >
            {t('checkoutCancel.returnToCheckout')}
          </Link>
          <Link
            to="/"
            className="w-full py-3 rounded-xl border border-white/15 tinta font-semibold text-center hover:papel transition-colors"
          >
            {t('checkoutCancel.backToShop')}
          </Link>
        </div>
      </main>
    </div>
  );
}
