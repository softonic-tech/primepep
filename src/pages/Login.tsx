import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, ShoppingBag, History, Star, Gift, TrendingUp, Users, Award } from 'lucide-react';
import { useRewards, REDEMPTION_TIERS, BONUS_POINTS } from '@/context/RewardsContext';
import { supabase, signUp, signIn, getCurrentUser } from '@/lib/supabase';
import { checkIsAdmin } from '@/lib/supabase-db';
import { sendSignUpWelcome } from '@/lib/email';
import { useCurrency } from '@/context/CurrencyContext';
import { useLanguage } from '@/context/LanguageContext';

export default function Login() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const { format: formatSelectedCurrency } = useCurrency();

  useRewards();

  /** Replace Supabase's terse "Email not confirmed" with clearer storefront copy. */
  const friendlyAuthErrorMessage = (raw: string | undefined | null): string => {
    const m = (raw || '').trim();
    if (/email\s+not\s+confirmed/i.test(m)) return t('login.errorEmailNotConfirmed');
    return m || t('login.errorGeneric');
  };

  const checkUser = useCallback(async () => {
    const currentUser = await getCurrentUser();
    if (currentUser) {
      localStorage.setItem('primepep_logged_in', 'true');
      navigate('/dashboard');
      return;
    }
    localStorage.removeItem('primepep_logged_in');
    setIsLoading(false);
  }, [navigate]);

  // Check for existing session on mount
  useEffect(() => {
    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      void event;
      const nextUser = session?.user ?? null;
      if (nextUser) {
        localStorage.setItem('primepep_logged_in', 'true');
        navigate('/dashboard');
      } else {
        localStorage.removeItem('primepep_logged_in');
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [checkUser, navigate]);

  const REF_STORAGE_KEY = 'primepep_ref';

  /** Get referrer user id from URL (?ref=...) or sessionStorage (so ref survives navigation from home to login). */
  const getReferrerIdFromUrl = (): string | null => {
    const hash = window.location.hash || '';
    const search = window.location.search || '';
    const hashQuery = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '';
    const params = new URLSearchParams(hashQuery || search);
    let ref = params.get('ref');
    if (ref && /^[0-9a-f-]{36}$/i.test(ref)) {
      try {
        sessionStorage.setItem(REF_STORAGE_KEY, ref);
      } catch (err) {
        void err;
      }
      return ref;
    }
    try {
      ref = sessionStorage.getItem(REF_STORAGE_KEY);
      return ref && /^[0-9a-f-]{36}$/i.test(ref) ? ref : null;
    } catch (err) {
      void err;
      return null;
    }
  };

  /** Clear stored ref after use (so we don't award twice). */
  const clearStoredRef = () => {
    try {
      sessionStorage.removeItem(REF_STORAGE_KEY);
    } catch (err) {
      void err;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    if (!import.meta.env.VITE_API_URL) {setError('El servicio de cuentas no está configurado.'); setIsLoading(false);return;}
    setError(null);

    try {
      if (isSignUp) {
        const referrerId = getReferrerIdFromUrl();
        // Store referrer_id in user metadata so referral is created when account is confirmed (works with Supabase email confirmation)
        const { error: signUpError } = await signUp(formData.email, formData.password, {
          name: formData.name,
          ...(referrerId ? { referrer_id: referrerId } : {}),
        });

        if (signUpError) {
          setError(friendlyAuthErrorMessage(signUpError.message));
          return;
        }

        // Auto sign in after signup (if email confirmation is disabled)
        const { error: signInError } = await signIn(formData.email, formData.password);
        if (signInError) {
          setError(friendlyAuthErrorMessage(signInError.message));
          return;
        }
        // If signed in immediately (no email confirm), referral will be created by RewardsContext from user_metadata
        void sendSignUpWelcome(formData.email, formData.name);
        clearStoredRef();
      } else {
        // Sign in
        const { error: signInError } = await signIn(formData.email, formData.password);
        if (signInError) {
          setError(friendlyAuthErrorMessage(signInError.message));
          return;
        }
      }
      // Check if logged-in user is admin → redirect accordingly
      const signedInUser = await getCurrentUser();
      if (signedInUser && await checkIsAdmin(signedInUser.id)) {
        localStorage.setItem('primepep_is_admin', 'true');
      } else {
        localStorage.removeItem('primepep_is_admin');
      }
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : typeof err === 'string' ? err : JSON.stringify(err);
      setError(friendlyAuthErrorMessage(msg));
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" >
        <div className="w-8 h-8 border-2 border-[#FF72A7] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }


  return (
    <div className="min-h-screen flex flex-col" >
      {/* Grid Overlay */}
      

      {/* Navigation */}
      

      {/* Main Content */}
      <main className="relative z-10 px-6 lg:px-12 py-6 lg:py-8 flex-1 flex items-center">
        <div className="max-w-md mx-auto w-full">
          {/* Header */}
          <div className="text-center mb-5">
            <span className="eyebrow mb-2 block">{t('login.eyebrow')}</span>
            <h1 className="text-3xl sm:text-4xl font-bold tinta mb-2">
              {isSignUp ? t('login.titleSignUp') : t('login.titleSignIn')}
            </h1>
            <p className="suave">
              {isSignUp
                ? t('login.subtitleSignUp')
                : t('login.subtitleSignIn')}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 rounded-xl seda border borde">
              <p className="text-sm acento">{error}</p>
            </div>
          )}

          {/* Form */}
          <div className="p-5 sm:p-6 rounded-2xl papel border borde">
            <form onSubmit={handleSubmit} className="space-y-5">
              {!import.meta.env.VITE_API_URL && <p role="status">Modo de demostración. Las cuentas requieren conexión al servidor.</p>}
              {isSignUp && (
                <div>
                  <label htmlFor="Login1" className="block text-sm suave mb-2">{t('login.labelFullName')}</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 suave" />
                    <input id="Login1"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="w-full pl-12 pr-4 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors"
                      placeholder={t('login.placeholderName')}
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="Login2" className="block text-sm suave mb-2">{t('login.labelEmail')}</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 suave" />
                  <input id="Login2"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full pl-12 pr-4 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors"
                    placeholder={t('common.emailPlaceholder')}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="Login3" className="text-sm suave">{t('login.labelPassword')}</label>
                  {!isSignUp && (
                    <a href="/forgot-password" className="text-xs acento hover:underline">
                      {t('login.forgotPassword')}
                    </a>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 suave" />
                  <input id="Login3"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    minLength={8}
                    className="w-full pl-12 pr-12 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors"
                    placeholder={t('common.passwordPlaceholder')}
                  />
                  <button
                    type="button"
                    aria-label={showPassword?'Ocultar contraseña':'Mostrar contraseña'} onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 suave  transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 accion tinta "
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    {isSignUp ? t('login.submitCreating') : t('login.submitSigningIn')}
                  </>
                ) : (
                  <>
                    {isSignUp ? t('login.submitCreateAccount') : t('login.submitSignIn')}
                  </>
                )}
              </button>
            </form>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t borde" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 papel text-xs suave">{t('login.dividerOr')}</span>
              </div>
            </div>

            <p className="text-center text-sm suave">
              {isSignUp ? t('login.promptHasAccount') : t('login.promptNoAccount')}{' '}
              <button
                type="button"
                onClick={() => {setIsSignUp(!isSignUp); setError(null)}}
                className="acento hover:underline font-medium"
              >
                {isSignUp ? t('login.toggleSignIn') : t('login.toggleCreateAccount')}
              </button>
            </p>
          </div>

          <details className="ventajas"><summary>Ventajas de tu cuenta</summary><div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl papel border borde text-center">
              <History className="w-6 h-6 acento mx-auto mb-2" />
              <p className="text-sm tinta font-medium">{t('login.featureTrackOrders')}</p>
              <p className="text-xs suave">{t('login.featureTrackOrdersDesc')}</p>
            </div>
            <div className="p-3 rounded-xl papel border borde text-center">
              <Star className="w-6 h-6 acento mx-auto mb-2" />
              <p className="text-sm tinta font-medium">{t('login.featureReviews')}</p>
              <p className="text-xs suave">{t('login.featureReviewsDesc')}</p>
            </div>
            <div className="p-3 rounded-xl papel border borde text-center">
              <Gift className="w-6 h-6 acento mx-auto mb-2" />
              <p className="text-sm tinta font-medium">{t('login.featureEarnPoints')}</p>
              <p className="text-xs suave">{t('login.featureEarnPointsDesc', { amount: formatSelectedCurrency(1) })}</p>
            </div>
            <div className="p-3 rounded-xl papel border borde text-center">
              <Award className="w-6 h-6 acento mx-auto mb-2" />
              <p className="text-sm tinta font-medium">{t('login.featureRewards')}</p>
              <p className="text-xs suave">{t('login.featureRewardsDesc')}</p>
            </div>
          </div>

          {/* Rewards Preview */}
          <div className="mt-5 p-5 rounded-2xl seda border borde">
            <div className="flex items-center gap-3 mb-3">
              <Award className="w-6 h-6 acento" />
              <h3 className="text-lg font-semibold tinta">{t('login.rewardsProgramTitle')}</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 suave">
                <TrendingUp className="w-4 h-4 acento" />
                <span>{t('login.rewardsPointPerSpend', { amount: formatSelectedCurrency(1) })}</span>
              </div>
              <div className="flex items-center gap-2 suave">
                <User className="w-4 h-4 acento" />
                <span>{t('login.rewardsPtsOnSignup', { points: BONUS_POINTS.ACCOUNT_CREATION })}</span>
              </div>
              <div className="flex items-center gap-2 suave">
                <ShoppingBag className="w-4 h-4 acento" />
                <span>{t('login.rewardsPtsFirstOrder', { points: BONUS_POINTS.FIRST_PURCHASE })}</span>
              </div>
              <div className="flex items-center gap-2 suave">
                <Users className="w-4 h-4 acento" />
                <span>{t('login.rewardsPtsPerReferral', { points: BONUS_POINTS.REFERRAL })}</span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t borde">
              <p className="text-xs suave mb-2">{t('login.rewardsRedemptionTiers')}</p>
              <div className="flex flex-wrap gap-2">
                {REDEMPTION_TIERS.map((tier) => (
                  <span
                    key={tier.points}
                    className="px-2 py-1 rounded-md papel text-xs suave"
                  >
                    {t('login.rewardsTierOff', { points: tier.points, amount: formatSelectedCurrency(tier.value) })}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </details></div>
      </main>

      {/* Footer */}
      
    </div>
  );
}
