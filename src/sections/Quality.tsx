import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, FlaskConical, Shield, Award, MessageCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

export default function Quality() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  const features = [
    {
      icon: FlaskConical,
      title: t('quality.feature1Title'),
      description: t('quality.feature1Desc'),
    },
    {
      icon: Check,
      title: t('quality.feature2Title'),
      description: t('quality.feature2Desc'),
    },
    {
      icon: Shield,
      title: t('quality.feature3Title'),
      description: t('quality.feature3Desc'),
    },
  ];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: headerRef.current,
            start: 'top 85%',
            end: 'top 60%',
            scrub: true,
          },
        }
      );

      const cards = cardsRef.current?.querySelectorAll('.quality-card');
      if (cards) {
        gsap.fromTo(
          cards,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.15,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: cardsRef.current,
              start: 'top 85%',
              end: 'top 50%',
              scrub: true,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="quality"
      className="relative z-20 py-20 lg:py-28"
      style={{ background: '#0C090E' }}
    >
      {/* Grid Overlay */}
      <div className="absolute inset-0 grid-overlay opacity-60" />

      <div className="relative z-10 px-6 lg:px-12 max-w-6xl mx-auto">
        {/* Header */}
        <div ref={headerRef} className="text-center mb-12">
          <span className="eyebrow mb-4 block">{t('quality.eyebrow')}</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#F4F6FA] mb-4">
            {t('quality.titleBefore')}<span className="gradient-text">{t('quality.titleHighlight')}</span>
          </h2>
          <p className="text-base sm:text-lg text-[#A9B3C7] max-w-2xl mx-auto">
            {t('quality.subtitle')}
          </p>
        </div>

        {/* Feature Cards */}
        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="quality-card p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)] hover:border-[rgba(255,114,167,0.3)] transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-[rgba(255,114,167,0.1)] flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-[#FF72A7]" />
              </div>
              <h3 className="text-lg font-bold text-[#F4F6FA] mb-3">{feature.title}</h3>
              <p className="text-sm text-[#A9B3C7] leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(255,114,167,0.1)] border border-[rgba(255,114,167,0.2)]">
            <Award className="w-4 h-4 text-[#FF72A7]" />
            <span className="text-xs text-[#F4F6FA]">{t('quality.badgePurity')}</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.2)]">
            <FlaskConical className="w-4 h-4 text-[#8B5CF6]" />
            <span className="text-xs text-[#F4F6FA]">{t('quality.badgeHplc')}</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(59,130,246,0.1)] border border-[rgba(59,130,246,0.2)]">
            <Shield className="w-4 h-4 text-[#3B82F6]" />
            <span className="text-xs text-[#F4F6FA]">{t('quality.badgeLabGrade')}</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(236,72,153,0.1)] border border-[rgba(236,72,153,0.2)]">
            <MessageCircle className="w-4 h-4 text-[#EC4899]" />
            <span className="text-xs text-[#F4F6FA]">{t('quality.badgeSupport')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
