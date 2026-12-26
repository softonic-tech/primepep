import { Beaker, Shield, FileText, MessageCircle, Heart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Standards() {
  const { t } = useLanguage();

  const standards = [
    {
      icon: Beaker,
      iconColor: 'acento',
      bgColor: 'seda',
      bulletColor: 'acento',
      title: t('standards.s1.title'),
      items: [t('standards.s1.b1'), t('standards.s1.b2')],
    },
    {
      icon: Shield,
      iconColor: 'acento',
      bgColor: 'seda',
      bulletColor: 'acento',
      title: t('standards.s2.title'),
      items: [t('standards.s2.b1'), t('standards.s2.b2')],
    },
    {
      icon: FileText,
      iconColor: 'acento',
      bgColor: 'seda',
      bulletColor: 'acento',
      title: t('standards.s3.title'),
      items: [t('standards.s3.b1'), t('standards.s3.b2')],
    },
    {
      icon: MessageCircle,
      iconColor: 'acento',
      bgColor: 'seda',
      bulletColor: 'acento',
      title: t('standards.s4.title'),
      items: [
        t('standards.s4.b1'),
        t('standards.s4.b2', { telegram: '@PRIMEPEPUK' }),
      ],
    },
    {
      icon: Heart,
      iconColor: 'acento',
      bgColor: 'seda',
      bulletColor: 'acento',
      title: t('standards.s5.title'),
      items: [t('standards.s5.b1'), t('standards.s5.b2')],
    },
  ];

  return (
    <div className="min-h-screen" >
      

      

      <main className="relative z-10 px-6 lg:px-12 py-12 lg:py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-16 h-16 mx-auto rounded-2xl seda flex items-center justify-center mb-6">
              <Beaker className="w-8 h-8 acento" />
            </div>
            <span className="eyebrow mb-4 block">{t('standards.eyebrow')}</span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tinta mb-4">
              {t('standards.title')}
            </h1>
            <p className="text-base sm:text-lg suave max-w-2xl mx-auto">{t('standards.subtitle')}</p>
          </div>

          <div className="space-y-6">
            {standards.map((standard) => {
              const Icon = standard.icon;
              return (
                <div
                  key={standard.title}
                  className="p-6 sm:p-8 rounded-2xl papel border borde"
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl ${standard.bgColor} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-6 h-6 ${standard.iconColor}`} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold tinta mb-3">{standard.title}</h2>
                      <ul className="space-y-2 suave">
                        {standard.items.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className={`${standard.bulletColor} mt-1`}>•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <p className="suave mb-6">{t('standards.cta.question')}</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="/contact-info" className="btn-primary inline-flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                {t('standards.cta.contact')}
              </a>
              <a href="/#tutorial" className="btn-outline inline-flex items-center gap-2">
                {t('standards.cta.guide')}
              </a>
            </div>
          </div>
        </div>
      </main>

      
    </div>
  );
}
