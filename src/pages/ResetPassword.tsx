import { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, CheckCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { request, sessionStore } from '@/lib/api/client';
import type { AuthSession } from '@/lib/api/auth';
import { useLanguage } from '@/context/LanguageContext';

export default function ResetPassword() {
  const { t } = useLanguage();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Recovery JWT from email link (`?token=`) */
  const [recoveryToken, setRecoveryToken] = useState<string | null>(null);
  const [linkReady, setLinkReady] = useState(false);
  const [isValidLink, setIsValidLink] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const t = params.get('token');
        if (t) {
          if (!cancelled) {
            setRecoveryToken(t);
            setIsValidLink(true);
          }
          return;
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!cancelled) {
          setIsValidLink(!!session);
        }
      } finally {
        if (!cancelled) setLinkReady(true);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError(t('resetPassword.errorMismatch'));
      return;
    }

    if (password.length < 8) {
      setError(t('resetPassword.errorMinLength'));
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (recoveryToken) {
        const { data, error: reqErr } = await request<{
          user?: unknown;
          session?: AuthSession;
        }>({
          path: '/api/auth/user',
          method: 'PATCH',
          body: { password },
          auth: false,
          headers: { Authorization: `Bearer ${recoveryToken}` },
        });

        if (reqErr) {
          setError(reqErr.message);
        } else {
          if (data?.session) {
            sessionStore.write(data.session);
          }
          setIsSuccess(true);
        }
      } else {
        const { error: upErr } = await supabase.auth.updateUser({
          password: password,
        });

        if (upErr) {
          setError(upErr.message);
        } else {
          setIsSuccess(true);
        }
      }
    } catch {
      setError(t('resetPassword.errorGeneric'));
    } finally {
      setIsLoading(false);
    }
  };

  if (!linkReady) {
    return (
      <div className="min-h-screen flex items-center justify-center" >
        <Loader2 className="w-10 h-10 acento animate-spin" aria-label={t('common.loading')} />
      </div>
    );
  }

  if (!isValidLink) {
    return (
      <div className="min-h-screen" >
        
        
        <main className="relative z-10 px-6 lg:px-12 py-12 lg:py-20">
          <div className="max-w-md mx-auto text-center">
            <div className="p-6 sm:p-8 rounded-2xl seda border borde">
              <h1 className="text-2xl font-bold tinta mb-4">{t('resetPassword.invalidTitle')}</h1>
              <p className="suave mb-6">
                {t('resetPassword.invalidBody')}
              </p>
              <a
                href="/forgot-password"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl accion tinta font-medium  transition-colors"
              >
                {t('resetPassword.requestNewLink')}
              </a>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen" >
      {/* Grid Overlay */}
      

      {/* Navigation */}
      

      {/* Main Content */}
      <main className="relative z-10 px-6 lg:px-12 py-12 lg:py-20">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <span className="eyebrow mb-4 block">{t('resetPassword.eyebrow')}</span>
            <h1 className="text-3xl sm:text-4xl font-bold tinta mb-2">
              {isSuccess ? t('resetPassword.titleSuccess') : t('resetPassword.titleForm')}
            </h1>
            <p className="suave">
              {isSuccess
                ? t('resetPassword.subtitleSuccess')
                : t('resetPassword.subtitleForm')}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 rounded-xl seda border borde">
              <p className="text-sm acento">{error}</p>
            </div>
          )}

          {/* Form */}
          {!isSuccess ? (
            <div className="p-6 sm:p-8 rounded-2xl papel border borde">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="ResetPassword1" className="block text-sm suave mb-2">{t('resetPassword.labelNewPassword')}</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 suave" />
                    <input id="ResetPassword1"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={8}
                      className="w-full pl-12 pr-12 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors"
                      placeholder={t('common.passwordPlaceholder')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 suave "
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="text-xs suave mt-1">{t('resetPassword.hintMinLength')}</p>
                </div>

                <div>
                  <label htmlFor="ResetPassword2" className="block text-sm suave mb-2">{t('resetPassword.labelConfirmPassword')}</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 suave" />
                    <input id="ResetPassword2"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors"
                      placeholder={t('common.passwordPlaceholder')}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl accion tinta font-medium  transition-colors disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t('resetPassword.submitUpdating')}
                    </>
                  ) : (
                    t('resetPassword.submitUpdate')
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="p-6 sm:p-8 rounded-2xl seda border borde text-center">
              <CheckCircle className="w-16 h-16 mx-auto acento mb-4" />
              <p className="tinta mb-6">
                {t('resetPassword.successBody')}
              </p>
              <a
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl accion tinta font-medium  transition-colors"
              >
                {t('resetPassword.goToLogin')}
              </a>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
