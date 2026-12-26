import { Scale, Shield, FileText, AlertTriangle, Gavel, ExternalLink } from 'lucide-react';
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
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {linkText} <ExternalLink className="w-3 h-3 inline" />
      </a>
      {full.slice(idx + linkText.length)}
    </>
  );
}

export default function Legal() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen ">
      

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Scale className="w-16 h-16 mx-auto acento mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold tinta mb-4">{t('legal.title')}</h1>
          <p className="suave">{t('legal.subtitle')}</p>
        </div>

        <div className="space-y-8">
          <section className="p-6 rounded-2xl seda border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 acento" />
              {t('legal.tga.title')}
            </h2>
            <div className="space-y-4">
              <div className="p-4 rounded-xl papel">
                <p className="acento font-bold text-lg mb-2">{t('legal.tga.notApproved')}</p>
                <p className="suave leading-relaxed">{t('legal.tga.intro')}</p>
                <ul className="space-y-2 suave mt-3">
                  {[t('legal.tga.b1'), t('legal.tga.b2'), t('legal.tga.b3')].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="acento">✗</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="suave leading-relaxed">
                {renderInlineLink(t('legal.tga.link'), 'www.tga.gov.au', 'https://www.tga.gov.au', 'acento hover:underline ml-1')}
              </p>
            </div>
          </section>

          <section className="p-6 rounded-2xl seda border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Shield className="w-6 h-6 acento" />
              {t('legal.research.title')}
            </h2>
            <div className="p-4 rounded-xl papel">
              <p className="acento font-bold text-lg mb-2">{t('legal.research.warning')}</p>
              <p className="suave leading-relaxed">{t('legal.research.intro')}</p>
              <ul className="space-y-2 suave mt-3">
                {[t('legal.research.b1'), t('legal.research.b2'), t('legal.research.b3'), t('legal.research.b4')].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="acento">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="p-6 rounded-2xl seda border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 acento" />
              {t('legal.notTherapeutic.title')}
            </h2>
            <div className="p-4 rounded-xl papel">
              <p className="acento font-bold text-lg mb-2">{t('legal.notTherapeutic.warning')}</p>
              <p className="suave leading-relaxed">{t('legal.notTherapeutic.intro')}</p>
              <ul className="space-y-2 suave mt-3">
                {[t('legal.notTherapeutic.b1'), t('legal.notTherapeutic.b2'), t('legal.notTherapeutic.b3'), t('legal.notTherapeutic.b4'), t('legal.notTherapeutic.b5')].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="acento">✗</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Gavel className="w-5 h-5 acento" />
              {t('legal.age.title')}
            </h2>
            <p className="suave leading-relaxed">{t('legal.age.p1')}</p>
            <p className="suave leading-relaxed mt-4">{t('legal.age.p2')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 acento" />
              {t('legal.prescription.title')}
            </h2>
            <p className="suave leading-relaxed">{t('legal.prescription.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('legal.prescription.b1'), t('legal.prescription.b2')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="suave leading-relaxed mt-4">{t('legal.prescription.p1')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Scale className="w-5 h-5 acento" />
              {t('legal.acl.title')}
            </h2>
            <p className="suave leading-relaxed">{t('legal.acl.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('legal.acl.b1'), t('legal.acl.b2'), t('legal.acl.b3')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="acento">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="suave leading-relaxed mt-4">{t('legal.acl.p1')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 acento" />
              {t('legal.prohibited.title')}
            </h2>
            <p className="suave leading-relaxed">{t('legal.prohibited.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              <li className="flex items-start gap-2">
                <span className="acento">✗</span>
                <span><strong className="tinta">{t('legal.prohibited.hgh')}</strong></span>
              </li>
            </ul>
            <p className="suave leading-relaxed mt-4">{t('legal.prohibited.p1')}</p>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 acento" />
              {t('legal.liability.title')}
            </h2>
            <p className="suave leading-relaxed">{t('legal.liability.intro')}</p>
            <ul className="space-y-2 suave mt-4">
              {[t('legal.liability.b1'), t('legal.liability.b2'), t('legal.liability.b3')].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="suave">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="suave leading-relaxed mt-4">{t('legal.liability.p1')}</p>
          </section>

          <section className="p-6 rounded-2xl seda border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('legal.links.title')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <a href="/terms" className="p-4 rounded-xl papel hover:bg-[rgba(7,10,18,0.8)] transition-colors text-center">
                <FileText className="w-8 h-8 mx-auto acento mb-2" />
                <p className="tinta font-medium">{t('legal.links.termsTitle')}</p>
                <p className="text-xs suave mt-1">{t('legal.links.termsDesc')}</p>
              </a>
              <a href="/privacy" className="p-4 rounded-xl papel hover:bg-[rgba(7,10,18,0.8)] transition-colors text-center">
                <Shield className="w-8 h-8 mx-auto acento mb-2" />
                <p className="tinta font-medium">{t('legal.links.privacyTitle')}</p>
                <p className="text-xs suave mt-1">{t('legal.links.privacyDesc')}</p>
              </a>
              <a href="/refund" className="p-4 rounded-xl papel hover:bg-[rgba(7,10,18,0.8)] transition-colors text-center">
                <Scale className="w-8 h-8 mx-auto acento mb-2" />
                <p className="tinta font-medium">{t('legal.links.refundTitle')}</p>
                <p className="text-xs suave mt-1">{t('legal.links.refundDesc')}</p>
              </a>
            </div>
          </section>

          <section className="p-6 rounded-2xl papel border borde">
            <h2 className="text-xl font-semibold tinta mb-4">{t('legal.contact.title')}</h2>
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
