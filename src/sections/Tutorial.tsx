import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Droplets, Syringe, RotateCw, Calculator } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

function ReconstitutionCalculator() {
  const { t } = useLanguage();
  const [peptideAmount, setPeptideAmount] = useState<number>(5);
  const [bacWater, setBacWater] = useState<number>(1);
  const [desiredDose, setDesiredDose] = useState<number>(0.25);

  const concentration = peptideAmount / bacWater;
  const volumeToDraw = desiredDose / concentration;
  const unitsOnSyringe = volumeToDraw * 100;
  const totalDoses = Math.floor(peptideAmount / desiredDose);

  return (
    <div className="mt-10 p-6 rounded-2xl bg-[rgba(17,24,39,0.8)] border border-[rgba(139,92,246,0.3)]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-[rgba(139,92,246,0.2)] flex items-center justify-center">
          <Calculator className="w-6 h-6 text-[#8B5CF6]" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-[#F4F6FA]">{t('tutorial.calcTitle')}</h3>
          <p className="text-sm text-[#A9B3C7]">{t('tutorial.calcSubtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="space-y-2">
          <label className="text-sm text-[#A9B3C7] block">{t('tutorial.peptideAmount')}</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={peptideAmount}
              onChange={(e) => setPeptideAmount(Math.max(0.1, parseFloat(e.target.value) || 0))}
              className="flex-1 px-3 py-2 rounded-lg bg-[rgba(7,10,18,0.6)] border border-[rgba(244,246,250,0.15)] text-[#F4F6FA] text-sm focus:border-[#8B5CF6] focus:outline-none"
              step="0.1"
              min="0.1"
            />
            <span className="text-sm text-[#A9B3C7]">mg</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm text-[#A9B3C7] block">{t('tutorial.bacWater')}</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={bacWater}
              onChange={(e) => setBacWater(Math.max(0.1, parseFloat(e.target.value) || 0))}
              className="flex-1 px-3 py-2 rounded-lg bg-[rgba(7,10,18,0.6)] border border-[rgba(244,246,250,0.15)] text-[#F4F6FA] text-sm focus:border-[#8B5CF6] focus:outline-none"
              step="0.1"
              min="0.1"
            />
            <span className="text-sm text-[#A9B3C7]">mL</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm text-[#A9B3C7] block">{t('tutorial.desiredDose')}</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={desiredDose}
              onChange={(e) => setDesiredDose(Math.max(0.01, parseFloat(e.target.value) || 0))}
              className="flex-1 px-3 py-2 rounded-lg bg-[rgba(7,10,18,0.6)] border border-[rgba(244,246,250,0.15)] text-[#F4F6FA] text-sm focus:border-[#8B5CF6] focus:outline-none"
              step="0.01"
              min="0.01"
            />
            <span className="text-sm text-[#A9B3C7]">mg</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[rgba(255,114,167,0.1)] border border-[rgba(255,114,167,0.2)]">
          <p className="text-xs text-[#A9B3C7] mb-1">{t('tutorial.concentration')}</p>
          <p className="text-lg font-bold text-[#FF72A7]">{concentration.toFixed(2)} <span className="text-xs font-normal">mg/mL</span></p>
        </div>

        <div className="p-4 rounded-xl bg-[rgba(139,92,246,0.1)] border border-[rgba(139,92,246,0.2)]">
          <p className="text-xs text-[#A9B3C7] mb-1">{t('tutorial.volumeToDraw')}</p>
          <p className="text-lg font-bold text-[#8B5CF6]">{volumeToDraw.toFixed(3)} <span className="text-xs font-normal">mL</span></p>
        </div>

        <div className="p-4 rounded-xl bg-[rgba(245,158,11,0.1)] border border-[rgba(245,158,11,0.2)]">
          <p className="text-xs text-[#A9B3C7] mb-1">{t('tutorial.onSyringe')}</p>
          <p className="text-lg font-bold text-[#F59E0B]">{unitsOnSyringe.toFixed(1)} <span className="text-xs font-normal">{t('tutorial.units')}</span></p>
        </div>

        <div className="p-4 rounded-xl bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.2)]">
          <p className="text-xs text-[#A9B3C7] mb-1">{t('tutorial.totalDoses')}</p>
          <p className="text-lg font-bold text-[#22C55E]">{totalDoses} <span className="text-xs font-normal">{t('tutorial.doses')}</span></p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-[rgba(244,246,250,0.08)]">
        <p className="text-xs text-[#A9B3C7] mb-2">{t('tutorial.quickPresets')}</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setPeptideAmount(5); setBacWater(1); setDesiredDose(0.25); }}
            className="px-3 py-1.5 rounded-full text-xs bg-[rgba(139,92,246,0.15)] text-[#8B5CF6] hover:bg-[rgba(139,92,246,0.25)] transition-colors"
          >
            5mg + 1mL @ 250mcg
          </button>
          <button
            onClick={() => { setPeptideAmount(10); setBacWater(2); setDesiredDose(0.5); }}
            className="px-3 py-1.5 rounded-full text-xs bg-[rgba(139,92,246,0.15)] text-[#8B5CF6] hover:bg-[rgba(139,92,246,0.25)] transition-colors"
          >
            10mg + 2mL @ 500mcg
          </button>
          <button
            onClick={() => { setPeptideAmount(2); setBacWater(1); setDesiredDose(0.1); }}
            className="px-3 py-1.5 rounded-full text-xs bg-[rgba(139,92,246,0.15)] text-[#8B5CF6] hover:bg-[rgba(139,92,246,0.25)] transition-colors"
          >
            2mg + 1mL @ 100mcg
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Tutorial() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  const steps = [
    {
      number: '01',
      icon: Droplets,
      title: t('tutorial.step1Title'),
      description: t('tutorial.step1Desc'),
    },
    {
      number: '02',
      icon: Syringe,
      title: t('tutorial.step2Title'),
      description: t('tutorial.step2Desc'),
    },
    {
      number: '03',
      icon: RotateCw,
      title: t('tutorial.step3Title'),
      description: t('tutorial.step3Desc'),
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

      const stepCards = stepsRef.current?.querySelectorAll('.step-card');
      if (stepCards) {
        gsap.fromTo(
          stepCards,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.15,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: stepsRef.current,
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
      id="tutorial"
      className="relative z-30 py-20 lg:py-28"
      style={{ background: '#0C090E' }}
    >
      <div className="absolute inset-0 grid-overlay opacity-60" />

      <div className="relative z-10 px-6 lg:px-12 max-w-5xl mx-auto">
        <div ref={headerRef} className="text-center mb-12">
          <span className="eyebrow mb-4 block">{t('tutorial.eyebrow')}</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#F4F6FA] mb-4">
            {t('tutorial.titleBefore')}<span className="gradient-text">{t('tutorial.titleHighlight')}</span>
          </h2>
          <p className="text-base sm:text-lg text-[#A9B3C7] max-w-xl mx-auto">
            {t('tutorial.subtitle')}
          </p>
        </div>

        <div ref={stepsRef} className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {steps.map((step, index) => (
            <div
              key={index}
              className="step-card relative p-6 rounded-2xl bg-[rgba(17,24,39,0.6)] border border-[rgba(244,246,250,0.08)] text-center group hover:border-[rgba(255,114,167,0.3)] transition-all duration-300"
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#FF72A7] text-[#0C090E] text-xs font-bold">
                {t('tutorial.step')} {step.number}
              </div>

              <div className="w-16 h-16 mx-auto rounded-2xl bg-[rgba(255,114,167,0.1)] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <step.icon className="w-8 h-8 text-[#FF72A7]" />
              </div>

              <h3 className="text-lg font-bold text-[#F4F6FA] mb-2">{step.title}</h3>
              <p className="text-sm text-[#A9B3C7]">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 p-4 rounded-xl bg-[rgba(255,114,167,0.05)] border border-[rgba(255,114,167,0.15)]">
          <p className="text-center text-sm text-[#A9B3C7]">
            <span className="text-[#FF72A7] font-medium">{t('tutorial.noteLabel')}</span>{' '}
            {t('tutorial.noteBody')}
          </p>
        </div>

        <ReconstitutionCalculator />
      </div>
    </section>
  );
}
