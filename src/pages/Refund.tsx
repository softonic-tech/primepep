import { RotateCcw, AlertCircle, CheckCircle, XCircle, Package, Mail } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

function renderInlineEmail(full: string, email: string) {
  const idx = full.indexOf(email);
  if (idx === -1) return full;
  return (
    <>
      {full.slice(0, idx)}
      <a href={`mailto:${email}`} className="acento hover:underline">{email}</a>
      {full.slice(idx + email.length)}
    </>
  );
}

export default function Refund() {
  const { t, language } = useLanguage();
  const dateLocale = language === 'es' ? 'es-ES' : 'en-GB';

  const notEligibleItems = [
    { label: t('refund.s2.openedLabel'), value: t('refund.s2.openedValue') },
    { label: t('refund.s2.usedLabel'), value: t('refund.s2.usedValue') },
    { label: t('refund.s2.tamperedLabel'), value: t('refund.s2.tamperedValue') },
    { label: t('refund.s2.storageLabel'), value: t('refund.s2.storageValue') },
    { label: t('refund.s2.after14Label'), value: t('refund.s2.after14Value') },
  ];

  const eligibleItems = [
    { label: t('refund.s3.transitLabel'), value: t('refund.s3.transitValue') },
    { label: t('refund.s3.defectiveLabel'), value: t('refund.s3.defectiveValue') },
    { label: t('refund.s3.wrongLabel'), value: t('refund.s3.wrongValue') },
    { label: t('refund.s3.missingLabel'), value: t('refund.s3.missingValue') },
  ];

  const requestSteps = [
    t('refund.s4.step1'),
    t('refund.s4.step2'),
    t('refund.s4.step3'),
    t('refund.s4.step4'),
    t('refund.s4.step5'),
  ];

  return (
    <div className="min-h-screen ">
      

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <RotateCcw className="w-16 h-16 mx-auto acento mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold tinta mb-4">{t('refund.title')}</h1>
          <p className="suave">
            {t('common.lastUpdated', { date: new Date().toLocaleDateString(dateLocale) })}
          </p>
          <p className="text-sm acento mt-2">{t('refund.aclBadge')}</p>
        </div>

        <div className="space-y-8">
          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 acento" />
              {t('refund.s1.title')}
            </h2>
            <p className="suave leading-relaxed">{t('refund.s1.p1')}</p>
            <p className="suave leading-relaxed mt-4">{t('refund.s1.p2')}</p>
          </section>

          <section className="p-6 rounded-2xl seda border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <XCircle className="w-5 h-5 acento" />
              {t('refund.s2.title')}
            </h2>
            <p className="suave mb-4">{t('refund.s2.intro')}</p>
            <ul className="space-y-3 suave">
              {notEligibleItems.map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 acento flex-shrink-0 mt-0.5" />
                  <span>
                    <strong className="tinta">{item.label}</strong> {item.value}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl seda border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 acento" />
              {t('refund.s3.title')}
            </h2>
            <p className="suave mb-4">{t('refund.s3.intro')}</p>
            <ul className="space-y-3 suave">
              {eligibleItems.map((item) => (
                <li key={item.label} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 acento flex-shrink-0 mt-0.5" />
                  <span>
                    <strong className="tinta">{item.label}</strong> {item.value}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 acento" />
              {t('refund.s4.title')}
            </h2>
            <p className="suave mb-4">{t('refund.s4.intro')}</p>
            <ol className="space-y-3 suave">
              {requestSteps.map((step, index) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full accion tinta flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {index + 1}
                  </span>
                  <span>
                    {index === 1
                      ? renderInlineEmail(step, t('common.contactEmail'))
                      : step}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('refund.s5.title')}</h2>
            <p className="suave leading-relaxed">{t('refund.s5.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('refund.s5.b1'), t('refund.s5.b2'), t('refund.s5.b3'), t('refund.s5.b4')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('refund.s6.title')}</h2>
            <p className="suave leading-relaxed">{t('refund.s6.p1')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('refund.s6.b1'), t('refund.s6.b2'), t('refund.s6.b3')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="suave leading-relaxed mt-4">{t('refund.s6.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('refund.s6.ex1'), t('refund.s6.ex2'), t('refund.s6.ex3')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="suave">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('refund.s7.title')}</h2>
            <p className="suave leading-relaxed">{t('refund.s7.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('refund.s7.b1'), t('refund.s7.b2')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="suave leading-relaxed mt-4">{t('refund.s7.p1')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('refund.s8.title')}</h2>
            <p className="suave leading-relaxed">{t('refund.s8.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              <li className="flex items-start gap-2">
                <span className="acento">•</span>
                <span>{t('refund.s8.b1')}</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="suave">•</span>
                <span>{t('refund.s8.b2')}</span>
              </li>
            </ul>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('refund.s9.title')}</h2>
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
