import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  OFFICIAL_PARTNERS,
  PartnerCategory,
  filterPartnersByCategory,
  countPartnersByCategory,
} from '../lib/partners';
import { useLanguage } from '../contexts/LanguageContext';

interface PartnersSectionProps {
  onBecomePartner?: () => void;
  id?: string;
}

const PartnersSection: React.FC<PartnersSectionProps> = ({ onBecomePartner, id = 'partners' }) => {
  const { t } = useLanguage();
  const [selectedFilter, setSelectedFilter] = useState<'all' | PartnerCategory>('all');
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});

  const counts = countPartnersByCategory(OFFICIAL_PARTNERS);
  const visiblePartners = filterPartnersByCategory(OFFICIAL_PARTNERS, selectedFilter);

  const tabs: { id: 'all' | PartnerCategory; label: string; count: number }[] = [
    { id: 'all', label: t('Tous', 'All'), count: counts.all },
    { id: 'lab', label: t('Laboratoires', 'Labs'), count: counts.lab },
    { id: 'academic', label: t('Académiques', 'Academic'), count: counts.academic },
    { id: 'network', label: t('Réseaux', 'Networks'), count: counts.network },
    { id: 'financial', label: t('Financement', 'Funding'), count: counts.financial },
  ];

  return (
    <section
      id={id}
      className="py-20 px-6 md:px-14 bg-[#F7F8F9] text-[#1E1E1E] border-y border-[#E6B878]/35 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 pb-6 border-b border-[#1E1E1E]/10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E]">
              {t('Réseau Panafricain & International', 'Pan-African & International Network')}
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#1E1E1E] [text-wrap:balance]">
              {t('Nos Partenaires', 'Our Partners')}
            </h2>
            <p className="text-sm md:text-base text-[#4A4A4A] leading-relaxed">
              {t(
                'La Innovation Foundation for Democracy réunit 16 institutions académiques, laboratoires régionaux et partenaires financiers engagés pour le renouveau démocratique en Afrique.',
                'The Innovation Foundation for Democracy brings together 16 academic institutions, regional labs, and financial partners committed to democratic renewal in Africa.'
              )}
            </p>
          </div>

          {/* Interactive category filter controls */}
          <div
            role="tablist"
            aria-label={t('Filtrer les partenaires par catégorie', 'Filter partners by category')}
            className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-[#1E1E1E]/10 self-start lg:self-end"
          >
            {tabs.map((tab) => {
              const active = selectedFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#2E5B1A] text-white'
                      : 'text-[#4A4A4A] hover:text-[#1E1E1E] hover:bg-[#F7F8F9]'
                  }`}
                >
                  {tab.label} · {tab.count}
                </button>
              );
            })}
          </div>
        </div>

        {/* Partner Logos Grid */}
        <div
          data-testid="partners-grid"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-5"
        >
          {visiblePartners.map((partner) => {
            const imgFailed = failedLogos[partner.id];
            return (
              <a
                key={partner.id}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative group bg-white rounded-2xl border border-[#1E1E1E]/10 hover:border-[#B3781E] p-5 flex flex-col items-center justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-[#2E5B1A]"
                aria-label={`${partner.name} — ${partner.country}`}
              >
                <ExternalLink
                  size={13}
                  className="absolute top-3.5 right-3.5 text-[#B3781E] opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-hidden="true"
                />
                <div className="w-full h-16 sm:h-20 flex items-center justify-center">
                  {imgFailed ? (
                    <span className="text-center font-extrabold text-sm text-[#1E1E1E] px-2 leading-tight">
                      {partner.name}
                    </span>
                  ) : (
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedLogos((prev) => ({ ...prev, [partner.id]: true }))
                      }
                      className="max-h-14 sm:max-h-16 max-w-[160px] w-auto h-auto object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  )}
                </div>

                <div className="w-full pt-3 border-t border-[#F7F8F9] text-center space-y-1">
                  <div className="text-xs font-bold text-[#1E1E1E] leading-snug line-clamp-2">
                    {partner.name}
                  </div>
                  <p className="text-[11px] text-[#4A4A4A] leading-tight">
                    {partner.country} · {t(partner.roleFr, partner.roleEn)}
                  </p>
                </div>
              </a>
            );
          })}
        </div>

        {/* Footer callout inside partners band */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#1E1E1E]/10">
          <p className="text-xs text-[#4A4A4A]">
            {t(
              'Partenaires institutionnels officiels référencés sur innovationdemocratie.org.',
              'Official institutional partners featured on innovationdemocratie.org.'
            )}
          </p>
          {onBecomePartner && (
            <button
              type="button"
              onClick={onBecomePartner}
              className="px-5 py-2.5 bg-[#2E5B1A] hover:bg-[#234714] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('Rejoindre le réseau partenaire', 'Join the partner network')}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default PartnersSection;
