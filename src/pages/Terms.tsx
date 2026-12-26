import { Scale, FileCheck, AlertTriangle, UserCheck, Package, Truck, Ban } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { useLanguage } from '@/context/LanguageContext';

function renderInlineLink(
  full: string,
  linkText: string,
  href: string,
  className: string,
) {
  const idx = full.indexOf(linkText);
  if (idx === -1) return full;
  return (
    <>
      {full.slice(0, idx)}
      <a href={href} className={className}>{linkText}</a>
      {full.slice(idx + linkText.length)}
    </>
  );
}

function renderBoldPhrase(full: string, phrase: string) {
  const idx = full.indexOf(phrase);
  if (idx === -1) return full;
  return (
    <>
      {full.slice(0, idx)}
      <strong className="tinta">{phrase}</strong>
      {full.slice(idx + phrase.length)}
    </>
  );
}

export default function Terms() {
  const { format: formatSelectedCurrency } = useCurrency();
  const { t, language } = useLanguage();
  const dateLocale = language === 'es' ? 'es-ES' : 'en-GB';
  const shippingVars = {
    expressPrice: formatSelectedCurrency(15),
    standardPrice: formatSelectedCurrency(10),
    freeThreshold: formatSelectedCurrency(250),
  };

  return (
    <div className="min-h-screen ">
      

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Scale className="w-16 h-16 mx-auto acento mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold tinta mb-4">{t('terms.title')}</h1>
          <p className="suave">
            {t('common.lastUpdated', { date: new Date().toLocaleDateString(dateLocale) })}
          </p>
          <p className="text-sm acento mt-2">{t('terms.aclBadge')}</p>
        </div>

        <div className="space-y-8">
          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <FileCheck className="w-5 h-5 acento" />
              {t('terms.s1.title')}
            </h2>
            <p className="suave leading-relaxed">{t('terms.s1.p1')}</p>
            <p className="suave leading-relaxed mt-4">{t('terms.s1.p2')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <UserCheck className="w-5 h-5 acento" />
              {t('terms.s2.title')}
            </h2>
            <div className="p-4 rounded-xl seda border borde mb-4">
              <p className="acento font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                {t('terms.s2.ageWarning')}
              </p>
            </div>
            <p className="suave leading-relaxed">{t('terms.s2.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('terms.s2.b1'), t('terms.s2.b2'), t('terms.s2.b3'), t('terms.s2.b4')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="suave leading-relaxed mt-4">{t('terms.s2.p1')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 acento" />
              {t('terms.s3.title')}
            </h2>
            <div className="p-4 rounded-xl seda border borde mb-4">
              <p className="acento font-medium">{t('terms.s3.warning')}</p>
            </div>
            <p className="suave leading-relaxed">
              {renderBoldPhrase(t('terms.s3.intro'), t('terms.s3.laboratoryResearch'))}
            </p>
            <ul className="space-y-2 suave mt-4">
              {[t('terms.s3.b1'), t('terms.s3.b2'), t('terms.s3.b3'), t('terms.s3.b4'), t('terms.s3.b5')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="suave leading-relaxed mt-4">{t('terms.s3.prescription')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <FileCheck className="w-5 h-5 acento" />
              {t('terms.s4.title')}
            </h2>
            <p className="suave leading-relaxed">{t('terms.s4.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('terms.s4.b1'), t('terms.s4.b2'), t('terms.s4.b3')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="suave leading-relaxed mt-4">{t('terms.s4.payment')}</p>
            <p className="suave leading-relaxed mt-4">{t('terms.s4.pricing')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 acento" />
              {t('terms.s5.title')}
            </h2>
            <p className="suave leading-relaxed">{t('terms.s5.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              <li className="flex items-start gap-2">
                <span className="acento">•</span>
                <span>{t('terms.s5.express', shippingVars)}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="acento">•</span>
                <span>{t('terms.s5.standard', shippingVars)}</span>
              </li>
            </ul>
            <p className="suave leading-relaxed mt-4">{t('terms.s5.p1')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Ban className="w-5 h-5 acento" />
              {t('terms.s6.title')}
            </h2>
            <p className="suave leading-relaxed">
              {renderBoldPhrase(t('terms.s6.intro'), t('terms.s6.noReturns'))}
            </p>
            <ul className="space-y-2 suave mt-4">
              {[t('terms.s6.b1'), t('terms.s6.b2'), t('terms.s6.b3')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="suave leading-relaxed mt-4">{t('terms.s6.damaged')}</p>
            <p className="suave leading-relaxed mt-4">
              {renderInlineLink(t('terms.s6.link'), t('terms.s6.linkText'), '/refund', 'acento hover:underline')}
            </p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Scale className="w-5 h-5 acento" />
              {t('terms.s7.title')}
            </h2>
            <p className="suave leading-relaxed">{t('terms.s7.p1')}</p>
            <p className="suave leading-relaxed mt-4">{t('terms.s7.p2')}</p>
            <p className="suave leading-relaxed mt-4">{t('terms.s7.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('terms.s7.b1'), t('terms.s7.b2'), t('terms.s7.b3')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="suave">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 acento" />
              {t('terms.s8.title')}
            </h2>
            <p className="suave leading-relaxed">{t('terms.s8.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('terms.s8.b1'), t('terms.s8.b2'), t('terms.s8.b3')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="suave">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('terms.s9.title')}</h2>
            <p className="suave leading-relaxed">{t('terms.s9.p1')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('terms.s10.title')}</h2>
            <p className="suave leading-relaxed">{t('terms.s10.p1')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('terms.s11.title')}</h2>
            <div className="p-4 rounded-xl seda border borde">
              <p className="tinta font-medium">{t('common.companyName')}</p>
              <p className="suave">
                {t('common.emailLabel')}{' '}
                <a href={`mailto:${t('common.contactEmail')}`} className="acento hover:underline">
                  {t('common.contactEmail')}
                </a>
              </p>
              <p className="suave">
                {t('common.telegramLabel')}{' '}
                <a href="/contact" target="_blank" rel="noopener noreferrer" className="acento hover:underline">
                  {t('common.contactTelegram')}
                </a>
              </p>
            </div>
          </section>
        </div>
      </main>

      
    </div>
  );
}
