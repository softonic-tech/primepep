import { Shield, Lock, Eye, FileText, User, Mail, Cookie } from 'lucide-react';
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
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{linkText}</a>
      {full.slice(idx + linkText.length)}
    </>
  );
}

export default function Privacy() {
  const { t, language } = useLanguage();
  const dateLocale = language === 'es' ? 'es-ES' : 'en-GB';

  const infoItems = [
    { label: t('privacy.s2.identityLabel'), value: t('privacy.s2.identityValue') },
    { label: t('privacy.s2.contactLabel'), value: t('privacy.s2.contactValue') },
    { label: t('privacy.s2.orderLabel'), value: t('privacy.s2.orderValue') },
    { label: t('privacy.s2.technicalLabel'), value: t('privacy.s2.technicalValue') },
    { label: t('privacy.s2.communicationLabel'), value: t('privacy.s2.communicationValue') },
  ];

  const disclosureItems = [
    { label: t('privacy.s5.serviceProvidersLabel'), value: t('privacy.s5.serviceProvidersValue') },
    { label: t('privacy.s5.legalLabel'), value: t('privacy.s5.legalValue') },
    { label: t('privacy.s5.businessLabel'), value: t('privacy.s5.businessValue') },
  ];

  return (
    <div className="min-h-screen ">
      

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Shield className="w-16 h-16 mx-auto acento mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold tinta mb-4">{t('privacy.title')}</h1>
          <p className="suave">
            {t('common.lastUpdated', { date: new Date().toLocaleDateString(dateLocale) })}
          </p>
          <p className="text-sm acento mt-2">{t('privacy.aclBadge')}</p>
        </div>

        <div className="space-y-8">
          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5 acento" />
              {t('privacy.s1.title')}
            </h2>
            <p className="suave leading-relaxed">{t('privacy.s1.p1')}</p>
            <p className="suave leading-relaxed mt-4">{t('privacy.s1.p2')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 acento" />
              {t('privacy.s2.title')}
            </h2>
            <p className="suave mb-4">{t('privacy.s2.intro')}</p>
            <ul className="space-y-2 suave">
              {infoItems.map((item) => (
                <li key={item.label} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>
                    <strong className="tinta">{item.label}</strong> {item.value}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 acento" />
              {t('privacy.s3.title')}
            </h2>
            <p className="suave mb-4">{t('privacy.s3.intro')}</p>
            <ul className="space-y-2 suave">
              {[t('privacy.s3.b1'), t('privacy.s3.b2'), t('privacy.s3.b3')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <User className="w-5 h-5 acento" />
              {t('privacy.s4.title')}
            </h2>
            <p className="suave mb-4">{t('privacy.s4.intro')}</p>
            <ul className="space-y-2 suave">
              {[t('privacy.s4.b1'), t('privacy.s4.b2'), t('privacy.s4.b3'), t('privacy.s4.b4'), t('privacy.s4.b5'), t('privacy.s4.b6'), t('privacy.s4.b7')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 acento" />
              {t('privacy.s5.title')}
            </h2>
            <p className="suave mb-4">{t('privacy.s5.intro')}</p>
            <ul className="space-y-2 suave">
              {disclosureItems.map((item) => (
                <li key={item.label} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>
                    <strong className="tinta">{item.label}</strong> {item.value}
                  </span>
                </li>
              ))}
            </ul>
            <p className="suave mt-4">{t('privacy.s5.noSell')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5 acento" />
              {t('privacy.s6.title')}
            </h2>
            <p className="suave leading-relaxed">{t('privacy.s6.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('privacy.s6.b1'), t('privacy.s6.b2'), t('privacy.s6.b3'), t('privacy.s6.b4')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Cookie className="w-5 h-5 acento" />
              {t('privacy.s7.title')}
            </h2>
            <p className="suave leading-relaxed">{t('privacy.s7.p1')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <User className="w-5 h-5 acento" />
              {t('privacy.s8.title')}
            </h2>
            <p className="suave mb-4">{t('privacy.s8.intro')}</p>
            <ul className="space-y-2 suave">
              {[t('privacy.s8.b1'), t('privacy.s8.b2'), t('privacy.s8.b3'), t('privacy.s8.b4'), t('privacy.s8.b5')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="suave mt-4">{t('privacy.s8.contact')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 acento" />
              {t('privacy.s9.title')}
            </h2>
            <p className="suave mb-4">{t('privacy.s9.intro')}</p>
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

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('privacy.s10.title')}</h2>
            <p className="suave leading-relaxed">
              {renderInlineLink(t('privacy.s10.p1'), 'www.oaic.gov.au', 'https://www.oaic.gov.au', 'acento hover:underline ml-1')}
            </p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('privacy.s11.title')}</h2>
            <p className="suave leading-relaxed">{t('privacy.s11.p1')}</p>
          </section>
        </div>
      </main>

      
    </div>
  );
}
