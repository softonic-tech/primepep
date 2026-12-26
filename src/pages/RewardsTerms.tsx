import { Award, Gift, TrendingUp, Users, Clock, AlertTriangle } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { useLanguage } from '@/context/LanguageContext';

export default function RewardsTerms() {
  const { format: formatSelectedCurrency } = useCurrency();
  const { t } = useLanguage();

  const amount1 = formatSelectedCurrency(1);
  const amount150 = formatSelectedCurrency(150);
  const amount5 = formatSelectedCurrency(5);
  const amount10 = formatSelectedCurrency(10);
  const amount30 = formatSelectedCurrency(30);
  const amount70 = formatSelectedCurrency(70);

  const sections = [
    {
      title: t('rewardsTerms.s1.title'),
      paragraphs: [t('rewardsTerms.s1.p1'), t('rewardsTerms.s1.p2'), t('rewardsTerms.s1.p3'), t('rewardsTerms.s1.p4')],
    },
    {
      title: t('rewardsTerms.s2.title'),
      paragraphs: [
        t('rewardsTerms.s2.p1', { amount: amount1 }),
        t('rewardsTerms.s2.p2'),
        t('rewardsTerms.s2.p3'),
        t('rewardsTerms.s2.p4'),
        t('rewardsTerms.s2.p5'),
        t('rewardsTerms.s2.p6'),
      ],
    },
    {
      title: t('rewardsTerms.s3.title'),
      paragraphs: [
        t('rewardsTerms.s3.p1'),
        t('rewardsTerms.s3.p2'),
        t('rewardsTerms.s3.p3'),
        t('rewardsTerms.s3.p4'),
        t('rewardsTerms.s3.p5'),
      ],
      listIntro: t('rewardsTerms.s3.p1'),
      conditions: [t('rewardsTerms.s3.cond1', { amount: amount150 }), t('rewardsTerms.s3.cond2', { amount: amount150 })],
      tiersIntro: t('rewardsTerms.s3.p2'),
      tiers: [
        t('rewardsTerms.s3.tier100', { amount: amount5 }),
        t('rewardsTerms.s3.tier200', { amount: amount10 }),
        t('rewardsTerms.s3.tier500', { amount: amount30 }),
        t('rewardsTerms.s3.tier1000', { amount: amount70 }),
      ],
    },
    {
      title: t('rewardsTerms.s4.title'),
      paragraphs: [t('rewardsTerms.s4.p1'), t('rewardsTerms.s4.p2'), t('rewardsTerms.s4.p3'), t('rewardsTerms.s4.p4')],
    },
    {
      title: t('rewardsTerms.s5.title'),
      paragraphs: [
        t('rewardsTerms.s5.p1'),
        t('rewardsTerms.s5.p2'),
        t('rewardsTerms.s5.p3'),
        t('rewardsTerms.s5.p4'),
        t('rewardsTerms.s5.p5'),
        t('rewardsTerms.s5.p6'),
      ],
    },
    {
      title: t('rewardsTerms.s6.title'),
      paragraphs: [t('rewardsTerms.s6.p1'), t('rewardsTerms.s6.p2'), t('rewardsTerms.s6.p3'), t('rewardsTerms.s6.p4')],
    },
    {
      title: t('rewardsTerms.s7.title'),
      paragraphs: [t('rewardsTerms.s7.p1'), t('rewardsTerms.s7.p2'), t('rewardsTerms.s7.p3')],
      bullets: [
        t('rewardsTerms.s7.b1'),
        t('rewardsTerms.s7.b2'),
        t('rewardsTerms.s7.b3'),
        t('rewardsTerms.s7.b4'),
      ],
    },
    {
      title: t('rewardsTerms.s8.title'),
      paragraphs: [t('rewardsTerms.s8.p1'), t('rewardsTerms.s8.p2'), t('rewardsTerms.s8.p3'), t('rewardsTerms.s8.p4')],
    },
    {
      title: t('rewardsTerms.s9.title'),
      paragraphs: [t('rewardsTerms.s9.p1'), t('rewardsTerms.s9.p2'), t('rewardsTerms.s9.p3'), t('rewardsTerms.s9.p4')],
    },
    {
      title: t('rewardsTerms.s10.title'),
      paragraphs: [t('rewardsTerms.s10.p1'), t('rewardsTerms.s10.p2'), t('rewardsTerms.s10.p3'), t('rewardsTerms.s10.p4')],
    },
    {
      title: t('rewardsTerms.s11.title'),
      paragraphs: [t('rewardsTerms.s11.p1'), t('rewardsTerms.s11.p2'), t('rewardsTerms.s11.p3')],
    },
    {
      title: t('rewardsTerms.s12.title'),
      paragraphs: [t('rewardsTerms.s12.p1'), t('rewardsTerms.s12.p2'), t('rewardsTerms.s12.p3'), t('rewardsTerms.s12.p4')],
    },
    {
      title: t('rewardsTerms.s13.title'),
      paragraphs: [t('rewardsTerms.s13.p1'), t('rewardsTerms.s13.p2')],
    },
    {
      title: t('rewardsTerms.s14.title'),
      paragraphs: [t('rewardsTerms.s14.intro')],
      contact: true,
    },
  ];

  return (
    <div className="min-h-screen" >
      

      

      <main className="relative z-10 px-6 lg:px-12 py-12 lg:py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full seda border borde mb-6">
              <Award className="w-4 h-4 acento" />
              <span className="text-sm acento font-medium">{t('rewardsTerms.badge')}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tinta mb-4">
              {t('rewardsTerms.title')}
            </h1>
            <p className="suave max-w-2xl mx-auto">{t('rewardsTerms.subtitle')}</p>
            <p className="text-sm text-[rgba(169,179,199,0.6)] mt-4">{t('rewardsTerms.lastUpdated')}</p>
          </div>

          <div className="p-6 rounded-2xl seda border borde mb-12">
            <h2 className="text-lg font-semibold tinta mb-4">{t('rewardsTerms.overview.title')}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg seda flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 acento" />
                </div>
                <div>
                  <p className="text-sm font-medium tinta">{t('rewardsTerms.overview.earnTitle')}</p>
                  <p className="text-xs suave">{t('rewardsTerms.overview.earnDesc', { amount: amount1 })}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg seda flex items-center justify-center">
                  <Gift className="w-5 h-5 acento" />
                </div>
                <div>
                  <p className="text-sm font-medium tinta">{t('rewardsTerms.overview.redeemTitle')}</p>
                  <p className="text-xs suave">{t('rewardsTerms.overview.redeemDesc')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg seda flex items-center justify-center">
                  <Users className="w-5 h-5 acento" />
                </div>
                <div>
                  <p className="text-sm font-medium tinta">{t('rewardsTerms.overview.referTitle')}</p>
                  <p className="text-xs suave">{t('rewardsTerms.overview.referDesc')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg seda flex items-center justify-center">
                  <Clock className="w-5 h-5 acento" />
                </div>
                <div>
                  <p className="text-sm font-medium tinta">{t('rewardsTerms.overview.expiresTitle')}</p>
                  <p className="text-xs suave">{t('rewardsTerms.overview.expiresDesc')}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            {sections.map((section) => (
              <section
                key={section.title}
                className="p-6 rounded-2xl papel border borde"
              >
                <h2 className="text-xl font-semibold tinta mb-4">{section.title}</h2>
                <div className="space-y-3 suave">
                  {section.title === t('rewardsTerms.s3.title') ? (
                    <>
                      <p>{t('rewardsTerms.s3.p1')}</p>
                      <ul className="list-disc list-inside ml-4 space-y-1">
                        {section.conditions?.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <p>{t('rewardsTerms.s3.p2')}</p>
                      <ul className="list-disc list-inside ml-4 space-y-1">
                        {section.tiers?.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <p>{t('rewardsTerms.s3.p3')}</p>
                      <p>{t('rewardsTerms.s3.p4')}</p>
                      <p>{t('rewardsTerms.s3.p5')}</p>
                    </>
                  ) : section.title === t('rewardsTerms.s7.title') ? (
                    <>
                      <p>{t('rewardsTerms.s7.p1')}</p>
                      <ul className="list-disc list-inside ml-4 space-y-1">
                        {section.bullets?.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <p>{t('rewardsTerms.s7.p2')}</p>
                      <p>{t('rewardsTerms.s7.p3')}</p>
                    </>
                  ) : section.contact ? (
                    <>
                      <p>{t('rewardsTerms.s14.intro')}</p>
                      <div className="mt-4 p-4 rounded-xl papel">
                        <p className="tinta">{t('rewardsTerms.s14.email')}</p>
                        <p className="suave mt-1">{t('rewardsTerms.s14.response')}</p>
                      </div>
                    </>
                  ) : (
                    section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))
                  )}
                </div>
              </section>
            ))}

            <section className="p-6 rounded-2xl seda border borde">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 acento flex-shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-lg font-semibold tinta mb-2">{t('rewardsTerms.related.title')}</h2>
                  <p className="text-sm suave mb-3">{t('rewardsTerms.related.intro')}</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { href: '/terms', label: t('rewardsTerms.related.terms') },
                      { href: '/privacy', label: t('rewardsTerms.related.privacy') },
                      { href: '/refund', label: t('rewardsTerms.related.refund') },
                      { href: '/shipping', label: t('rewardsTerms.related.shipping') },
                    ].map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        className="px-3 py-1.5 rounded-lg papel text-sm acento hover:bg-[rgba(7,10,18,0.7)] transition-colors"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="mt-12 text-center">
            <a href="/login" className="btn-primary inline-flex items-center gap-2">
              <Award className="w-5 h-5" />
              {t('rewardsTerms.cta.join')}
            </a>
            <p className="text-sm suave mt-4">
              {t('rewardsTerms.cta.signIn')}{' '}
              <a href="/login" className="acento hover:underline">
                {t('rewardsTerms.cta.signInLink')}
              </a>
            </p>
          </div>
        </div>
      </main>

      
    </div>
  );
}
