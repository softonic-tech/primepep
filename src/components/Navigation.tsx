import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, User, LayoutDashboard, Award, Settings, HelpCircle, TrendingUp } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useRewards } from '@/context/RewardsContext';
import { useAffiliate } from '@/context/AffiliateContext';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { checkIsAdmin } from '@/lib/supabase-db';
import CurrencyDropdown from '@/components/CurrencyDropdown';
import LanguageDropdown from '@/components/LanguageDropdown';
import { useLanguage } from '@/context/LanguageContext';
import SearchBar from './SearchBar';

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [, setIsAdminUser] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { totalItems, setIsCartOpen } = useCart();
  const { balance } = useRewards();
  const { myPromoter } = useAffiliate();
  const { t } = useLanguage();
  const location = useLocation();

  // Check login + admin state — read from Supabase session directly
  useEffect(() => {
    const syncAuthState = async () => {
      const user = await getCurrentUser();
      if (user) {
        setIsLoggedIn(true);
        localStorage.setItem('primepep_logged_in', 'true');
        const admin = await checkIsAdmin(user.id);
        setIsAdminUser(admin);
        localStorage.setItem('primepep_is_admin', admin ? 'true' : 'false');
      } else {
        setIsLoggedIn(false);
        setIsAdminUser(false);
        localStorage.removeItem('primepep_logged_in');
        localStorage.removeItem('primepep_is_admin');
      }
    };

    syncAuthState();

    // Re-sync whenever auth changes (login / logout in another tab etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setIsLoggedIn(true);
        localStorage.setItem('primepep_logged_in', 'true');
        const admin = await checkIsAdmin(session.user.id);
        setIsAdminUser(admin);
        localStorage.setItem('primepep_is_admin', admin ? 'true' : 'false');
      } else {
        setIsLoggedIn(false);
        setIsAdminUser(false);
        localStorage.removeItem('primepep_logged_in');
        localStorage.removeItem('primepep_is_admin');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: t('nav.shop'), href: '/shop' },
    { label: t('nav.about'), href: '/#quality' },
    { label: t('nav.tutorial'), href: '/#tutorial' },
    { label: t('nav.contact'), href: '/contact-info' },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? 'bg-[rgba(7,10,18,0.9)] backdrop-blur-md border-b border-[rgba(244,246,250,0.08)]'
            : 'bg-transparent'
        }`}
      >
        <div className="w-full px-4 sm:px-6 lg:px-12">
          <div className="flex items-center justify-between h-16 sm:h-20 lg:h-24">
            {/* Logo → main landing page */}
            <Link
              to="/"
              onClick={(e) => {
                setIsMobileMenuOpen(false);
                if (location.pathname === '/') {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="flex items-center"
              aria-label="PRIMEPEP — home"
            >
              <img
                src="/assets/primepep.png"
                alt="PRIMEPEP"
                width={160}
                height={64}
                className="lp-nav-logo-img h-10 sm:h-12 lg:h-16 w-auto object-contain select-none"
                draggable={false}
              />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-10">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors duration-300"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-2 sm:gap-2 md:gap-3">


              {/* FAQ Link - Desktop */}
              <a
                href="/faq"
                className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-full hover:bg-[rgba(244,246,250,0.08)] transition-colors duration-300"
                title={t('nav.faq')}
              >
                <HelpCircle className="w-5 h-5 text-[#F4F6FA]" />
              </a>
              {/* Points Display - When Logged In */}
              {isLoggedIn && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.2)]">
                  <Award className="w-4 h-4 text-[#8B5CF6]" />
                  <span className="text-sm font-medium text-[#8B5CF6]">{balance.toLocaleString()} {t('nav.pts')}</span>
                </div>
              )}

              {/* Language Selector */}
              <LanguageDropdown />

              {/* Currency Selector */}
              <CurrencyDropdown />

              {/* Dashboard/Login Button - Desktop */}
              {isLoggedIn ? (
                <div className="hidden sm:flex items-center gap-2">
                  {myPromoter && (
                    <a
                      href="/promoter"
                      className="flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(34,197,94,0.15)] border border-[rgba(34,197,94,0.3)] text-[#22C55E] hover:bg-[rgba(34,197,94,0.25)] transition-colors duration-300"
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm font-medium">{t('nav.promoter')}</span>
                    </a>
                  )}
                  <a
                    href="/dashboard"
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(255,114,167,0.15)] border border-[rgba(255,114,167,0.3)] text-[#FF72A7] hover:bg-[rgba(255,114,167,0.25)] transition-colors duration-300"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="text-sm font-medium">{t('nav.dashboard')}</span>
                  </a>
                  <a
                    href="/settings"
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-[rgba(244,246,250,0.08)] border border-[rgba(244,246,250,0.15)] text-[#A9B3C7] hover:text-[#F4F6FA] hover:bg-[rgba(244,246,250,0.12)] transition-colors duration-300"
                    title={t('nav.accountSettings')}
                  >
                    <Settings className="w-4 h-4" />
                  </a>
                </div>
              ) : (
                <a
                  href="/login"
                  className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(255,114,167,0.12)] border border-[rgba(255,114,167,0.35)] text-[#5EEAD4] hover:bg-[rgba(255,114,167,0.22)] hover:text-[#F4F7FB] hover:border-[rgba(94,234,212,0.5)] transition-colors duration-300 shadow-[0_0_20px_rgba(255,114,167,0.12)]"
                >
                  <User className="w-4 h-4" />
                  <span className="text-sm font-medium">{t('nav.login')}</span>
                </a>
              )}

              {/* Cart Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2.5 sm:p-3 rounded-full hover:bg-[rgba(244,246,250,0.08)] transition-colors duration-300"
              >
                <ShoppingCart className="w-6 h-6 sm:w-7 sm:h-7 text-[#F4F6FA]" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#FF72A7] text-[#0C090E] text-xs sm:text-sm font-bold flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-full hover:bg-[rgba(244,246,250,0.08)] transition-colors duration-300"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6 text-[#F4F6FA]" />
                ) : (
                  <Menu className="w-6 h-6 text-[#F4F6FA]" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`lg:hidden absolute top-full left-0 right-0 bg-[rgba(7,10,18,0.98)] backdrop-blur-md border-b border-[rgba(244,246,250,0.08)] transition-all duration-300 ${
            isMobileMenuOpen
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 -translate-y-4 pointer-events-none'
          }`}
        >
          <div className="px-6 py-6 space-y-4">
            {/* Points Display - Mobile */}
            {isLoggedIn && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.2)] w-fit">
                <Award className="w-4 h-4 text-[#8B5CF6]" />
                <span className="text-sm font-medium text-[#8B5CF6]">{balance.toLocaleString()} pts</span>
              </div>
            )}

            <div className="pt-1">
              <label className="block text-[11px] text-[#A9B3C7] mb-1">{t('nav.language')}</label>
              <LanguageDropdown variant="mobile" />
            </div>

            <div className="pt-1">
              <label className="block text-[11px] text-[#A9B3C7] mb-1">{t('nav.currency')}</label>
              <CurrencyDropdown variant="mobile" />
            </div>
            
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full text-left text-lg font-medium text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors duration-300 py-2"
              >
                {link.label}
              </a>
            ))}
            
            {/* Mobile FAQ Link */}
            <a
              href="/faq"
              className="flex items-center gap-2 text-lg font-medium text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors duration-300 py-2"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <HelpCircle className="w-5 h-5" />
              {t('nav.faq')}
            </a>

            {/* Mobile Login/Dashboard Button */}
            {isLoggedIn ? (
              <>
                {myPromoter && (
                  <a
                    href="/promoter"
                    className="flex items-center gap-2 text-lg font-medium text-[#22C55E] hover:text-[#4ADE80] transition-colors duration-300 py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <TrendingUp className="w-5 h-5" />
                    {t('nav.promoterDashboard')}
                  </a>
                )}
                <a
                  href="/dashboard"
                  className="flex items-center gap-2 text-lg font-medium text-[#FF72A7] hover:text-[#5EEAD4] transition-colors duration-300 py-2"
                >
                  <LayoutDashboard className="w-5 h-5" />
                  {t('nav.dashboard')}
                </a>
                <a
                  href="/settings"
                  className="flex items-center gap-2 text-lg font-medium text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors duration-300 py-2"
                >
                  <Settings className="w-5 h-5" />
                  {t('nav.accountSettings')}
                </a>
              </>
            ) : (
              <a
                href="/login"
                className="flex items-center gap-2 text-lg font-medium text-[#5EEAD4] hover:text-[#F4F7FB] transition-colors duration-300 py-2"
              >
                <User className="w-5 h-5" />
                {t('nav.login')}
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Search Bar Modal */}
      <SearchBar isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
