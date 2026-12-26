import {Selector} from '../Controles';
import { useState } from 'react';
import { Mail, Send, MessageCircle, Clock, MapPin } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { trackContactFormSubmit } from '@/lib/analytics';

const correo = import.meta.env.VITE_CONTACT_EMAIL || ''
const SUBJECT_OPTIONS = [
  { valueKey: 'contact.subjectProductInquiry' as const },
  { valueKey: 'contact.subjectOrderStatus' as const },
  { valueKey: 'contact.subjectShippingQuestion' as const },
  { valueKey: 'contact.subjectGeneralSupport' as const },
  { valueKey: 'contact.subjectOther' as const },
];

export default function Contact() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correo) return;
    setIsSubmitting(true);

    const subject = formData.subject || t('contact.defaultMailSubject');
    const mailtoLink = `mailto:${correo || 'Correo pendiente de configuración'}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(
      `${t('contact.labelName')}: ${formData.name}\n${t('contact.labelEmail')}: ${formData.email}\n\n${t('contact.labelMessage')}:\n${formData.message}`,
    )}`;

    trackContactFormSubmit({ subject }, () => {
      window.location.href = mailtoLink;
      setIsSubmitting(false);
      setIsSent(true);
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen" >
      {/* Grid Overlay */}
      

      {/* Navigation */}
      

      {/* Main Content */}
      <main className="relative z-10 px-6 lg:px-12 py-12 lg:py-20">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <span className="eyebrow mb-4 block">Atención al cliente</span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tinta mb-4">
              {t('contact.titleBefore')}
              <span className="gradient-text">{t('contact.titleHighlight')}</span>
            </h1>
            <p className="text-base sm:text-lg suave max-w-xl mx-auto">{t('contact.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Info */}
            <div className="lg:col-span-1 space-y-6">
              <div className="p-5 rounded-2xl papel border borde">
                <div className="w-10 h-10 rounded-xl seda flex items-center justify-center mb-3">
                  <Mail className="w-5 h-5 acento" />
                </div>
                <h3 className="text-sm font-bold tinta mb-1">{t('contact.emailTitle')}</h3>
                <a
                  href={correo?'mailto:'+correo:undefined}
                  className="text-sm suave  transition-colors"
                >
                  {correo || 'Correo pendiente de configuración'}
                </a>
              </div>

              <div className="p-5 rounded-2xl papel border borde">
                <div className="w-10 h-10 rounded-xl seda flex items-center justify-center mb-3">
                  <Clock className="w-5 h-5 acento" />
                </div>
                <h3 className="text-sm font-bold tinta mb-1">{t('contact.responseTimeTitle')}</h3>
                <p className="text-sm suave">{t('contact.responseTimeValue')}</p>
              </div>

              <div className="p-5 rounded-2xl papel border borde">
                <div className="w-10 h-10 rounded-xl seda flex items-center justify-center mb-3">
                  <MapPin className="w-5 h-5 acento" />
                </div>
                <h3 className="text-sm font-bold tinta mb-1">{t('contact.locationTitle')}</h3>
                <p className="text-sm suave">{t('contact.locationValue')}</p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="p-6 sm:p-8 rounded-2xl papel border borde">
                {isSent ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto rounded-full seda flex items-center justify-center mb-4">
                      <MessageCircle className="w-8 h-8 acento" />
                    </div>
                    <h3 className="text-xl font-bold tinta mb-2">{t('contact.sentHeading')}</h3>
                    <p className="text-sm suave mb-6">
                      {t('contact.sentDescriptionBefore')}
                      <a
                        href={correo?'mailto:'+correo:undefined}
                        className="acento hover:underline"
                      >
                        {correo || 'Correo pendiente de configuración'}
                      </a>
                      {t('contact.sentDescriptionAfter')}
                    </p>
                    <button
                      onClick={() => {
                        setIsSent(false);
                        setFormData({ name: '', email: '', subject: '', message: '' });
                      }}
                      className="btn-outline"
                    >
                      {t('contact.sendAnother')}
                    </button>
                  </div>
                ) : (
                  <form id="contact-form" onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="Contact1" className="block text-sm suave mb-2">{t('contact.labelName')}</label>
                        <input id="Contact1"
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors"
                          placeholder={t('contact.placeholderName')}
                        />
                      </div>
                      <div>
                        <label htmlFor="Contact2" className="block text-sm suave mb-2">{t('contact.labelEmail')}</label>
                        <input id="Contact2"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors"
                          placeholder={t('contact.placeholderEmail')}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm suave mb-2">{t('contact.labelSubject')}</label>
                      <Selector etiqueta={t('contact.labelSubject')} inicial={t('contact.subjectPlaceholder')} valor={formData.subject} cambiar={subject=>setFormData(v=>({...v,subject}))} opciones={SUBJECT_OPTIONS.map(({valueKey})=>t(valueKey))}/>
                    </div>

                    <div>
                      <label htmlFor="Contact3" className="block text-sm suave mb-2">{t('contact.labelMessage')}</label>
                      <textarea id="Contact3"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="w-full px-4 py-3 rounded-xl papel border borde tinta placeholder-[#A9B3C7] focus:outline-none focus:border-[#FF72A7] transition-colors resize-none"
                        placeholder={t('contact.placeholderMessage')}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting || !correo}
                      className="w-full btn-primary flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-[#0C090E] border-t-transparent rounded-full animate-spin" />
                          {t('contact.submitting')}
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          {t('contact.submit')}
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      
    </div>
  );
}
