import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Copy, Check, DollarSign, ShoppingBag, TrendingUp,
  Users, Link2, CreditCard, LogOut, Award,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase, getCurrentUser, signOut } from '@/lib/supabase';
import { useAffiliate } from '@/context/AffiliateContext';
import { getUnpaidCommission, getCommissionPayoutStatus } from '@/lib/affiliates';
import { useCurrency } from '@/context/CurrencyContext';
import { useLanguage } from '@/context/LanguageContext';
import CurrencyDropdown from '@/components/CurrencyDropdown';
import { CONFIG } from '@/lib/config';

export default function PromoterDashboard() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const {
    myPromoter,
    myAffiliateOrders,
    myCreditTransactions,
    isPromoterLoading,
  } = useAffiliate();
  const { format: formatSelectedCurrency } = useCurrency();

  const [isLoading, setIsLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [showAllCredits, setShowAllCredits] = useState(false);

  const dateLocale = language === 'es' ? 'es-ES' : 'en-GB';

  useEffect(() => {
    const load = async () => {
      const u = await getCurrentUser();
      if (!u) { navigate('/login'); return; }
      setIsLoading(false);
    };
    load();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      if (!s?.user) navigate('/login');
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const referralLink = myPromoter
    ? `${CONFIG.SITE_URL || window.location.origin}/?aff=${myPromoter.referral_code}`
    : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = () => {
    if (!myPromoter) return;
    navigator.clipboard.writeText(myPromoter.referral_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' });

  const formatAffiliateAmount = (amountGbp: number) => formatSelectedCurrency(Number(amountGbp || 0));

  const orderStatusLabel = (status: string) =>
    status === 'credited' ? t('promoter.status.credited') : t('promoter.status.pending');

  if (isLoading || isPromoterLoading) {
    return (
      <div className="min-h-screen" style={{ background: '#0C090E' }}>
        <div className="absolute inset-0 grid-overlay opacity-60" />
        <nav className="relative z-50 px-4 py-3 border-b border-[rgba(244,246,250,0.06)]">
          <div className="flex items-center justify-between">
            <Skeleton className="h-9 w-9 rounded-xl" />
            <Skeleton className="h-7 w-32 rounded" />
            <Skeleton className="h-9 w-9 rounded-xl" />
          </div>
        </nav>
        <main className="relative z-10 px-4 py-5">
          <div className="max-w-4xl mx-auto space-y-4">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <div className="grid grid-cols-2 gap-3">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        </main>
      </div>
    );
  }

  if (!myPromoter) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0C090E' }}>
        <div className="absolute inset-0 grid-overlay opacity-60" />
        <div className="relative z-10 text-center px-4 max-w-md">
          <div className="w-16 h-16 rounded-full bg-[rgba(139,92,246,0.15)] border border-[rgba(139,92,246,0.3)] flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-[#8B5CF6]" />
          </div>
          <h1 className="text-xl font-bold text-[#F4F6FA] mb-2">{t('promoter.notPromoter.title')}</h1>
          <p className="text-sm text-[#A9B3C7] mb-6">{t('promoter.notPromoter.description')}</p>
          <div className="flex flex-col gap-3">
            <a
              href="/dashboard"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF72A7] to-[#8B5CF6] text-white font-semibold text-sm text-center"
            >
              {t('promoter.notPromoter.goToDashboard')}
            </a>
            <a href="/" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
              {t('promoter.notPromoter.backToShop')}
            </a>
          </div>
        </div>
      </div>
    );
  }

  const creditedOrders = myAffiliateOrders.filter(o => o.status === 'credited');
  const pendingOrders = myAffiliateOrders.filter(o => o.status === 'pending');
  const displayedOrders = showAllOrders ? myAffiliateOrders : myAffiliateOrders.slice(0, 5);
  const unpaidCommission = getUnpaidCommission(myPromoter);
  const payoutStatus = getCommissionPayoutStatus(myPromoter);
  const payoutTransactions = myCreditTransactions.filter(txn => txn.type === 'payout');
  const nonPayoutCredits = myCreditTransactions.filter(txn => txn.type !== 'payout');

  return (
    <div className="min-h-screen" style={{ background: '#0C090E' }}>
      <div className="absolute inset-0 grid-overlay opacity-60" />

      <nav className="lg:hidden relative z-50 bg-[rgba(7,10,18,0.95)] backdrop-blur-sm border-b border-[rgba(244,246,250,0.06)]">
        <div className="flex items-center justify-between px-4 py-3">
          <a href="/" className="flex items-center justify-center w-9 h-9 rounded-xl bg-[rgba(244,246,250,0.06)] text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </a>
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#22C55E] mt-0.5">{t('promoter.badge')}</span>
          </div>
          <button onClick={handleLogout} className="w-9 h-9 rounded-xl bg-[rgba(244,246,250,0.06)] flex items-center justify-center text-[#A9B3C7] hover:text-[#EF4444] transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        <div className="flex justify-end gap-2 px-4 pb-3">
          <CurrencyDropdown variant="inline" />
        </div>
      </nav>

      <nav className="hidden lg:block relative z-50 px-12 py-6">
        <div className="flex items-center justify-between">
          <a href="/" className="flex flex-col items-start">
            <span className="text-sm font-mono uppercase tracking-[0.5em] text-[#22C55E] mt-0.5">{t('promoter.badgePanel')}</span>
          </a>
          <div className="flex items-center gap-4">
            <CurrencyDropdown variant="inline" />
            <a href="/dashboard" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
              {t('promoter.myAccount')}
            </a>
            <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-[#A9B3C7] hover:text-[#EF4444] transition-colors">
              <LogOut className="w-4 h-4" /> {t('promoter.logout')}
            </button>
          </div>
        </div>
      </nav>

      <main className="relative z-10 px-4 lg:px-12 py-5 lg:py-12">
        <div className="max-w-5xl mx-auto">
          <div className="hidden lg:block mb-8">
            <h1 className="text-3xl font-bold text-[#F4F6FA] mb-1">
              {t('promoter.welcome', { name: myPromoter.name })}
            </h1>
            <p className="text-[#A9B3C7]">{t('promoter.subtitle')}</p>
          </div>

          <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-[rgba(34,197,94,0.15)] to-[rgba(139,92,246,0.1)] border border-[rgba(34,197,94,0.3)] mb-4 lg:mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#22C55E]/20 flex items-center justify-center">
                <Link2 className="w-5 h-5 text-[#22C55E]" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-[#F4F6FA]">{t('promoter.referral.title')}</h2>
                <p className="text-xs text-[#A9B3C7]">{t('promoter.referral.subtitle')}</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.08)]">
                <p className="text-[10px] uppercase tracking-wider text-[#A9B3C7] mb-1.5">{t('promoter.referral.yourCode')}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-[#22C55E] font-mono tracking-wider">{myPromoter.referral_code}</span>
                  <button onClick={handleCopyCode} className="p-2 rounded-lg bg-[rgba(34,197,94,0.2)] text-[#22C55E] hover:bg-[rgba(34,197,94,0.3)] transition-colors">
                    {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.08)]">
                <p className="text-[10px] uppercase tracking-wider text-[#A9B3C7] mb-1.5">{t('promoter.referral.yourLink')}</p>
                <div className="flex items-center gap-2">
                  <input type="text" readOnly value={referralLink} className="flex-1 bg-transparent text-xs text-[#A9B3C7] outline-none min-w-0 truncate" />
                  <button onClick={handleCopyLink} className="p-2 rounded-lg bg-[rgba(139,92,246,0.2)] text-[#8B5CF6] hover:bg-[rgba(139,92,246,0.3)] transition-colors shrink-0">
                    {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-[#A9B3C7]">
              <Award className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>
                {t('promoter.referral.discount', {
                  discount: myPromoter.customer_discount_percent,
                  commission: myPromoter.commission_percent,
                })}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4 lg:mb-6">
            <div className="p-3 sm:p-4 rounded-xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]">
              <DollarSign className="w-5 h-5 text-[#22C55E] mb-1.5" />
              <p className="text-xl sm:text-2xl font-bold text-[#F4F6FA]">{formatAffiliateAmount(myPromoter.total_sales)}</p>
              <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('promoter.stats.totalSales')}</p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]">
              <ShoppingBag className="w-5 h-5 text-[#8B5CF6] mb-1.5" />
              <p className="text-xl sm:text-2xl font-bold text-[#F4F6FA]">{myPromoter.total_orders}</p>
              <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('promoter.stats.orders')}</p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]">
              <TrendingUp className="w-5 h-5 text-[#F59E0B] mb-1.5" />
              <p className="text-xl sm:text-2xl font-bold text-[#F59E0B]">{formatAffiliateAmount(unpaidCommission)}</p>
              <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('promoter.stats.pendingPayout')}</p>
              {Number(myPromoter.total_commission || 0) > 0 && (
                <p className="text-[10px] text-[#A9B3C7] mt-1">
                  {t('promoter.stats.lifetime', { amount: formatAffiliateAmount(myPromoter.total_commission) })}
                </p>
              )}
            </div>
            <div className="p-3 sm:p-4 rounded-xl bg-gradient-to-br from-[rgba(34,197,94,0.15)] to-[rgba(34,197,94,0.05)] border border-[rgba(34,197,94,0.3)]">
              <CreditCard className="w-5 h-5 text-[#22C55E] mb-1.5" />
              <p className="text-xl sm:text-2xl font-bold text-[#22C55E]">{formatAffiliateAmount(myPromoter.store_credit)}</p>
              <p className="text-[10px] sm:text-xs text-[#22C55E]">{t('promoter.stats.storeCredit')}</p>
            </div>
          </div>

          {payoutStatus !== 'none' && (
            <div className={`p-4 rounded-2xl mb-4 lg:mb-6 border ${
              payoutStatus === 'pending'
                ? 'bg-[rgba(245,158,11,0.08)] border-[rgba(245,158,11,0.25)]'
                : 'bg-[rgba(34,197,94,0.08)] border-[rgba(34,197,94,0.25)]'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#F4F6FA]">{t('promoter.payout.title')}</p>
                  <p className="text-xs text-[#A9B3C7] mt-1">
                    {payoutStatus === 'pending'
                      ? t('promoter.payout.pendingMessage', { amount: formatAffiliateAmount(unpaidCommission) })
                      : t('promoter.payout.doneMessage')}
                  </p>
                  {myPromoter.last_commission_payout_at && (
                    <p className="text-[10px] text-[#A9B3C7] mt-2">
                      {t('promoter.payout.lastPayout', { date: formatDate(myPromoter.last_commission_payout_at) })}
                    </p>
                  )}
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium shrink-0 ${
                  payoutStatus === 'pending'
                    ? 'bg-[rgba(245,158,11,0.15)] text-[#F59E0B]'
                    : 'bg-[rgba(34,197,94,0.15)] text-[#22C55E]'
                }`}>
                  {payoutStatus === 'pending' ? t('promoter.payout.awaitingPayment') : t('promoter.payout.paymentDone')}
                </span>
              </div>
            </div>
          )}

          <div className="p-4 sm:p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)] mb-4 lg:mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#8B5CF6]" />
                <h3 className="text-sm sm:text-base font-semibold text-[#F4F6FA]">{t('promoter.orders.title')}</h3>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-[#22C55E]">{t('promoter.orders.credited', { count: creditedOrders.length })}</span>
                {pendingOrders.length > 0 && (
                  <span className="text-[#F59E0B]">{t('promoter.orders.pending', { count: pendingOrders.length })}</span>
                )}
              </div>
            </div>
            {myAffiliateOrders.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingBag className="w-10 h-10 mx-auto text-[rgba(244,246,250,0.15)] mb-2" />
                <p className="text-sm text-[#A9B3C7]">{t('promoter.orders.empty')}</p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  {displayedOrders.map(order => (
                    <div key={order.id} className="p-3 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.05)]">
                      <div className="flex items-center justify-between mb-1.5">
                        <div>
                          <span className="text-xs font-mono font-semibold text-[#F4F6FA]">{order.order_number}</span>
                          <span className="text-[10px] text-[#A9B3C7] ml-2">{formatDate(order.created_at)}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                          order.status === 'credited'
                            ? 'bg-[rgba(34,197,94,0.15)] text-[#22C55E]'
                            : 'bg-[rgba(245,158,11,0.15)] text-[#F59E0B]'
                        }`}>{orderStatusLabel(order.status)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#A9B3C7]">
                          {t('promoter.orders.orderLabel', { amount: formatAffiliateAmount(order.order_total) })}
                        </span>
                        <span className="text-[#22C55E] font-semibold">+{formatAffiliateAmount(order.commission_amount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {myAffiliateOrders.length > 5 && (
                  <button
                    onClick={() => setShowAllOrders(!showAllOrders)}
                    className="w-full mt-3 py-2.5 text-xs text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors rounded-xl"
                  >
                    {showAllOrders
                      ? t('promoter.orders.showLess')
                      : t('promoter.orders.showAll', { count: myAffiliateOrders.length })}
                  </button>
                )}
              </>
            )}
          </div>

          {payoutTransactions.length > 0 && (
            <div className="p-4 sm:p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)] mb-4 lg:mb-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-[#FF72A7]" />
                <h3 className="text-sm sm:text-base font-semibold text-[#F4F6FA]">{t('promoter.payoutHistory.title')}</h3>
              </div>
              <div className="space-y-2">
                {payoutTransactions.slice(0, 5).map(txn => (
                  <div key={txn.id} className="flex items-center justify-between p-3 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.05)]">
                    <div>
                      <p className="text-xs text-[#F4F6FA]">{txn.description || t('promoter.payoutHistory.defaultDescription')}</p>
                      <p className="text-[10px] text-[#A9B3C7]">{formatDate(txn.created_at)}</p>
                    </div>
                    <span className="text-sm font-bold text-[#FF72A7]">
                      {formatAffiliateAmount(txn.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {nonPayoutCredits.length > 0 && (
            <div className="p-4 sm:p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)] mb-4 lg:mb-6">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard className="w-5 h-5 text-[#22C55E]" />
                <h3 className="text-sm sm:text-base font-semibold text-[#F4F6FA]">{t('promoter.creditHistory.title')}</h3>
              </div>
              <div className="space-y-2">
                {(showAllCredits ? nonPayoutCredits : nonPayoutCredits.slice(0, 5)).map(txn => (
                  <div key={txn.id} className="flex items-center justify-between p-3 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.05)]">
                    <div>
                      <p className="text-xs text-[#F4F6FA]">{txn.description || txn.type}</p>
                      <p className="text-[10px] text-[#A9B3C7]">{formatDate(txn.created_at)}</p>
                    </div>
                    <span className={`text-sm font-bold ${txn.amount > 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
                      {txn.amount > 0 ? '+' : ''}{formatAffiliateAmount(Math.abs(txn.amount))}
                    </span>
                  </div>
                ))}
              </div>
              {nonPayoutCredits.length > 5 && (
                <button
                  onClick={() => setShowAllCredits(!showAllCredits)}
                  className="w-full mt-3 py-2.5 text-xs text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors rounded-xl"
                >
                  {showAllCredits
                    ? t('promoter.creditHistory.showLess')
                    : t('promoter.creditHistory.showAll', { count: nonPayoutCredits.length })}
                </button>
              )}
            </div>
          )}

          <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-[rgba(255,114,167,0.1)] to-[rgba(139,92,246,0.1)] border border-[rgba(255,114,167,0.2)]">
            <h3 className="text-sm font-semibold text-[#F4F6FA] mb-3">{t('promoter.quickActions.title')}</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleCopyLink}
                className="p-3 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.08)] text-center hover:border-[rgba(34,197,94,0.3)] transition-colors"
              >
                <Link2 className="w-5 h-5 mx-auto mb-1 text-[#22C55E]" />
                <p className="text-xs text-[#F4F6FA]">{t('promoter.quickActions.copyLink')}</p>
              </button>
              <a
                href="/"
                className="p-3 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.08)] text-center hover:border-[rgba(139,92,246,0.3)] transition-colors block"
              >
                <ShoppingBag className="w-5 h-5 mx-auto mb-1 text-[#8B5CF6]" />
                <p className="text-xs text-[#F4F6FA]">{t('promoter.quickActions.shopNow')}</p>
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
