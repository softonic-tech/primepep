import { Mail, MessageCircle, Clock, MapPin, ExternalLink, Send } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function ContactInfo() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen" >
      {/* Grid Overlay */}
      

      {/* Navigation */}
      

      {/* Main Content */}
      <main className="relative z-10 px-6 lg:px-12 py-12 lg:py-20">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <span className="eyebrow mb-4 block">{t('contactInfo.eyebrow')}</span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tinta mb-4">
              {t('contactInfo.titleBefore')}
              <span className="gradient-text">{t('contactInfo.titleHighlight')}</span>
            </h1>
            <p className="text-base sm:text-lg suave max-w-xl mx-auto">{t('contactInfo.subtitle')}</p>
          </div>

          {/* Contact Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {/* Email */}
            <div className="p-6 rounded-2xl papel border borde hover:border-[rgba(255,114,167,0.3)] transition-colors">
              <div className="w-12 h-12 rounded-xl seda flex items-center justify-center mb-4">
                <Mail className="w-6 h-6 acento" />
              </div>
              <h3 className="text-lg font-bold tinta mb-2">{t('contactInfo.emailTitle')}</h3>
              <p className="text-sm suave mb-4">{t('contactInfo.emailDescription')}</p>
              <a
                href={`mailto:${t('contactInfo.emailAddress')}`}
                className="inline-flex items-center gap-2 acento hover:underline"
              >
                {t('contactInfo.emailAddress')}
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Telegram */}
            <div className="p-6 rounded-2xl papel border borde hover:border-[rgba(59,130,246,0.3)] transition-colors">
              <div className="w-12 h-12 rounded-xl seda flex items-center justify-center mb-4">
                <Send className="w-6 h-6 acento" />
              </div>
              <h3 className="text-lg font-bold tinta mb-2">{t('contactInfo.telegramTitle')}</h3>
              <p className="text-sm suave mb-4">{t('contactInfo.telegramDescription')}</p>
              <a
                href="/contact"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 acento hover:underline"
              >
                {t('contactInfo.telegramHandle')}
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Response Time */}
            <div className="p-6 rounded-2xl papel border borde hover:border-[rgba(139,92,246,0.3)] transition-colors">
              <div className="w-12 h-12 rounded-xl seda flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 acento" />
              </div>
              <h3 className="text-lg font-bold tinta mb-2">{t('contactInfo.responseTimeTitle')}</h3>
              <p className="text-sm suave mb-4">{t('contactInfo.responseTimeDescription')}</p>
              <span className="acento font-medium">{t('contactInfo.responseTimeValue')}</span>
            </div>
          </div>

          {/* Telegram Support Section */}
          <div className="p-6 sm:p-8 rounded-2xl seda border borde mb-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#3B82F6] flex items-center justify-center">
                    <Send className="w-5 h-5 tinta" />
                  </div>
                  <h2 className="text-2xl font-bold tinta">{t('contactInfo.telegramSupportHeading')}</h2>
                </div>
                <p className="suave mb-6">{t('contactInfo.telegramSupportDescription')}</p>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <MessageCircle className="w-5 h-5 acento" />
                    <span className="tinta">
                      {t('contactInfo.telegramUsernameLabel')}{' '}
                      <span className="acento">{t('contactInfo.telegramUsername')}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 acento" />
                    <span className="tinta">
                      {t('contactInfo.telegramResponseLabel')}{' '}
                      <span className="acento">{t('contactInfo.telegramResponseValue')}</span>
                    </span>
                  </div>
                </div>
                <a
                  href="/contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-[#3B82F6] tinta font-medium  transition-colors"
                >
                  <Send className="w-4 h-4" />
                  {t('contactInfo.telegramCta')}
                </a>
              </div>
              <div className="flex justify-center">
                <div className="p-4 rounded-2xl bg-white">
                  {/* Telegram QR Code */}
                  <svg viewBox="0 0 200 200" className="w-48 h-48">
                    {/* Background */}
                    <rect width="200" height="200" fill="white" />

                    {/* Telegram Logo in center */}
                    <circle cx="100" cy="100" r="35" fill="#3B82F6" />
                    <path
                      d="M125 75 L85 110 L75 100 L115 65 Z"
                      fill="white"
                      transform="translate(5, 5)"
                    />
                    <path
                      d="M125 75 L85 110 L95 120 L135 85 Z"
                      fill="white"
                      transform="translate(5, 5)"
                    />

                    {/* QR Code Pattern - Simplified representation */}
                    <rect x="15" y="15" width="40" height="40" fill="none" stroke="#0C090E" strokeWidth="4" />
                    <rect x="25" y="25" width="20" height="20" fill="#0C090E" />

                    <rect x="145" y="15" width="40" height="40" fill="none" stroke="#0C090E" strokeWidth="4" />
                    <rect x="155" y="25" width="20" height="20" fill="#0C090E" />

                    <rect x="15" y="145" width="40" height="40" fill="none" stroke="#0C090E" strokeWidth="4" />
                    <rect x="25" y="155" width="20" height="20" fill="#0C090E" />

                    <g fill="#0C090E">
                      <rect x="65" y="15" width="8" height="8" />
                      <rect x="85" y="15" width="8" height="8" />
                      <rect x="105" y="15" width="8" height="8" />
                      <rect x="65" y="30" width="8" height="8" />
                      <rect x="95" y="30" width="8" height="8" />
                      <rect x="115" y="30" width="8" height="8" />
                      <rect x="75" y="45" width="8" height="8" />
                      <rect x="105" y="45" width="8" height="8" />
                      <rect x="125" y="45" width="8" height="8" />

                      <rect x="15" y="65" width="8" height="8" />
                      <rect x="35" y="65" width="8" height="8" />
                      <rect x="55" y="65" width="8" height="8" />
                      <rect x="15" y="80" width="8" height="8" />
                      <rect x="45" y="80" width="8" height="8" />
                      <rect x="55" y="95" width="8" height="8" />
                      <rect x="25" y="110" width="8" height="8" />
                      <rect x="45" y="110" width="8" height="8" />
                      <rect x="35" y="125" width="8" height="8" />

                      <rect x="145" y="65" width="8" height="8" />
                      <rect x="165" y="65" width="8" height="8" />
                      <rect x="185" y="65" width="8" height="8" />
                      <rect x="155" y="80" width="8" height="8" />
                      <rect x="175" y="80" width="8" height="8" />
                      <rect x="145" y="95" width="8" height="8" />
                      <rect x="165" y="95" width="8" height="8" />
                      <rect x="185" y="110" width="8" height="8" />
                      <rect x="155" y="125" width="8" height="8" />

                      <rect x="65" y="145" width="8" height="8" />
                      <rect x="85" y="145" width="8" height="8" />
                      <rect x="105" y="145" width="8" height="8" />
                      <rect x="125" y="155" width="8" height="8" />
                      <rect x="145" y="155" width="8" height="8" />
                      <rect x="75" y="170" width="8" height="8" />
                      <rect x="95" y="170" width="8" height="8" />
                      <rect x="115" y="170" width="8" height="8" />
                      <rect x="165" y="170" width="8" height="8" />
                      <rect x="185" y="185" width="8" height="8" />
                    </g>
                  </svg>
                  <p className="text-center text-sm tinta mt-2 font-medium">
                    {t('contactInfo.qrCaption')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl papel border borde">
              <div className="flex items-center gap-3 mb-4">
                <MapPin className="w-5 h-5 acento" />
                <h3 className="text-lg font-bold tinta">{t('contactInfo.locationTitle')}</h3>
              </div>
              <p className="suave">{t('contactInfo.locationDescription')}</p>
            </div>

            <div className="p-6 rounded-2xl papel border borde">
              <div className="flex items-center gap-3 mb-4">
                <MessageCircle className="w-5 h-5 acento" />
                <h3 className="text-lg font-bold tinta">{t('contactInfo.supportHoursTitle')}</h3>
              </div>
              <p className="suave">{t('contactInfo.supportHoursDescription')}</p>
            </div>
          </div>

          {/* Contact Form Link */}
          <div className="mt-12 text-center">
            <p className="suave mb-4">{t('contactInfo.formPrompt')}</p>
            <a href="/contact" className="inline-flex items-center gap-2 btn-primary">
              <MessageCircle className="w-4 h-4" />
              {t('contactInfo.formCta')}
            </a>
          </div>
        </div>
      </main>

      {/* Footer */}
      
    </div>
  );
}
