import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, ArrowRight, Shield, Beaker, Truck, CreditCard } from 'lucide-react';
import CurrencyDropdown from '@/components/CurrencyDropdown';
import LanguageDropdown from '@/components/LanguageDropdown';
import { useLanguage } from '@/context/LanguageContext';
import { getSiteSetting, DEFAULT_SUPPORT_LINKS } from '@/lib/settings';

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const sectionRef = useRef<HTMLElement>(null);
  const newsletterRef = useRef<HTMLDivElement>(null);
  const footerLinksRef = useRef<HTMLDivElement>(null);
  const [telegramLink, setTelegramLink] = useState(DEFAULT_SUPPORT_LINKS.telegram_link);
  const [whatsappLink, setWhatsappLink] = useState(DEFAULT_SUPPORT_LINKS.whatsapp_link);
  const { t } = useLanguage();

  useEffect(() => {
    // Load support links (dynamic buttons).
    (async () => {
      try {
        const telegramVal = await getSiteSetting('telegram_link', { url: DEFAULT_SUPPORT_LINKS.telegram_link });
        setTelegramLink((telegramVal as any)?.url || DEFAULT_SUPPORT_LINKS.telegram_link);

        const whatsappVal = await getSiteSetting('whatsapp_link', { url: DEFAULT_SUPPORT_LINKS.whatsapp_link });
        setWhatsappLink((whatsappVal as any)?.url || '');
      } catch (e) {
        // Keep defaults if support settings cannot be loaded.
      }
    })();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Newsletter animation
      gsap.fromTo(
        newsletterRef.current,
        { y: '6vh', opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: newsletterRef.current,
            start: 'top 85%',
            end: 'top 60%',
            scrub: true,
          },
        }
      );

      // Footer links animation
      const links = footerLinksRef.current?.querySelectorAll('.footer-column');
      if (links) {
        gsap.fromTo(
          links,
          { y: '4vh', opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: footerLinksRef.current,
              start: 'top 90%',
              end: 'top 70%',
              scrub: true,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={sectionRef}
      id="footer"
      className="relative z-90 py-16 lg:py-24"
      style={{ background: '#111827' }}
    >
      {/* Grid Overlay */}
      <div className="absolute inset-0 grid-overlay opacity-40" />

      <div className="relative z-10 px-6 lg:px-12">
        {/* Newsletter */}
        <div ref={newsletterRef} className="max-w-2xl mx-auto text-center mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#F4F6FA] mb-4">
            {t('footer.newsletterTitleBefore')}<span className="gradient-text">{t('footer.newsletterTitleHighlight')}</span>
          </h2>
          <p className="text-[#A9B3C7] mb-8">
            {t('footer.newsletterSubtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <div className="relative flex-1">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A9B3C7]" />
              <input
                type="email"
                placeholder={t('footer.emailPlaceholder')}
                className="w-full pl-11 pr-4 py-3 rounded-full bg-[rgba(7,10,18,0.6)] border border-[rgba(244,246,250,0.08)] text-[#F4F6FA] placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors"
              />
            </div>
            <button className="btn-primary flex items-center justify-center gap-2 whitespace-nowrap">
              {t('footer.subscribe')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="mb-16 py-8 border-y border-[rgba(244,246,250,0.08)]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-[rgba(255,114,167,0.1)]">
                <Beaker className="w-5 h-5 text-[#FF72A7]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#F4F6FA]">{t('footer.hplcVerified')}</p>
                <p className="text-xs text-[#A9B3C7]">{t('footer.purity')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-[rgba(139,92,246,0.1)]">
                <Shield className="w-5 h-5 text-[#8B5CF6]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#F4F6FA]">{t('footer.labTested')}</p>
                <p className="text-xs text-[#A9B3C7]">{t('footer.qualityAssured')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-[rgba(59,130,246,0.1)]">
                <Truck className="w-5 h-5 text-[#3B82F6]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#F4F6FA]">{t('footer.fastShipping')}</p>
                <p className="text-xs text-[#A9B3C7]">{t('footer.delivery')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-[rgba(236,72,153,0.1)]">
                <CreditCard className="w-5 h-5 text-[#EC4899]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#F4F6FA]">{t('footer.securePayment')}</p>
                <p className="text-xs text-[#A9B3C7]">{t('footer.encryptedCheckout')}</p>
              </div>
            </div>
          </div>
          <p className="text-center text-xs text-[#A9B3C7]">
            {t('footer.tagline')}
          </p>
        </div>

        {/* Footer Links */}
        <div
          ref={footerLinksRef}
          className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12"
        >
          <div className="footer-column">
            <h4 className="text-sm font-semibold text-[#F4F6FA] mb-4 uppercase tracking-wider">
              {t('footer.colShop')}
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="/shop" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.allProducts')}
                </a>
              </li>
              <li>
                <a href="/shop" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.bestSellers')}
                </a>
              </li>
              <li>
                <a href="/shop" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.newArrivals')}
                </a>
              </li>
            </ul>
          </div>
          <div className="footer-column">
            <h4 className="text-sm font-semibold text-[#F4F6FA] mb-4 uppercase tracking-wider">
              {t('footer.colQuality')}
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="/standards" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.ourStandards')}
                </a>
              </li>
              <li>
                <a
                  href="/#tutorial"
                  className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors text-left"
                >
                  {t('footer.reconstitutionGuide')}
                </a>
              </li>
            </ul>
          </div>
          <div className="footer-column">
            <h4 className="text-sm font-semibold text-[#F4F6FA] mb-4 uppercase tracking-wider">
              {t('footer.colSupport')}
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="/track-order" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.trackOrder')}
                </a>
              </li>
              <li>
                <a href="/contact-info" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.contactUs')}
                </a>
              </li>
              <li>
                <a href={telegramLink} target="_blank" rel="noopener noreferrer" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('catalog.telegramSupport')}
                </a>
              </li>
              {whatsappLink ? (
                <li>
                  <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                    {t('catalog.whatsappSupport')}
                  </a>
                </li>
              ) : null}
              <li>
                <a href="/shipping" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.shippingInfo')}
                </a>
              </li>
            </ul>
          </div>
          <div className="footer-column">
            <h4 className="text-sm font-semibold text-[#F4F6FA] mb-4 uppercase tracking-wider">
              {t('footer.colLegal')}
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="/privacy" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.privacyPolicy')}
                </a>
              </li>
              <li>
                <a href="/terms" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.terms')}
                </a>
              </li>
              <li>
                <a href="/refund" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.refundPolicy')}
                </a>
              </li>
              <li>
                <a href="/legal" className="text-sm text-[#A9B3C7] hover:text-[#F4F6FA] transition-colors">
                  {t('footer.legalCompliance')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[rgba(244,246,250,0.08)]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Logo */}
            <div className="flex items-center">
              <img
                src="/assets/primepep.png"
                alt="PRIMEPEP"
                width={120}
                height={32}
                className="h-8 w-auto object-contain select-none"
                draggable={false}
              />
            </div>

            {/* Legal Notice */}
            <p className="text-xs text-[#A9B3C7] text-center max-w-md">
              {t('footer.researchNotice')}
            </p>

            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <LanguageDropdown variant="inline" />
              <CurrencyDropdown variant="inline" />
              <p className="text-xs text-[#A9B3C7]">
                {t('footer.copyright')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
