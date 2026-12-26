import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, User, ShoppingBag, History, Star, LogOut, Tag, Gift, TrendingUp, Users, Copy, Check,
  ChevronDown, ChevronUp, Award, X, Shield
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useRewards, REDEMPTION_TIERS, BONUS_POINTS } from '@/context/RewardsContext';
import { supabase, signOut, getCurrentUser } from '@/lib/supabase';
import { getUserOrders, getUserReviews, createReview, getProductUuidBySlug, getUserReviewCount, checkIsAdmin, type OrderFromDB, type UserReview } from '@/lib/supabase-db';
import { useAffiliate } from '@/context/AffiliateContext';
import { useCurrency } from '@/context/CurrencyContext';
import { invalidateCache } from '@/lib/cache';
import { formatOrderNumberDisplay } from '@/utils/order-number';
import CurrencyDropdown from '@/components/CurrencyDropdown';
import { useLanguage } from '@/context/LanguageContext';
import type { DashboardTranslationKey } from '@/i18n/dashboard';

const generateReferralLink = (userId: string) =>
  `${window.location.origin}/login?ref=${userId}`;

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [copiedReferral, setCopiedReferral] = useState(false);
  const [referralEmail, setReferralEmail] = useState('');
  const [showRedemptionInfo, setShowRedemptionInfo] = useState(false);
  const [orders, setOrders] = useState<OrderFromDB[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [reviewCount, setReviewCount] = useState(0);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewProductId, setReviewProductId] = useState('');
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [userReviews, setUserReviews] = useState<UserReview[]>([]);
  const [userReviewsLoading, setUserReviewsLoading] = useState(false);

  const {
    balance,
    lifetimePoints,
    transactions,
    referrals,
    createReferral,
    getAvailableRedemptions,
    getPointsValue,
  } = useRewards();

  const { myPromoter } = useAffiliate();
  const { format: formatSelectedCurrency } = useCurrency();
  const { t, language } = useLanguage();

  useEffect(() => {
    checkUser();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (!nextUser) navigate('/login');
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const checkUser = async () => {
    const currentUser = await getCurrentUser();
    setUser(currentUser);
    if (!currentUser) {
      navigate('/login');
      return;
    }
    const admin = await checkIsAdmin(currentUser.id);
    setIsAdminUser(admin);
    if (admin) localStorage.setItem('primepep_is_admin', 'true');
    else localStorage.removeItem('primepep_is_admin');
    setIsLoading(false);
  };

  // Note: Signup bonus (50 pts) is awarded automatically by a DB trigger on auth.users INSERT.
  // No client-side bonus award needed here.

  useEffect(() => {
    if (reviewModalOpen) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [reviewModalOpen]);

  useEffect(() => {
    if (!user?.id) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }
    let cancelled = false;
    setOrdersLoading(true);
    getUserOrders(user.id)
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setOrdersLoading(false);
      });
    return () => { cancelled = true; };
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) {
      setReviewCount(0);
      return;
    }
    let cancelled = false;
    getUserReviewCount(user.id).then((count) => {
      if (!cancelled) setReviewCount(count);
    });
    return () => { cancelled = true; };
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) {
      setUserReviews([]);
      return;
    }
    let cancelled = false;
    setUserReviewsLoading(true);
    getUserReviews(user.id)
      .then((data) => { if (!cancelled) setUserReviews(data); })
      .catch(() => { if (!cancelled) setUserReviews([]); })
      .finally(() => { if (!cancelled) setUserReviewsLoading(false); });
    return () => { cancelled = true; };
  }, [user?.id, reviewSuccess]);

  const handleLogout = async () => {
    await signOut();
    setUser(null);
    localStorage.removeItem('primepep_logged_in');
    localStorage.removeItem('primepep_is_admin');
    navigate('/login');
  };

  const handleCopyReferral = () => {
    if (user?.id) {
      navigator.clipboard.writeText(generateReferralLink(user.id));
      setCopiedReferral(true);
      setTimeout(() => setCopiedReferral(false), 2000);
    }
  };

  const handleCreateReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (referralEmail) {
      createReferral(referralEmail);
      setReferralEmail('');
    }
  };

  const handleRedeem = (tier: (typeof REDEMPTION_TIERS)[0]) => {
    if (balance < tier.points) {
      alert(t('dashboard.insufficientPoints'));
      return;
    }
    try {
      sessionStorage.setItem('primepep_pending_redemption', JSON.stringify({
        points: tier.points,
        value: tier.value,
        label: tier.label,
      }));
    } catch (error) {
      console.error('Failed to save pending redemption:', error);
    }
    navigate('/checkout');
  };

  // Products user can review (from orders): unique product_id + name
  const reviewableProducts = (() => {
    const seen = new Set<string>();
    const out: { product_id: string; name: string }[] = [];

    const slugify = (s: string) =>
      s
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/gi, '');

    for (const order of orders) {
      const items = Array.isArray(order.items) ? order.items : [];
      for (const item of items) {
        const rawProductId = (item as any)?.product_id;
        const rawName = (item as any)?.name;

        // Orders should store `product_id` as a slug, but older data may only have `name`.
        // If we can't get a product_id, normalize the name into a slug.
        const idCandidate =
          rawProductId != null && String(rawProductId).trim() !== ''
            ? String(rawProductId).trim()
            : rawName != null
              ? slugify(String(rawName))
              : '';

        const id = idCandidate || '';
        const name = rawName ?? rawProductId ?? id;
        if (id && !seen.has(id)) {
          seen.add(id);
          out.push({ product_id: String(id), name: String(name) });
        }
      }
    }
    return out;
  })();

  const openReviewModal = () => {
    setReviewModalOpen(true);
    setReviewError(null);
    setReviewSuccess(false);
    setReviewProductId(reviewableProducts[0]?.product_id ?? '');
    setReviewRating(0);
    setReviewTitle('');
    setReviewComment('');
  };

  const closeReviewModal = () => {
    setReviewModalOpen(false);
    setReviewError(null);
    setReviewSubmitting(false);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !reviewProductId.trim() || reviewRating < 1 || !reviewComment.trim()) {
      setReviewError(t('dashboard.reviewValidation'));
      return;
    }
    setReviewError(null);
    setReviewSubmitting(true);
    try {
      const productUuid = await getProductUuidBySlug(reviewProductId.trim());
      if (!productUuid) {
        setReviewError(t('dashboard.productNotFound'));
        return;
      }

      const isVerified = reviewableProducts.some((p) => p.product_id === reviewProductId);
      const result = await createReview({
        user_id: user.id,
        product_id: productUuid,
        rating: reviewRating,
        title: reviewTitle.trim() || undefined,
        comment: reviewComment.trim(),
        is_verified_purchase: isVerified,
      });

      if ('id' in result) {
        // Bust review caches so the new review and updated count are fetched fresh
        invalidateCache(`user_reviews:${user.id}`);
        invalidateCache(`review_count:${user.id}`);
        setReviewCount((c) => c + 1);
        setReviewSuccess(true);
        setTimeout(() => closeReviewModal(), 1500);
      } else {
        setReviewError(result.error || t('dashboard.reviewSubmitError'));
      }
    } finally {
      setReviewSubmitting(false);
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const getTransactionLabel = (type: string, description: string) => {
    const key = `dashboard.pointType.${type}` as DashboardTranslationKey;
    const label = t(key);
    return label !== key ? label : description;
  };

  const translateOrderStatus = (status?: string) => {
    const normalized = (status || '').toLowerCase();
    if (normalized === 'delivered') return t('dashboard.delivered');
    return t('dashboard.processing');
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'purchase':         return <TrendingUp className="w-4 h-4 text-[#22C55E]" />;
      case 'signup':           return <User className="w-4 h-4 text-[#FF72A7]" />;
      case 'first_order':      return <Award className="w-4 h-4 text-[#F59E0B]" />;
      case 'admin_adjustment': return <Tag className="w-4 h-4 text-[#8B5CF6]" />;
      case 'redeemed':         return <Gift className="w-4 h-4 text-[#8B5CF6]" />;
      case 'revoked':          return <History className="w-4 h-4 text-[#EF4444]" />;
      default:                 return <Tag className="w-4 h-4 text-[#A9B3C7]" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'purchase':
      case 'signup':
      case 'first_order':
      case 'admin_adjustment': return 'text-[#22C55E]';
      case 'redeemed':
      case 'revoked':          return 'text-[#EF4444]';
      default:                 return 'text-[#A9B3C7]';
    }
  };

  // Only count orders that are paid/shipped for dashboard stats
  const paidStatuses = ['processing', 'shipped', 'delivered'];
  const paidOrders = orders.filter((o) => o.status && paidStatuses.includes(o.status));
  const totalSpent = paidOrders.reduce((sum, o) => sum + Number(o.total ?? 0), 0);
  const paidOrderCount = paidOrders.length;

  // Points history comes directly from the database (new user_points event table).
  // No client-side computation needed — balance = SUM from DB via RewardsContext.
  const displayedTransactions = showAllTransactions ? transactions : transactions.slice(0, 5);

  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ background: '#0C090E' }}>
        <div className="absolute inset-0 grid-overlay opacity-60" />
        {/* Nav skeleton — mobile */}
        <nav className="lg:hidden relative z-50 px-4 py-3 border-b border-[rgba(244,246,250,0.06)]">
          <div className="flex items-center justify-between">
            <Skeleton className="h-9 w-9 rounded-xl" />
            <Skeleton className="h-7 w-20 rounded" />
            <Skeleton className="h-9 w-9 rounded-xl" />
          </div>
        </nav>
        {/* Nav skeleton — desktop */}
        <nav className="hidden lg:block relative z-50 px-12 py-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-36 rounded-lg" />
            <div className="flex items-center gap-4">
              <Skeleton className="h-8 w-20 rounded-full" />
              <Skeleton className="h-8 w-28 rounded-full" />
            </div>
          </div>
        </nav>
        <main className="relative z-10 px-4 lg:px-12 py-5 lg:py-16">
          <div className="max-w-6xl mx-auto space-y-4 sm:space-y-8">
            {/* Profile card — mobile */}
            <div className="lg:hidden p-4 rounded-2xl bg-[rgba(17,24,39,0.7)] border border-[rgba(244,246,250,0.08)] flex items-center gap-3">
              <Skeleton className="h-14 w-14 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-28 rounded" />
                <Skeleton className="h-3 w-20 rounded" />
              </div>
            </div>
            {/* Header — desktop */}
            <div className="hidden lg:block space-y-2">
              <Skeleton className="h-9 w-72 rounded-lg" />
              <Skeleton className="h-4 w-40 rounded" />
            </div>
            {/* Stat cards */}
            <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)] space-y-2 sm:space-y-3">
                  <Skeleton className="h-5 w-5 sm:h-6 sm:w-6 rounded" />
                  <Skeleton className="h-5 sm:h-7 w-10 sm:w-14 rounded" />
                  <Skeleton className="h-2.5 sm:h-3 w-12 sm:w-20 rounded" />
                </div>
              ))}
            </div>
            {/* Rewards + referral row */}
            <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
              <div className="lg:col-span-2 p-4 sm:p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)] space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 sm:h-5 w-28 sm:w-36 rounded" />
                      <Skeleton className="h-3 w-24 sm:w-48 rounded hidden sm:block" />
                    </div>
                  </div>
                  <Skeleton className="h-7 sm:h-10 w-16 sm:w-20 rounded" />
                </div>
                <Skeleton className="h-12 sm:h-14 w-full rounded-xl" />
              </div>
              <div className="p-4 sm:p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)] space-y-3">
                <Skeleton className="h-5 w-24 rounded" />
                <Skeleton className="h-3 w-full rounded" />
                <Skeleton className="h-10 w-full rounded-xl" />
                <div className="grid grid-cols-2 gap-2.5">
                  <Skeleton className="h-14 rounded-xl" />
                  <Skeleton className="h-14 rounded-xl" />
                </div>
              </div>
            </div>
            {/* History section */}
            <div className="p-4 sm:p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)] space-y-3 sm:space-y-4">
              <Skeleton className="h-5 sm:h-6 w-28 sm:w-36 rounded" />
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 sm:p-4 rounded-xl bg-[rgba(7,10,18,0.5)]">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <Skeleton className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-3 sm:h-4 w-24 sm:w-32 rounded" />
                      <Skeleton className="h-2.5 sm:h-3 w-16 sm:w-20 rounded" />
                    </div>
                  </div>
                  <Skeleton className="h-5 sm:h-6 w-10 sm:w-12 rounded" />
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!user) return null;

  const userName = user.user_metadata?.name || user.email?.split('@')[0] || t('dashboard.member');
  const joinDate = new Date(user.created_at).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', { month: 'long', year: 'numeric' });
  const availableRedemptions = getAvailableRedemptions(150);

  return (
    <div className="min-h-screen" style={{ background: '#0C090E' }}>
      <div className="absolute inset-0 grid-overlay opacity-60" />

      {/* Mobile header */}
      <nav className="lg:hidden relative z-50 bg-[rgba(7,10,18,0.95)] backdrop-blur-sm border-b border-[rgba(244,246,250,0.06)]">
        <div className="flex items-center justify-between px-4 py-3">
          <a href="/" className="flex items-center justify-center w-9 h-9 rounded-xl bg-[rgba(244,246,250,0.06)] text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors" aria-label={t('dashboard.backToShop')}>
            <ArrowLeft className="w-5 h-5" />
          </a>
          <a href="/" className="flex flex-col items-center">
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8B5CF6] mt-0.5">{t('dashboard.title')}</span>
          </a>
          <div className="flex items-center gap-1.5">
            {myPromoter && (
              <a href="/promoter" className="w-9 h-9 rounded-xl bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.2)] flex items-center justify-center text-[#22C55E]" aria-label="Promoter panel">
                <TrendingUp className="w-4 h-4" />
              </a>
            )}
            {isAdminUser && (
              <a href="/admin/dashboard" className="w-9 h-9 rounded-xl bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.2)] flex items-center justify-center text-[#EF4444]" aria-label="Admin panel">
                <Shield className="w-4 h-4" />
              </a>
            )}
            <button onClick={handleLogout} className="w-9 h-9 rounded-xl bg-[rgba(244,246,250,0.06)] flex items-center justify-center text-[#A9B3C7] hover:text-[#EF4444] transition-colors" aria-label={t('dashboard.logout')}>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex justify-end gap-2 px-4 pb-3">
          <CurrencyDropdown variant="inline" />
        </div>
      </nav>

      {/* Desktop header */}
      <nav className="hidden lg:block relative z-50 px-12 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <CurrencyDropdown variant="inline" />
            {myPromoter && (
              <a href="/promoter" className="flex items-center gap-2 text-sm px-3 py-2 rounded-full bg-[rgba(34,197,94,0.12)] border border-[rgba(34,197,94,0.25)] text-[#22C55E] hover:bg-[rgba(34,197,94,0.2)] transition-colors">
                {t('dashboard.promoterPanel')}
              </a>
            )}
            {isAdminUser && (
              <a href="/admin/dashboard" className="flex items-center gap-2 text-sm px-3 py-2 rounded-full bg-[rgba(239,68,68,0.12)] border border-[rgba(239,68,68,0.25)] text-[#EF4444] hover:bg-[rgba(239,68,68,0.2)] transition-colors">
                {t('dashboard.adminPanel')}
              </a>
            )}
            <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-[#A9B3C7] hover:text-[#EF4444] transition-colors">
              <LogOut className="w-4 h-4" /> {t('dashboard.logout')}
            </button>
            <a href="/" className="flex items-center gap-2 text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
              <ArrowLeft className="w-4 h-4" /> {t('dashboard.backToShopLink')}
            </a>
          </div>
        </div>
      </nav>

      <main className="relative z-10 px-4 lg:px-12 py-5 lg:py-20">
        <div className="max-w-6xl mx-auto">
          {/* Profile hero — mobile */}
          <div className="lg:hidden mb-4 p-4 rounded-2xl bg-[rgba(17,24,39,0.7)] border border-[rgba(244,246,250,0.08)] flex items-center gap-3">
            <div className="shrink-0 w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-lg select-none" style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #FF72A7 100%)' }}>
              {userName ? userName.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2) : <User className="w-6 h-6" />}
            </div>
            <div className="min-w-0">
              <p className="text-base font-semibold text-[#F4F6FA] truncate">{userName}</p>
              <p className="text-xs text-[#A9B3C7]">{t('dashboard.memberSince', { date: joinDate })}</p>
            </div>
            <a href="/settings" className="ml-auto shrink-0 w-9 h-9 rounded-xl bg-[rgba(244,246,250,0.06)] flex items-center justify-center text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors" aria-label={t('dashboard.settings')}>
              <User className="w-4 h-4" />
            </a>
          </div>
          {/* Desktop welcome */}
          <div className="hidden lg:block mb-8">
            <h1 className="text-4xl font-bold text-[#F4F6FA] mb-2">
              {t('dashboard.welcomeBack')}<span className="gradient-text">{userName}</span>
            </h1>
            <p className="text-[#A9B3C7]">{t('dashboard.memberSince', { date: joinDate })}</p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4 mb-5 lg:mb-8">
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]">
              <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF72A7] mb-1.5 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-[#F4F6FA]">{paidOrderCount}</p>
              <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('dashboard.orders')}</p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]">
              <History className="w-5 h-5 sm:w-6 sm:h-6 text-[#8B5CF6] mb-1.5 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-[#F4F6FA]">{formatSelectedCurrency(totalSpent)}</p>
              <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('dashboard.spent')}</p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.2)]">
              <Tag className="w-5 h-5 sm:w-6 sm:h-6 text-[#22C55E] mb-1.5 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-[#22C55E]">{formatSelectedCurrency(0)}</p>
              <p className="text-[10px] sm:text-xs text-[#22C55E]">{t('dashboard.saved')}</p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]">
              <Star className="w-5 h-5 sm:w-6 sm:h-6 text-[#F59E0B] mb-1.5 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-[#F4F6FA]">{reviewCount}</p>
              <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('dashboard.reviews')}</p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[rgba(139,92,246,0.2)] to-[rgba(255,114,167,0.2)] border border-[rgba(139,92,246,0.3)]">
              <Gift className="w-5 h-5 sm:w-6 sm:h-6 text-[#8B5CF6] mb-1.5 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-[#F4F6FA]">{balance.toLocaleString()}</p>
              <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('dashboard.points')}</p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#22C55E] flex items-center justify-center mb-1.5 sm:mb-2">
                <span className="text-[8px] sm:text-[10px] text-[#0C090E] font-bold">✓</span>
              </div>
              <p className="text-lg sm:text-2xl font-bold text-[#F4F6FA]">{t('dashboard.active')}</p>
              <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('dashboard.status')}</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-4 lg:gap-6 mb-5 lg:mb-8">
            <div className="lg:col-span-2 p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-[rgba(139,92,246,0.15)] to-[rgba(255,114,167,0.15)] border border-[rgba(139,92,246,0.3)]">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#FF72A7] flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-xl font-semibold text-[#F4F6FA]">{t('dashboard.rewardsTitle')}</h2>
                    <p className="text-xs sm:text-sm text-[#A9B3C7] hidden sm:block">{t('dashboard.rewardsSubtitle')}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl sm:text-3xl font-bold text-[#F4F6FA]">{balance.toLocaleString()}</p>
                  <p className="text-[10px] sm:text-sm text-[#A9B3C7]">{t('dashboard.points')}</p>
                </div>
              </div>
              <div className="p-3 sm:p-4 rounded-xl bg-[rgba(7,10,18,0.5)] mb-4 sm:mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm text-[#A9B3C7]">{t('dashboard.pointsValue')}</span>
                  <span className="text-lg sm:text-2xl font-bold text-[#22C55E]">{formatSelectedCurrency(getPointsValue(balance))}</span>
                </div>
              </div>
              <div className="mb-4">
                <button onClick={() => setShowRedemptionInfo(!showRedemptionInfo)} className="flex items-center gap-2 text-xs sm:text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors mb-3 active:scale-[0.98]">
                  <span>{t('dashboard.redemptionOptions')}</span>
                  {showRedemptionInfo ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showRedemptionInfo && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4">
                    {REDEMPTION_TIERS.map((tier) => {
                      const canRedeem = balance >= tier.points;
                      return (
                        <div
                          key={tier.points}
                          className={`p-2.5 sm:p-3 rounded-xl border text-center transition-all active:scale-[0.97] ${canRedeem ? 'bg-[rgba(34,197,94,0.1)] border-[rgba(34,197,94,0.3)] cursor-pointer hover:bg-[rgba(34,197,94,0.2)]' : 'bg-[rgba(7,10,18,0.5)] border-[rgba(244,246,250,0.08)] opacity-50'}`}
                          onClick={() => canRedeem && handleRedeem(tier)}
                        >
                          <p className="text-base sm:text-lg font-bold text-[#F4F6FA]">{tier.points}</p>
                          <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('dashboard.ptsOff', { amount: formatSelectedCurrency(tier.value) })}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              {availableRedemptions.length > 0 && (
                <div className="p-3 sm:p-4 rounded-xl bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.2)]">
                  <p className="text-xs sm:text-sm text-[#22C55E] mb-2 sm:mb-3">{t('dashboard.youCanRedeem')}</p>
                  <div className="flex flex-wrap gap-2">
                    {availableRedemptions.map((tier) => (
                      <button key={tier.points} onClick={() => handleRedeem(tier)} className="px-3 sm:px-4 py-2 rounded-lg bg-[#22C55E] text-[#0C090E] text-xs sm:text-sm font-medium hover:bg-[#16A34A] active:scale-[0.97] transition-all">
                        {t('dashboard.offPts', { amount: formatSelectedCurrency(tier.value), points: tier.points })}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-[rgba(244,246,250,0.08)]">
                <p className="text-xs sm:text-sm font-medium text-[#F4F6FA] mb-2 sm:mb-3">{t('dashboard.howToEarn')}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#A9B3C7]">
                    <TrendingUp className="w-4 h-4 text-[#22C55E] shrink-0" />
                    <span>{t('dashboard.pointPerSpend', { amount: formatSelectedCurrency(1) })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#A9B3C7]">
                    <User className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                    <span>{t('dashboard.ptsForSignup', { points: BONUS_POINTS.ACCOUNT_CREATION })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#A9B3C7]">
                    <ShoppingBag className="w-4 h-4 text-[#F59E0B] shrink-0" />
                    <span>{t('dashboard.ptsFirstOrder', { points: BONUS_POINTS.FIRST_PURCHASE })}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]">
              <div className="flex items-center gap-3 mb-3 sm:mb-4">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF72A7]" />
                <h3 className="text-base sm:text-lg font-semibold text-[#F4F6FA]">{t('dashboard.referAndEarn')}</h3>
              </div>
              <p className="text-xs sm:text-sm text-[#A9B3C7] mb-3 sm:mb-4">
                {t('dashboard.referSubtitle', { give: BONUS_POINTS.REFERRAL, get: BONUS_POINTS.REFERRAL })}
              </p>
              <div className="p-2.5 sm:p-3 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.08)] mb-3 sm:mb-4">
                <div className="flex items-center gap-2">
                  <input type="text" value={user?.id ? generateReferralLink(user.id) : ''} readOnly className="flex-1 bg-transparent text-xs sm:text-sm text-[#A9B3C7] outline-none min-w-0 truncate" />
                  <button onClick={handleCopyReferral} className="p-2 rounded-lg bg-[rgba(139,92,246,0.2)] text-[#8B5CF6] hover:bg-[rgba(139,92,246,0.3)] active:scale-95 transition-all shrink-0">
                    {copiedReferral ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <form onSubmit={handleCreateReferral} className="mb-3 sm:mb-4">
                <div className="flex gap-2">
                  <input type="email" value={referralEmail} onChange={(e) => setReferralEmail(e.target.value)} placeholder={t('dashboard.friendsEmail')} className="flex-1 px-3 py-2.5 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.1)] text-sm text-[#F4F6FA] text-base placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7]" />
                  <button type="submit" disabled={!referralEmail} className="px-4 py-2.5 rounded-xl bg-[#FF72A7] text-[#0C090E] text-sm font-medium hover:bg-[#26b89e] active:scale-95 transition-all disabled:opacity-50 shrink-0">{t('dashboard.send')}</button>
                </div>
              </form>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-3 sm:mb-4">
                <div className="p-2.5 sm:p-3 rounded-xl bg-[rgba(7,10,18,0.5)] text-center">
                  <p className="text-lg sm:text-xl font-bold text-[#F4F6FA]">{referrals.length}</p>
                  <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('dashboard.referrals')}</p>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-[rgba(7,10,18,0.5)] text-center">
                  <p className="text-lg sm:text-xl font-bold text-[#22C55E]">{referrals.filter(r => r.status === 'completed').length * BONUS_POINTS.REFERRAL}</p>
                  <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{t('dashboard.ptsEarned')}</p>
                </div>
              </div>
              {referrals.length > 0 && (
                <div className="space-y-1.5 sm:space-y-2 max-h-40 overflow-y-auto">
                  {referrals.map((ref) => (
                    <div key={ref.id} className="flex items-center justify-between p-2 rounded-lg bg-[rgba(7,10,18,0.3)]">
                      <span className="text-xs sm:text-sm text-[#A9B3C7] truncate min-w-0">{ref.email}</span>
                      <span className={`text-[10px] sm:text-xs px-2 py-0.5 rounded-full shrink-0 ml-2 ${ref.status === 'completed' ? 'bg-[rgba(34,197,94,0.2)] text-[#22C55E]' : 'bg-[rgba(245,158,11,0.2)] text-[#F59E0B]'}`}>{ref.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {transactions.length > 0 && (
            <div className="p-4 sm:p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)] mb-5 lg:mb-8">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex items-center gap-2 sm:gap-3">
                  <History className="w-4 h-4 sm:w-5 sm:h-5 text-[#8B5CF6]" />
                  <h2 className="text-base sm:text-xl font-semibold text-[#F4F6FA]">{t('dashboard.pointsHistory')}</h2>
                </div>
                <div className="text-xs sm:text-sm text-[#A9B3C7]">{t('dashboard.lifetime')} <span className="text-[#F4F6FA] font-medium">{lifetimePoints.toLocaleString()}</span></div>
              </div>
              <div className="space-y-2 sm:space-y-3">
                {displayedTransactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between gap-3 p-3 sm:p-4 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.05)]">
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[rgba(17,24,39,0.8)] flex items-center justify-center shrink-0">{getTransactionIcon(tx.type)}</div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-[#F4F6FA] truncate">{getTransactionLabel(tx.type, tx.description)}</p>
                        <p className="text-[10px] sm:text-xs text-[#A9B3C7] truncate">{tx.description !== getTransactionLabel(tx.type, tx.description) ? tx.description + ' · ' : ''}{formatDate(tx.date)}</p>
                      </div>
                    </div>
                    <span className={`text-sm sm:text-lg font-bold shrink-0 ${getTransactionColor(tx.type)}`}>{tx.points > 0 ? '+' : ''}{tx.points}</span>
                  </div>
                ))}
              </div>
              {transactions.length > 5 && (
                <button onClick={() => setShowAllTransactions(!showAllTransactions)} className="w-full mt-3 sm:mt-4 py-3 text-xs sm:text-sm text-[#A9B3C7] hover:text-[#F4F6FA] active:scale-[0.98] transition-all rounded-xl">
                  {showAllTransactions ? t('dashboard.showLess') : t('dashboard.showAll', { count: transactions.length })}
                </button>
              )}
            </div>
          )}

          <div className="p-4 sm:p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <History className="w-4 h-4 sm:w-5 sm:h-5 text-[#8B5CF6]" />
              <h2 className="text-base sm:text-xl font-semibold text-[#F4F6FA]">{t('dashboard.purchaseHistory')}</h2>
            </div>
            {ordersLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="p-3 sm:p-4 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.08)] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-28 rounded" />
                        <Skeleton className="h-3 w-20 rounded" />
                      </div>
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </div>
                    <div className="flex gap-1.5">
                      <Skeleton className="h-5 w-20 rounded-md" />
                      <Skeleton className="h-5 w-16 rounded-md" />
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[rgba(244,246,250,0.08)]">
                      <Skeleton className="h-3 w-8 rounded" />
                      <Skeleton className="h-5 w-14 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingBag className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-[rgba(244,246,250,0.2)] mb-3" />
                <p className="text-sm text-[#A9B3C7]">{t('dashboard.noOrders')}</p>
                <a href="/" className="text-[#FF72A7] hover:underline text-sm mt-2 inline-block">{t('dashboard.startShopping')}</a>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => {
                  const items = Array.isArray(order.items) ? order.items : [];
                  const itemLabels = items.map((item: any) =>
                    typeof item === 'string' ? item : [item.name, item.quantity].filter(Boolean).join(' × ')
                  );
                  return (
                    <div key={order.id} className="p-3 sm:p-4 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.08)]">
                      <div className="flex items-center justify-between mb-2 sm:mb-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-semibold text-[#F4F6FA] font-mono truncate">{formatOrderNumberDisplay(order.order_number) || order.id}</p>
                          <p className="text-[10px] sm:text-xs text-[#A9B3C7]">{new Date(order.created_at).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                        </div>
                        <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium whitespace-nowrap shrink-0 ml-2 ${order.status === 'Delivered' || order.status === 'delivered' ? 'bg-[rgba(34,197,94,0.15)] text-[#22C55E]' : 'bg-[rgba(245,158,11,0.15)] text-[#F59E0B]'}`}>{translateOrderStatus(order.status)}</span>
                      </div>
                      <div className="mb-2 sm:mb-3">
                        <div className="flex flex-wrap gap-1.5">
                          {itemLabels.length > 0 ? itemLabels.map((label, idx) => (
                            <span key={idx} className="px-2 py-0.5 sm:py-1 rounded-md bg-[rgba(139,92,246,0.1)] text-[#8B5CF6] text-[10px] sm:text-xs">{label}</span>
                          )) : (
                            <span className="text-[10px] sm:text-xs text-[#A9B3C7]">—</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-[rgba(244,246,250,0.08)]">
                        <span className="text-xs text-[#A9B3C7]">{t('dashboard.total')}</span>
                        <span className="text-base sm:text-lg font-bold text-[#FF72A7]">{formatSelectedCurrency(Number(order.total ?? 0))}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 sm:mt-6 p-4 sm:p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)]">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <Star className="w-4 h-4 sm:w-5 sm:h-5 text-[#F59E0B]" />
              <h3 className="text-base sm:text-xl font-semibold text-[#F4F6FA]">{t('dashboard.yourReviews')}</h3>
            </div>

            {userReviewsLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="p-3 sm:p-4 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.08)] space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-1.5 flex-1">
                        <Skeleton className="h-4 w-28 sm:w-36 rounded" />
                        <Skeleton className="h-3 w-20 sm:w-28 rounded" />
                      </div>
                      <div className="text-right space-y-1.5">
                        <Skeleton className="h-4 w-8 rounded ml-auto" />
                        <Skeleton className="h-3 w-14 rounded ml-auto" />
                      </div>
                    </div>
                    <Skeleton className="h-10 w-full rounded" />
                  </div>
                ))}
              </div>
            ) : userReviews.length === 0 ? (
              <div className="text-center py-6 sm:py-8">
                <Star className="w-8 h-8 sm:w-10 sm:h-10 mx-auto text-[rgba(244,246,250,0.15)] mb-2" />
                <p className="text-sm text-[#A9B3C7]">{t('dashboard.noReviewsYet')}</p>
              </div>
            ) : (
              <div className="space-y-2.5 sm:space-y-4">
                {userReviews.slice(0, 5).map((r: any) => (
                  <div key={r.id} className="p-3 sm:p-4 rounded-xl bg-[rgba(7,10,18,0.5)] border border-[rgba(244,246,250,0.08)]">
                    <div className="flex items-center justify-between gap-3 mb-1.5 sm:mb-2">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-[#F4F6FA] truncate">{r.title || t('dashboard.review')}</p>
                        <p className="text-[10px] sm:text-xs text-[#A9B3C7] truncate">
                          {r.products?.name || t('dashboard.unknownProduct')}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-[#F59E0B] font-medium">{r.rating}★</p>
                        <p className="text-[10px] text-[#A9B3C7]">{new Date(r.created_at).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB')}</p>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[#A9B3C7] whitespace-pre-wrap line-clamp-3">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 sm:mt-6 p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-[rgba(255,114,167,0.1)] to-[rgba(139,92,246,0.1)] border border-[rgba(255,114,167,0.2)]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-[#F4F6FA] mb-1">{t('dashboard.shareExperience')}</h3>
                <p className="text-xs sm:text-sm text-[#A9B3C7]">{t('dashboard.shareExperienceSubtitle')}</p>
              </div>
              <button
                type="button"
                onClick={openReviewModal}
                className="w-full sm:w-auto btn-primary whitespace-nowrap flex items-center justify-center gap-2 py-3 sm:py-2.5 active:scale-[0.97] transition-all"
              >
                <Star className="w-4 h-4" /> {t('dashboard.writeReview')}
              </button>
            </div>
          </div>

          {reviewModalOpen && (
            <div
              className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm"
              style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
              onClick={closeReviewModal}
            >
              <div
                className="relative w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-[#111827] border border-[rgba(244,246,250,0.12)] border-b-0 sm:border-b shadow-xl flex flex-col max-h-[85vh] sm:max-h-[min(90vh,32rem)]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-10 h-1 rounded-full bg-[rgba(244,246,250,0.15)] mx-auto mt-2 sm:hidden" />
                <div className="flex items-center justify-between flex-shrink-0 px-4 py-3 sm:px-5 sm:py-4 border-b border-[rgba(244,246,250,0.08)]">
                  <h3 className="text-base sm:text-lg font-semibold text-[#F4F6FA]">{t('dashboard.writeReview')}</h3>
                  <button type="button" onClick={closeReviewModal} className="p-1.5 sm:p-2 rounded-lg text-[#A9B3C7] hover:text-[#F4F6FA] hover:bg-[rgba(244,246,250,0.08)] transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleSubmitReview} className="flex flex-col flex-1 min-h-0 overflow-hidden">
                  <div className="flex-1 overflow-y-auto px-4 py-3 sm:px-5 sm:py-4 space-y-3">
                    {reviewSuccess ? (
                      <div className="py-6 text-center">
                        <Check className="w-10 h-10 mx-auto text-[#22C55E] mb-2" />
                        <p className="text-sm text-[#F4F6FA] font-medium">{t('dashboard.thankYouReview')}</p>
                      </div>
                    ) : reviewableProducts.length === 0 ? (
                      <div className="py-6 text-center">
                        <ShoppingBag className="w-10 h-10 mx-auto text-[rgba(244,246,250,0.2)] mb-2" />
                        <p className="text-xs sm:text-sm text-[#A9B3C7]">{t('dashboard.purchaseToReview')}</p>
                      </div>
                    ) : (
                      <>
                        {reviewError && (
                          <div className="p-2.5 rounded-xl bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.2)]">
                            <p className="text-xs text-[#EF4444]">{reviewError}</p>
                          </div>
                        )}
                        <div className="space-y-3">
                          <div>
                            <label className="block text-[10px] sm:text-xs uppercase tracking-wider font-semibold text-[#A9B3C7] mb-1.5">{t('dashboard.product')}</label>
                            <select
                              value={reviewProductId}
                              onChange={(e) => setReviewProductId(e.target.value)}
                              className="w-full px-3 py-3 rounded-xl bg-[rgba(7,10,18,0.6)] border border-[rgba(244,246,250,0.1)] text-[#F4F6FA] text-base focus:outline-none focus:border-[#FF72A7] transition-colors appearance-none"
                            >
                              {reviewableProducts.map((p) => (
                                <option key={p.product_id} value={p.product_id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] sm:text-xs uppercase tracking-wider font-semibold text-[#A9B3C7] mb-1.5">{t('dashboard.rating')}</label>
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setReviewRating(star)}
                                  className="p-1 rounded-lg focus:outline-none focus:ring-2 ring-[#FF72A7] active:scale-90 transition-transform"
                                >
                                  <Star className={`w-8 h-8 ${star <= reviewRating ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[rgba(244,246,250,0.15)]'}`} />
                                </button>
                              ))}
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] sm:text-xs uppercase tracking-wider font-semibold text-[#A9B3C7] mb-1.5">{t('dashboard.titleOptional')}</label>
                            <input
                              type="text"
                              value={reviewTitle}
                              onChange={(e) => setReviewTitle(e.target.value)}
                              placeholder={t('dashboard.titlePlaceholder')}
                              className="w-full px-3 py-3 rounded-xl bg-[rgba(7,10,18,0.6)] border border-[rgba(244,246,250,0.1)] text-[#F4F6FA] text-base placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] sm:text-xs uppercase tracking-wider font-semibold text-[#A9B3C7] mb-1.5">{t('dashboard.yourReview')}</label>
                            <textarea
                              value={reviewComment}
                              onChange={(e) => setReviewComment(e.target.value)}
                              required
                              rows={3}
                              placeholder={t('dashboard.reviewPlaceholder')}
                              className="w-full px-3 py-3 rounded-xl bg-[rgba(7,10,18,0.6)] border border-[rgba(244,246,250,0.1)] text-[#F4F6FA] text-base placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors resize-none"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="flex-shrink-0 flex gap-2 p-4 sm:p-5 pt-3 border-t border-[rgba(244,246,250,0.08)] bg-[#111827] pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-5">
                    <button type="button" onClick={closeReviewModal} className="flex-1 py-3 rounded-xl border border-[rgba(244,246,250,0.2)] text-sm text-[#A9B3C7] hover:bg-[rgba(244,246,250,0.06)] active:scale-[0.97] transition-all">
                      {t('dashboard.cancel')}
                    </button>
                    <button type="submit" disabled={reviewSubmitting} className="flex-1 py-3 rounded-xl bg-[#FF72A7] text-[#0C090E] text-sm font-semibold hover:bg-[#26b89e] disabled:opacity-50 active:scale-[0.97] transition-all">
                      {reviewSubmitting ? t('dashboard.submitting') : t('dashboard.submit')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
