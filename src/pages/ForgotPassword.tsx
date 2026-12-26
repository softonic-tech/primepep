import { useState } from 'react';
import { Mail, CheckCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/context/LanguageContext';

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        setError(error.message);
      } else {
        setIsSent(true);
      }
    } catch (err) {
      void err;
      setError(t('forgotPassword.errorGeneric'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen" >
      {/* Grid Overlay */}
      

      {/* Navigation */}
      

      {/* Main Content */}
      <main className="relative z-10 px-6 lg:px-12 py-12 lg:py-20">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <span className="eyebrow mb-4 block">{t('forgotPassword.eyebrow')}</span>
            <h1 className="text-3xl sm:text-4xl font-bold tinta mb-2">
              {isSent ? t('forgotPassword.titleSent') : t('forgotPassword.titleForm')}
            </h1>
            <p className="suave">
              {isSent
                ? t('forgotPassword.subtitleSent', { email })
                : t('forgotPassword.subtitleForm')}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 rounded-xl seda border borde">
              <p className="text-sm acento">{error}</p>
            </div>
          )}

          {/* Form */}
          {!isSent ? (
            <div className="p-6 sm:p-8 rounded-2xl papel border borde">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="ForgotPassword1" className="block text-sm suave mb-2">{t('forgotPassword.labelEmail')}</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 suave" />
                    <input id="ForgotPassword1"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors"
                      placeholder={t('common.emailPlaceholder')}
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
                      {t('forgotPassword.submitSending')}
                    </>
                  ) : (
                    t('forgotPassword.submitSendLink')
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="p-6 sm:p-8 rounded-2xl seda border borde text-center">
              <CheckCircle className="w-16 h-16 mx-auto acento mb-4" />
              <p className="tinta mb-4">
                {t('forgotPassword.successInbox')}
              </p>
              <a
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl accion tinta font-medium  transition-colors"
              >
                {t('common.backToLogin')}
              </a>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
