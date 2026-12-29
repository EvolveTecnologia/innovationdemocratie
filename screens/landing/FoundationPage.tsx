import React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import CorporateHeader from '../../components/CorporateHeader';
import LandingFooter, { LandingView } from '../../components/LandingFooter';
import NewsletterSection from '../../components/NewsletterSection';
import { ParallaxBackdrop, ScrollReveal, AnimatedCounter } from '../../components/ScrollFX';
import {
  IFD_AUTHORS,
  IFD_IMPACT_METRICS,
  IFD_LABS,
  IFD_MISSIONS,
  IFD_TIMELINE,
} from '../../data/ifdContent';
import { useLanguage } from '../../contexts/LanguageContext';

interface FoundationPageProps {
  onViewChange: (view: LandingView) => void;
  onEnterPlatform: () => void;
}

const FoundationPage: React.FC<FoundationPageProps> = ({ onViewChange, onEnterPlatform }) => {
  const { t, language } = useLanguage();
  const loc = language === 'en' ? 'en' : 'fr';

  return (
    <div className="min-h-screen bg-white text-[#1E1E1E] font-sans overflow-x-hidden">
      <CorporateHeader
        currentView="foundation"
        onViewChange={onViewChange}
        onEnterPlatform={onEnterPlatform}
        overDarkHero={true}
      />

      {/* Full-bleed Parallax Hero */}
      <ParallaxBackdrop
        imageUrl="/assets/ifd/hero1.webp"
        imageAlt={t('Forum de la Fondation de l’Innovation pour la Démocratie', 'Innovation Foundation for Democracy Forum')}
        overlayClassName="bg-gradient-to-r from-[#1E1E1E]/90 via-[#1E1E1E]/75 to-[#1E1E1E]/40"
        className="pt-32 pb-20 md:pt-40 md:pb-28 px-6 md:px-14"
      >
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F2D200] mb-4">
            {t('La Fondation · Johannesburg', 'The Foundation · Johannesburg')}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-medium text-white leading-[1.08] max-w-4xl [text-wrap:balance]">
            {t(
              'Une institution panafricaine au service du renouveau démocratique',
              'A pan-African institution dedicated to democratic renewal'
            )}
          </h1>
          <p className="text-white/80 text-base md:text-lg leading-relaxed max-w-2xl mt-6">
            {t(
              'Créée en 2022 à Johannesburg sous droit sud-africain, la Fondation relie recherche ouverte, formation citoyenne, réseaux de femmes et de jeunes et laboratoires territoriaux à travers l’Afrique et ses diasporas.',
              'Founded in 2022 in Johannesburg under South African law, the Foundation bridges open research, civic education, women and youth networks, and territorial labs across Africa and its diasporas.'
            )}
          </p>
        </div>
      </ParallaxBackdrop>

      {/* Editorial Quote & Director's Note */}
      <section className="py-20 md:py-24 px-6 md:px-14 bg-[#F6F4EF] border-b border-[#1E1E1E]/10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <ScrollReveal className="lg:col-span-5">
            <div className="overflow-hidden border border-[#1E1E1E]/10 bg-[#1E1E1E]">
              <img
                src="/assets/ifd/cover-video.webp"
                alt="Prof. Achille Mbembe — Innovation Foundation for Democracy"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <p className="text-xs text-[#4A4A4A] mt-3">
              Prof. Achille Mbembe · {t('Directeur Général, Prix Holberg 2024', 'Director General, 2024 Holberg Prize')}
            </p>
          </ScrollReveal>

          <ScrollReveal delayMs={120} className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E]">
              {t('Éditorial', 'Editorial')}
            </p>
            <blockquote className="font-editorial text-2xl sm:text-3xl leading-[1.3] text-[#1E1E1E]">
              {t(
                '« Réinventer la démocratie en Afrique suppose de la rattacher au temps long, aux archives et cultures du continent, et au soin du vivant. »',
                '“Reinventing democracy in Africa requires anchoring it in deep time, continental archives and cultures, and care for the living world.”'
              )}
            </blockquote>
            <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              {t(
                'À travers ses quatre missions — Recherche, Formations & débats, Réseau et Ressources — la Fondation soutient les initiatives locales qui fonctionnent, encourage la circulation des savoirs endogènes et outille les générations montantes pour imaginer des institutions plus justes et inclusives.',
                'Across its four missions—Research, Training & Debates, Network, and Resources—the Foundation amplifies proven local initiatives, advances endogenous knowledge circulation, and equips emerging generations to build fairer, more inclusive institutions.'
              )}
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Four Missions */}
      <section className="py-20 md:py-24 px-6 md:px-14 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#1E1E1E]/10 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E] mb-2">
                {t('Mandat fondateur', 'Founding Mandate')}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1E1E]">
                {t('Nos quatre missions', 'Our four missions')}
              </h2>
            </div>
            <p className="text-sm text-[#4A4A4A] max-w-md">
              {t(
                'Une architecture complémentaire pensée pour relier la réflexion théorique à l’action citoyenne sur le terrain.',
                'A complementary structure connecting rigorous thought to grassroots civic action.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {IFD_MISSIONS.map((mission, idx) => (
              <ScrollReveal key={mission.id} delayMs={idx * 70}>
                <div className="h-full border-t-2 pt-6 space-y-3" style={{ borderColor: mission.accentHex }}>
                  <p className="text-xs font-bold tracking-[0.18em] text-[#4A4A4A] tabular-nums">
                    {mission.indexLabel}
                  </p>
                  <h3 className="font-editorial text-2xl font-medium text-[#1E1E1E]">
                    {mission.title[loc]}
                  </h3>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    {mission.description[loc]}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Metrics Strip over Parallax Backdrop */}
      <ParallaxBackdrop
        imageUrl="/assets/ifd/hero2.webp"
        imageAlt={t('Rencontres et débats panafricains', 'Pan-African debates and gatherings')}
        overlayClassName="bg-[#1E1E1E]/80"
        className="py-20 px-6 md:px-14 text-white"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {IFD_IMPACT_METRICS.map((metric, idx) => (
            <div key={metric.id} className="space-y-2 border-t border-[#F2D200]/60 pt-5">
              <p className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium text-[#F2D200] leading-none">
                <AnimatedCounter value={metric.value} durationMs={1350 + idx * 140} />
              </p>
              <p className="text-sm sm:text-base font-semibold text-white pt-1">{metric.label[loc]}</p>
              <p className="text-xs text-white/70">
                {metric.context[loc]} · {metric.timeframe}
              </p>
            </div>
          ))}
        </div>
      </ParallaxBackdrop>

      {/* Timeline 2021 - 2023 */}
      <section className="py-20 md:py-24 px-6 md:px-14 bg-[#F6F4EF] border-b border-[#1E1E1E]/10">
        <div className="max-w-5xl mx-auto">
          <div className="mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E] mb-2">
              {t('Genèse & jalons', 'History & Milestones')}
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1E1E]">
              {t('Une dynamique construite par la consultation', 'Built through continental consultation')}
            </h2>
          </div>

          <div className="divide-y divide-[#1E1E1E]/10 border-y border-[#1E1E1E]/10">
            {IFD_TIMELINE.map((step, idx) => (
              <ScrollReveal key={step.id} delayMs={idx * 60}>
                <div className="py-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-start">
                  <div className="md:col-span-3 text-xs font-bold uppercase tracking-wider text-[#2E5B1A] tabular-nums">
                    {step.dateLabel[loc]}
                  </div>
                  <div className="md:col-span-9 space-y-1.5">
                    <h3 className="font-editorial text-xl sm:text-2xl font-medium text-[#1E1E1E]">
                      {step.title[loc]}
                    </h3>
                    <p className="text-sm text-[#4A4A4A] leading-relaxed">{step.description[loc]}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & Team Directory */}
      <section className="py-20 md:py-24 px-6 md:px-14 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 pb-6 border-b border-[#1E1E1E]/10 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E] mb-2">
                {t('Gouvernance & Équipes', 'Governance & Teams')}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1E1E]">
                {t('Les visages de la Fondation et des Labos', 'People behind the Foundation and Labs')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onViewChange('partners')}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E5B1A] hover:text-[#E63928] bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap"
            >
              <span>{t('Voir les 16 partenaires', 'View all 16 partners')}</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {IFD_AUTHORS.map((member) => (
              <div
                key={member.id}
                className="border-t border-[#1E1E1E]/10 pt-5 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 flex items-center justify-center text-xs font-bold tracking-wider shrink-0 ${
                        member.isLeadership
                          ? 'bg-[#2E5B1A] text-white'
                          : 'bg-[#F6F4EF] text-[#1E1E1E] border border-[#1E1E1E]/10'
                      }`}
                    >
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-[#1E1E1E] truncate">{member.fullName}</h3>
                      <p className="text-xs text-[#B3781E] font-medium truncate">
                        {member.role[loc]}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[#4A4A4A] leading-relaxed">{member.bio[loc]}</p>
                </div>
                <p className="text-[11px] text-[#4A4A4A]/80 pt-1">
                  {member.organization} · {member.country}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regional Labs Overview */}
      <section className="py-20 px-6 md:px-14 bg-[#F6F4EF] border-t border-[#1E1E1E]/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E] mb-2">
                {t('Ancrage continental', 'Continental Footprint')}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1E1E]">
                {t('Nos Laboratoires & Corridors', 'Our Labs & Corridors')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onViewChange('atelier')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E1E1E] hover:bg-[#2E5B1A] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <span>{t('Ouvrir la carte interactive', 'Open interactive map')}</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {IFD_LABS.map((lab) => (
              <button
                key={lab.id}
                type="button"
                onClick={() => onViewChange('atelier')}
                className="text-left group bg-white border border-[#1E1E1E]/10 hover:border-[#2E5B1A] transition-colors overflow-hidden cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#1E1E1E]">
                  <img
                    src={lab.imageUrl || '/assets/ifd/hero3.webp'}
                    alt={lab.name[loc]}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <p className="text-[11px] text-[#B3781E] font-bold uppercase tracking-wider">
                      {lab.region[loc]}
                    </p>
                    <h3 className="font-editorial text-xl font-medium text-[#1E1E1E]">
                      {lab.name[loc]}
                    </h3>
                    <p className="text-xs text-[#4A4A4A] leading-relaxed line-clamp-2">
                      {lab.description[loc]}
                    </p>
                  </div>
                  <p className="text-xs text-[#4A4A4A] pt-3 border-t border-[#1E1E1E]/10 inline-flex items-center gap-1.5">
                    <MapPin size={13} className="text-[#E63928]" />
                    <span>
                      {lab.city}, {lab.country}
                    </span>
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <NewsletterSection />
      <LandingFooter onViewChange={onViewChange} />
    </div>
  );
};

export default FoundationPage;
