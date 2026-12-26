import { Truck, MapPin, Package, Globe, Mail } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { useLanguage } from '@/context/LanguageContext';
import { CONFIG } from '@/lib/config';

export default function Shipping() {
  const { format: formatSelectedCurrency } = useCurrency();
  const { t } = useLanguage();

  const deliveryRows = [
    {
      destination: t('shipping.s6.rowMajorCities'),
      express: t('shipping.s6.rowMajorExpress'),
      standard: t('shipping.s6.rowMajorStandard'),
    },
    {
      destination: t('shipping.s6.rowRegional'),
      express: t('shipping.s6.rowRegionalExpress'),
      standard: t('shipping.s6.rowRegionalStandard'),
    },
    {
      destination: t('shipping.s6.rowRemote'),
      express: t('shipping.s6.rowRemoteExpress'),
      standard: t('shipping.s6.rowRemoteStandard'),
    },
    {
      destination: t('shipping.s6.rowInternational'),
      express: t('shipping.s6.rowIntlExpress'),
      standard: t('shipping.s6.rowIntlStandard'),
    },
  ];

  return (
    <div className="min-h-screen" >
      

      

      <main className="relative z-10 px-6 lg:px-12 py-12 lg:py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-16 h-16 mx-auto rounded-2xl seda flex items-center justify-center mb-6">
              <Truck className="w-8 h-8 acento" />
            </div>
            <span className="eyebrow mb-4 block">{t('shipping.eyebrow')}</span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tinta mb-4">
              {t('shipping.title')}
            </h1>
            <p className="text-base sm:text-lg suave">{t('shipping.lastUpdated')}</p>
          </div>

          <div className="prose prose-invert prose-lg max-w-none">
            <div className="p-6 sm:p-8 rounded-2xl papel border borde space-y-8">
              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s1.title')}</h2>
                <p className="suave leading-relaxed">{t('shipping.s1.p1')}</p>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s2.title')}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl papel border borde">
                    <div className="flex items-center gap-3 mb-3">
                      <MapPin className="w-5 h-5 acento" />
                      <span className="font-semibold tinta">{t('shipping.s2.domesticTitle')}</span>
                    </div>
                    <p className="text-sm suave">{t('shipping.s2.domesticDesc')}</p>
                  </div>
                  <div className="p-4 rounded-xl papel border borde">
                    <div className="flex items-center gap-3 mb-3">
                      <Globe className="w-5 h-5 acento" />
                      <span className="font-semibold tinta">{t('shipping.s2.internationalTitle')}</span>
                    </div>
                    <p className="text-sm suave">{t('shipping.s2.internationalDesc')}</p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s3.title')}</h2>
                <div className="space-y-4">
                  <div className="p-4 rounded-xl seda border borde">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Truck className="w-5 h-5 acento" />
                        <span className="font-semibold tinta">{t('shipping.s3.expressTitle')}</span>
                      </div>
                      <span className="acento font-medium">{formatSelectedCurrency(CONFIG.SHIPPING.EXPRESS_PRICE)}</span>
                    </div>
                    <p className="text-sm suave ml-8">                    {t('shipping.s3.expressDesc')}</p>
                  </div>
                  <div className="p-4 rounded-xl seda border borde">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Package className="w-5 h-5 acento" />
                        <span className="font-semibold tinta">{t('shipping.s3.standardTitle')}</span>
                      </div>
                      <span className="acento font-medium">{formatSelectedCurrency(CONFIG.SHIPPING.STANDARD_PRICE)}</span>
                    </div>
                    <p className="text-sm suave ml-8">{t('shipping.s3.standardDesc')}</p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s4.title')}</h2>
                <div className="p-4 rounded-xl seda border borde">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg accion flex items-center justify-center">
                      <span className="tinta font-bold text-sm">{t('common.free')}</span>
                    </div>
                    <span className="font-semibold tinta">{t('shipping.s4.freeTitle')}</span>
                  </div>
                  <p className="text-sm suave ml-11">
                    {t('shipping.s4.freeDesc', { threshold: formatSelectedCurrency(CONFIG.SHIPPING.FREE_THRESHOLD) })}
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s5.title')}</h2>
                <p className="suave leading-relaxed mb-4">{t('shipping.s5.intro')}</p>
                <ul className="list-disc list-inside space-y-2 suave">
                  {[t('shipping.s5.b1'), t('shipping.s5.b2'), t('shipping.s5.b3')].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s6.title')}</h2>
                <p className="suave leading-relaxed mb-4">{t('shipping.s6.intro')}</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b borde">
                        <th className="text-left py-3 px-4 tinta font-semibold">{t('shipping.s6.colDestination')}</th>
                        <th className="text-left py-3 px-4 tinta font-semibold">{t('shipping.s6.colExpress')}</th>
                        <th className="text-left py-3 px-4 tinta font-semibold">{t('shipping.s6.colStandard')}</th>
                      </tr>
                    </thead>
                    <tbody className="suave">
                      {deliveryRows.map((row, index) => (
                        <tr
                          key={row.destination}
                          className={index < deliveryRows.length - 1 ? 'border-b borde' : undefined}
                        >
                          <td className="py-3 px-4">{row.destination}</td>
                          <td className="py-3 px-4">{row.express}</td>
                          <td className="py-3 px-4">{row.standard}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="suave leading-relaxed mt-4 text-sm">{t('shipping.s6.note')}</p>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s7.title')}</h2>
                <p className="suave leading-relaxed">{t('shipping.s7.p1')}</p>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s8.title')}</h2>
                <p className="suave leading-relaxed">{t('shipping.s8.p1')}</p>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s9.title')}</h2>
                <p className="suave leading-relaxed mb-4">{t('shipping.s9.p1')}</p>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s10.title')}</h2>
                <p className="suave leading-relaxed">{t('shipping.s10.p1')}</p>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s11.title')}</h2>
                <p className="suave leading-relaxed">{t('shipping.s11.p1')}</p>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s12.title')}</h2>
                <p className="suave leading-relaxed">{t('shipping.s12.p1')}</p>
              </section>

              <section>
                <h2 className="text-xl font-bold tinta mb-4">{t('shipping.s13.title')}</h2>
                <p className="suave leading-relaxed mb-4">{t('shipping.s13.intro')}</p>
                <div className="flex items-center gap-3 p-4 rounded-xl papel border borde">
                  <Mail className="w-5 h-5 acento" />
                  <a
                    href={`mailto:${t('common.contactEmail')}`}
                    className="tinta  transition-colors"
                  >
                    {t('common.contactEmail')}
                  </a>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      
    </div>
  );
}
