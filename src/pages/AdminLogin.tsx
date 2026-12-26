import { useState } from 'react';
import {

  Shield,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface AdminLoginProps {
  onLogin?: () => void;
}

export default function AdminLogin({ onLogin }: AdminLoginProps) {
  const { t } = useLanguage();
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [show2FA, setShow2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');

  const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'primepep2026',
    role: 'full-admin' as const,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 1000));

    if (credentials.username === ADMIN_CREDENTIALS.username &&
        credentials.password === ADMIN_CREDENTIALS.password) {
      if (show2FA) {
        if (twoFactorCode.length === 6) {
          completeLogin();
        } else {
          setError(t('adminLogin.errorInvalid2fa'));
          setIsLoading(false);
        }
      } else {
        setShow2FA(true);
        setIsLoading(false);
      }
    } else {
      setError(t('adminLogin.errorInvalidCredentials'));
      setIsLoading(false);
    }
  };

  const completeLogin = () => {
    localStorage.setItem('primepep_admin_logged_in', 'true');
    localStorage.setItem('primepep_admin_role', ADMIN_CREDENTIALS.role);
    localStorage.setItem('primepep_admin_username', ADMIN_CREDENTIALS.username);

    if (onLogin) {
      onLogin();
    } else {
      window.location.href = '/admin/dashboard';
    }
  };

  return (
    <div className="min-h-screen" >
      

      

      <main className="relative z-10 px-6 lg:px-12 py-12 lg:py-20">
        <div className="max-w-md mx-auto">
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full seda border borde">
              <Shield className="w-5 h-5 acento" />
              <span className="text-sm font-medium acento">{t('adminLogin.badge')}</span>
            </div>
          </div>

          <div className="p-8 rounded-2xl papel border borde">
            <div className="text-center mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold tinta mb-2">
                {t('adminLogin.title')}
              </h1>
              <p className="suave">
                {show2FA ? t('adminLogin.subtitle2fa') : t('adminLogin.subtitle')}
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl seda border borde flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 acento flex-shrink-0" />
                <span className="text-sm acento">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {!show2FA ? (
                <>
                  <div>
                    <label htmlFor="AdminLogin1" className="block text-sm suave mb-2">{t('adminLogin.labelUsername')}</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 suave" />
                      <input id="AdminLogin1"
                        type="text"
                        value={credentials.username}
                        onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                        required
                        className="w-full pl-12 pr-4 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#EF4444] transition-colors"
                        placeholder={t('adminLogin.placeholderUsername')}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="AdminLogin2" className="block text-sm suave mb-2">{t('adminLogin.labelPassword')}</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 suave" />
                      <input id="AdminLogin2"
                        type={showPassword ? 'text' : 'password'}
                        value={credentials.password}
                        onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                        required
                        className="w-full pl-12 pr-12 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#EF4444] transition-colors"
                        placeholder={t('adminLogin.placeholderPassword')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 suave "
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <label htmlFor="AdminLogin3" className="block text-sm suave mb-2">{t('adminLogin.label2fa')}</label>
                  <div className="relative">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 suave" />
                    <input id="AdminLogin3"
                      type="text"
                      value={twoFactorCode}
                      onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      required
                      maxLength={6}
                      className="w-full pl-12 pr-4 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#EF4444] transition-colors text-center tracking-[0.5em] text-lg"
                      placeholder={t('adminLogin.placeholder2fa')}
                    />
                  </div>
                  <p className="text-xs suave mt-2 text-center">{t('adminLogin.hint2fa')}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#EF4444] tinta font-medium  transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{t('adminLogin.submitVerifying')}</span>
                  </>
                ) : show2FA ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>{t('adminLogin.submitVerifyLogin')}</span>
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5" />
                    <span>{t('adminLogin.submitLogin')}</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 p-4 rounded-xl seda border borde">
              <p className="text-xs acento font-medium mb-2">{t('adminLogin.demoTitle')}</p>
              <p className="text-xs suave">
                {t('adminLogin.demoUsername')} <span className="tinta">{ADMIN_CREDENTIALS.username}</span>
              </p>
              <p className="text-xs suave">
                {t('adminLogin.demoPassword')} <span className="tinta">{ADMIN_CREDENTIALS.password}</span>
              </p>
            </div>
          </div>
        </div>
      </main>

      
    </div>
  );
}
