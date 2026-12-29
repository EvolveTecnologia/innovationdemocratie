import React, { useState } from 'react';
import { MapPin, ArrowRight, Layers } from 'lucide-react';
import CorporateHeader from '../../components/CorporateHeader';
import LandingFooter, { LandingView } from '../../components/LandingFooter';
import NewsletterSection from '../../components/NewsletterSection';
import { ParallaxBackdrop, ScrollReveal } from '../../components/ScrollFX';
import { IFD_ATELIER_TOOLS, IFD_LABS } from '../../data/ifdContent';
import type { LabLayer } from '../../data/ifdSchema';
import { getLabById } from '../../lib/ifdCms';
import { useLanguage } from '../../contexts/LanguageContext';

interface AtelierPageProps {
  onViewChange: (view: LandingView) => void;
  onEnterPlatform: () => void;
}

const LAYER_COLORS: Record<LabLayer, string> = {
  headquarters: '#E63928',
  lab: '#2E5B1A',
  corridor: '#B3781E',
  partner_hub: '#1E1E1E',
};

const AtelierPage: React.FC<AtelierPageProps> = ({ onViewChange, onEnterPlatform }) => {
  const { t, language } = useLanguage();
  const loc = language === 'en' ? 'en' : 'fr';

  const [layerFilter, setLayerFilter] = useState<'all' | LabLayer>('all');
  const [selectedLabId, setSelectedLabId] = useState<string>(IFD_LABS[0].id);

  const visibleLabs =
    layerFilter === 'all' ? IFD_LABS : IFD_LABS.filter((l) => l.layer === layerFilter);

  const activeLab =
    visibleLabs.find((l) => l.id === selectedLabId) ||
    IFD_LABS.find((l) => l.id === selectedLabId) ||
    IFD_LABS[0];

  const layerTabs: { id: 'all' | LabLayer; label: string }[] = [
    { id: 'all', label: t('Tous les pôles', 'All hubs') },
    { id: 'headquarters', label: t('Siège social', 'Headquarters') },
    { id: 'lab', label: t('Laboratoires', 'Regional Labs') },
    { id: 'corridor', label: t('Corridors', 'Corridors') },
  ];

  return (
    <div className="min-h-screen bg-white text-[#1E1E1E] font-sans overflow-x-hidden">
      <CorporateHeader
        currentView="atelier"
        onViewChange={onViewChange}
        onEnterPlatform={onEnterPlatform}
        overDarkHero={true}
      />

      {/* Parallax Hero */}
      <ParallaxBackdrop
        imageUrl="/assets/ifd/mapping.webp"
        imageAlt={t('Atelier & Cartographie des innovations démocratiques', 'Workshop & Democratic Innovation Mapping')}
        overlayClassName="bg-gradient-to-r from-[#1E1E1E]/95 via-[#1E1E1E]/80 to-[#1E1E1E]/60"
        className="pt-32 pb-20 md:pt-40 md:pb-24 px-6 md:px-14"
      >
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F2D200] mb-3">
            {t('Atelier / Workshop · Ressources', 'Workshop / Atelier · Resources')}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-medium text-white leading-[1.08] max-w-3xl [text-wrap:balance]">
            {t(
              'L’espace expérimental de l’innovation démocratique',
              'The experimental space for democratic innovation'
            )}
          </h1>
          <p className="text-white/80 text-base md:text-lg leading-relaxed max-w-2xl mt-5">
            {t(
              'Cartographies interactives, laboratoires citoyens, outils numériques frugaux et recherches sur les technologies émergentes au service des communautés africaines.',
              'Interactive maps, citizen labs, low-bandwidth digital tools, and emerging technology experiments serving African communities.'
            )}
          </p>
        </div>
      </ParallaxBackdrop>

      {/* Interactive Pan-African Labos Map */}
      <section className="py-16 md:py-24 px-6 md:px-14 bg-[#F6F4EF] border-b border-[#1E1E1E]/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E] inline-flex items-center gap-1.5 mb-2">
                <Layers size={14} />
                <span>{t('Cartographie interactive', 'Interactive Cartography')}</span>
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1E1E]">
                {t('Atlas des Labos & Corridors IFD', 'Atlas of IFD Labs & Corridors')}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {layerTabs.map((tab) => {
                const active = layerFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLayerFilter(tab.id)}
                    className={`px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#1E1E1E] text-white'
                        : 'bg-white text-[#4A4A4A] border border-[#1E1E1E]/10 hover:border-[#2E5B1A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Custom Africa + Europe Corridor SVG Map */}
            <div className="lg:col-span-7 bg-[#1E1E1E] border border-[#1E1E1E]/20 p-4 sm:p-6 relative">
              <div className="flex items-center justify-between text-[11px] text-white/60 uppercase tracking-widest pb-3 border-b border-white/10 mb-4">
                <span>{t('Afrique & Diaspora européenne', 'Africa & European Diaspora')}</span>
                <span className="tabular-nums">{visibleLabs.length} {t('pôles affichés', 'hubs shown')}</span>
              </div>

              <svg
                viewBox="0 0 600 580"
                role="img"
                aria-label={t('Carte interactive des laboratoires de la Fondation', 'Interactive map of Foundation labs')}
                className="w-full h-auto max-h-[520px]"
              >
                {/* Subtle graticule */}
                <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
                  <line x1="60" y1="140" x2="540" y2="140" />
                  <line x1="60" y1="260" x2="540" y2="260" />
                  <line x1="60" y1="380" x2="540" y2="380" />
                  <line x1="60" y1="500" x2="540" y2="500" />
                  <line x1="180" y1="30" x2="180" y2="550" />
                  <line x1="300" y1="30" x2="300" y2="550" />
                  <line x1="420" y1="30" x2="420" y2="550" />
                </g>

                {/* Stylized Europe silhouette (Labo Nord corridor context) */}
                <path
                  d="M175 95 L205 60 L255 45 L320 55 L345 92 L295 112 L250 105 L215 118 Z"
                  fill="rgba(230, 184, 120, 0.14)"
                  stroke="rgba(230, 184, 120, 0.35)"
                  strokeWidth="1.2"
                />

                {/* Stylized Africa continent silhouette */}
                <path
                  d="M168 158 L235 148 L305 162 L370 155 L415 205 L448 258 L416 320 L422 390 L388 470 L355 526 L316 532 L288 478 L272 415 L235 352 L175 335 L138 282 L134 218 Z"
                  fill="rgba(246, 244, 239, 0.12)"
                  stroke="rgba(230, 184, 120, 0.45)"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                {/* Madagascar */}
                <path
                  d="M448 432 L468 424 L462 478 L442 492 Z"
                  fill="rgba(246, 244, 239, 0.12)"
                  stroke="rgba(230, 184, 120, 0.45)"
                  strokeWidth="1.4"
                />

                {/* Connection lines from Johannesburg HQ to active Labs */}
                {visibleLabs
                  .filter((l) => l.id !== 'lab-johannesburg')
                  .map((lab) => (
                    <line
                      key={`line-${lab.id}`}
                      x1="342"
                      y1="495"
                      x2={lab.mapX}
                      y2={lab.mapY}
                      stroke={activeLab.id === lab.id ? '#F2D200' : 'rgba(230,184,120,0.28)'}
                      strokeWidth={activeLab.id === lab.id ? '2' : '1'}
                      strokeDasharray={lab.layer === 'corridor' ? '5 4' : undefined}
                    />
                  ))}

                {/* Interactive Lab Markers */}
                {visibleLabs.map((lab) => {
                  const isSelected = activeLab.id === lab.id;
                  const fill = LAYER_COLORS[lab.layer];
                  return (
                    <g
                      key={lab.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${lab.name[loc]} — ${lab.city}`}
                      onClick={() => setSelectedLabId(lab.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedLabId(lab.id);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      {isSelected && (
                        <circle
                          cx={lab.mapX}
                          cy={lab.mapY}
                          r="17"
                          fill="none"
                          stroke="#F2D200"
                          strokeWidth="2"
                        />
                      )}
                      <circle
                        cx={lab.mapX}
                        cy={lab.mapY}
                        r={isSelected ? 10 : 7.5}
                        fill={fill}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={
                          lab.id === 'lab-antananarivo' || lab.id === 'lab-madagascar'
                            ? lab.mapX + 14
                            : lab.id === 'lab-lusophone'
                            ? lab.mapX - 14
                            : lab.id === 'lab-johannesburg'
                            ? lab.mapX
                            : lab.id === 'lab-kenya'
                            ? lab.mapX + 14
                            : lab.mapX + 14
                        }
                        y={
                          lab.id === 'lab-johannesburg'
                            ? lab.mapY + 26
                            : lab.id === 'lab-lusophone'
                            ? lab.mapY - 12
                            : lab.id === 'lab-madagascar'
                            ? lab.mapY + 4
                            : lab.mapY + 4
                        }
                        textAnchor={
                          lab.id === 'lab-johannesburg'
                            ? 'middle'
                            : lab.id === 'lab-lusophone'
                            ? 'end'
                            : 'start'
                        }
                        fill={isSelected ? '#F2D200' : '#FFFFFF'}
                        fontSize="11"
                        fontWeight={isSelected ? '700' : '500'}
                      >
                        {lab.city.split(' / ')[0]}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Map Legend */}
              <div className="pt-4 border-t border-white/10 mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-white/75">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E63928]" />
                  {t('Siège social', 'Headquarters')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2E5B1A]" />
                  {t('Laboratoire régional', 'Regional Lab')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#B3781E]" />
                  {t('Corridor / Antenne', 'Corridor / Hub')}
                </span>
              </div>
            </div>

            {/* Active Lab Detail Panel */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white border border-[#1E1E1E]/10 overflow-hidden">
                <div className="aspect-[16/10] w-full bg-[#1E1E1E] overflow-hidden">
                  <img
                    src={activeLab.imageUrl || '/assets/ifd/hero3.webp'}
                    alt={activeLab.name[loc]}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B3781E]">
                      {activeLab.region[loc]} · {activeLab.initiativesCount}{' '}
                      {t('initiatives', 'initiatives')}
                    </p>
                    <h3 className="font-editorial text-2xl font-medium text-[#1E1E1E]">
                      {activeLab.name[loc]}
                    </h3>
                    <p className="text-xs text-[#4A4A4A] inline-flex items-center gap-1.5">
                      <MapPin size={13} className="text-[#E63928]" />
                      {activeLab.city}, {activeLab.country}
                    </p>
                  </div>

                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    {activeLab.description[loc]}
                  </p>

                  <div className="pt-3 border-t border-[#1E1E1E]/10 space-y-1.5 text-xs">
                    <p>
                      <span className="font-bold text-[#1E1E1E]">{t('Organisation hôte :', 'Host organization:')}</span>{' '}
                      <span className="text-[#4A4A4A]">{activeLab.hostOrganization}</span>
                    </p>
                    <p>
                      <span className="font-bold text-[#1E1E1E]">{t('Coordination :', 'Coordinator:')}</span>{' '}
                      <span className="text-[#4A4A4A]">{activeLab.coordinatorName}</span>
                    </p>
                    <p>
                      <span className="font-bold text-[#1E1E1E]">{t('Axes clés :', 'Focus areas:')}</span>{' '}
                      <span className="text-[#4A4A4A]">
                        {activeLab.focusAreas.map((f) => f[loc]).join(' · ')}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Hub Switcher */}
              <div className="grid grid-cols-2 gap-2">
                {visibleLabs.map((lab) => {
                  const selected = lab.id === activeLab.id;
                  return (
                    <button
                      key={lab.id}
                      type="button"
                      onClick={() => setSelectedLabId(lab.id)}
                      className={`text-left px-3 py-2 text-xs font-semibold border transition-colors cursor-pointer truncate ${
                        selected
                          ? 'bg-[#2E5B1A] text-white border-[#2E5B1A]'
                          : 'bg-white text-[#1E1E1E] border-[#1E1E1E]/10 hover:border-[#B3781E]'
                      }`}
                    >
                      {lab.city.split(' / ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Civic Lab & Digital Tools Catalog */}
      <section className="py-20 md:py-24 px-6 md:px-14 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#1E1E1E]/10 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E] mb-2">
                {t('Outils & Expérimentations', 'Tools & Experiments')}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1E1E]">
                {t('Laboratoires citoyens et technologies émergentes', 'Citizen labs & emerging technologies')}
              </h2>
            </div>
            <button
              type="button"
              onClick={onEnterPlatform}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E5B1A] hover:text-[#E63928] bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap"
            >
              <span>{t('Accéder aux modules pratiques', 'Open practical courses')}</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {IFD_ATELIER_TOOLS.map((tool, idx) => {
              const hostLab = getLabById(IFD_LABS, tool.labId);
              return (
                <ScrollReveal key={tool.id} delayMs={idx * 70}>
                  <article className="h-full border border-[#1E1E1E]/10 bg-white flex flex-col overflow-hidden hover:border-[#2E5B1A] transition-colors">
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#1E1E1E]">
                      <img
                        src={tool.imageUrl}
                        alt={tool.title[loc]}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 sm:p-7 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-3">
                        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B3781E]">
                          {tool.categoryLabel[loc]} · {tool.statusLabel[loc]}
                        </p>
                        <h3 className="font-editorial text-2xl font-medium text-[#1E1E1E]">
                          {tool.title[loc]}
                        </h3>
                        <p className="text-sm text-[#4A4A4A] leading-relaxed">
                          {tool.description[loc]}
                        </p>
                        <ul className="space-y-1.5 pt-2 text-xs text-[#1E1E1E]/80">
                          {tool.highlights.map((h, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[#2E5B1A] font-bold mt-0.5">—</span>
                              <span>{h[loc]}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="pt-4 border-t border-[#1E1E1E]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A4A4A]">
                        <span>{tool.deliverableFormat[loc]}</span>
                        {hostLab && <span className="font-semibold text-[#1E1E1E]">{hostLab.city.split(' / ')[0]}</span>}
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      <NewsletterSection />
      <LandingFooter onViewChange={onViewChange} />
    </div>
  );
};

export default AtelierPage;
