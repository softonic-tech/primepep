import { useEffect } from 'react';
import StorefrontLayout from '@/components/StorefrontLayout';
import Catalog from '@/sections/Catalog';
import BlackMonthBanner from '@/components/BlackMonthBanner';
import EuStockBanner from '@/components/EuStockBanner';
import { useLanguage } from '@/context/LanguageContext';

export default function Shop() {
  const { t } = useLanguage();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  return (
    <StorefrontLayout>
      <main className="min-h-screen pt-16 sm:pt-20 lg:pt-24" style={{ background: '#0C090E' }}>
        <div className="px-4 sm:px-6 lg:px-12 pt-4 space-y-3 sm:space-y-4">
          <BlackMonthBanner variant="compact" className="max-w-2xl mx-auto" />
          <EuStockBanner variant="compact" className="max-w-2xl mx-auto" />
        </div>
        <div className="px-4 sm:px-6 lg:px-12 pt-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F4F6FA]">{t('shop.heading')}</h1>
        </div>
        <Catalog />
      </main>
    </StorefrontLayout>
  );
}
