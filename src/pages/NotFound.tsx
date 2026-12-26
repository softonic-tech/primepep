import { ArrowLeft, Search, Home, Package } from 'lucide-react';
import { useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { SEO } from '@/components/SEO';

export default function NotFound() {
  const { t } = useLanguage();

  useEffect(() => {
    document.title = t('notFound.documentTitle');
  }, [t]);

  return (
    <div className="min-h-screen flex flex-col" >
      <SEO
        title="Page Not Found | PRIMEPEP"
        description="The requested PRIMEPEP page could not be found."
        noIndex
      />
      

      <div className="flex-1 flex items-center justify-center">
        

        <div className="relative z-10 text-center px-6 max-w-2xl mx-auto">
          {/* 404 Number */}
          <div className="mb-8">
            <span className="text-8xl sm:text-9xl font-bold gradient-text">404</span>
          </div>

          {/* Message */}
          <h1 className="text-2xl sm:text-3xl font-bold tinta mb-4">
            {t('notFound.heading')}
          </h1>
          <p className="suave mb-8 max-w-md mx-auto">
            {t('notFound.description')}
          </p>

          {/* Quick Links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <a
              href="/"
              className="flex items-center justify-center gap-2 p-4 rounded-xl papel border borde  transition-colors group"
            >
              <Home className="w-5 h-5 acento group-hover:scale-110 transition-transform" />
              <span className="tinta">{t('notFound.linkHome')}</span>
            </a>

            <a
              href="/shop"
              className="flex items-center justify-center gap-2 p-4 rounded-xl papel border borde  transition-colors group"
            >
              <Package className="w-5 h-5 acento group-hover:scale-110 transition-transform" />
              <span className="tinta">{t('notFound.linkShop')}</span>
            </a>

            <a
              href="/contact"
              className="flex items-center justify-center gap-2 p-4 rounded-xl papel border borde  transition-colors group"
            >
              <Search className="w-5 h-5 acento group-hover:scale-110 transition-transform" />
              <span className="tinta">{t('notFound.linkContact')}</span>
            </a>
          </div>

          {/* Back Button */}
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 suave  transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('notFound.goBack')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
