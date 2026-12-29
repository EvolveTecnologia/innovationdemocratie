import React from 'react';
import { ArrowLeft, Handshake, Building2, Landmark, GraduationCap, ArrowRight } from 'lucide-react';
import LandingFooter from '../../components/LandingFooter';
import PartnersSection from '../../components/PartnersSection';
import { useLanguage } from '../../contexts/LanguageContext';

type LandingView = 'home' | 'categories' | 'technology' | 'impact' | 'about' | 'partners' | 'contact' | 'help' | 'terms' | 'privacy';

interface PageProps {
  onBack: () => void;
  onViewChange: (v: LandingView) => void;
}

const PartnersPage: React.FC<PageProps> = ({ onBack, onViewChange }) => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#1E1E1E] font-sans animate-in slide-in-from-right duration-500">
      {/* Header */}
      <div className="sticky top-0 left-0 right-0 z-50 p-4 md:p-6 flex items-center justify-between bg-white/95 backdrop-blur-md border-b border-[#1E1E1E]/10">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-[#F7F8F9] hover:bg-[#E6B878]/25 border border-[#1E1E1E]/10 rounded-xl text-[#1E1E1E] font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>{t('Retour', 'Back')}</span>
        </button>
        <span className="text-xs font-bold text-[#B3781E] uppercase tracking-widest">
          {t('Partenaires · Innovation Foundation for Democracy', 'Partners · Innovation Foundation for Democracy')}
        </span>
      </div>

      {/* Hero Section */}
      <section className="relative py-20 px-6 md:px-12 text-center bg-white border-b border-[#1E1E1E]/10">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 text-[#2E5B1A] text-xs font-bold uppercase tracking-[0.2em]">
            <Handshake size={16} />
            <span>{t('Alliances Stratégiques & Laboratoires Régionaux', 'Strategic Alliances & Regional Labs')}</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-black leading-tight tracking-tight text-[#1E1E1E] [text-wrap:balance]">
            {t('Des Partenariats au Service du ', 'Partnerships Driving ')}
            <span className="text-[#2E5B1A]">{t('Renouveau Démocratique', 'Democratic Renewal')}</span>
          </h1>

          <p className="text-base md:text-lg text-[#4A4A4A] max-w-3xl mx-auto leading-relaxed">
            {t(
              "La Innovation Foundation for Democracy collabore avec 16 universités, laboratoires citoyens, centres de recherche et partenaires financiers en Afrique et à l'international.",
              'The Innovation Foundation for Democracy collaborates with 16 universities, civic labs, research centers, and financial partners across Africa and internationally.'
            )}
          </p>

          <div className="pt-4">
            <button
              type="button"
              onClick={() => {
                window.scrollTo(0, 0);
                onViewChange('contact');
              }}
              className="px-8 py-4 bg-[#E63928] hover:bg-[#C92F20] text-white font-black uppercase tracking-widest text-xs rounded-xl transition-all shadow-md inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{t('Devenir Partenaire Officiel', 'Become an Official Partner')}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Official extracted partners grid */}
      <PartnersSection onBecomePartner={() => onViewChange('contact')} />

      {/* Model Grid */}
      <section className="py-20 px-6 md:px-14 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#F7F8F9] p-8 rounded-2xl border border-[#1E1E1E]/10 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#2E5B1A]/10 text-[#2E5B1A] flex items-center justify-center">
              <Building2 size={24} />
            </div>
            <h3 className="font-bold text-lg text-[#1E1E1E]">{t('Laboratoires Régionaux', 'Regional Labs')}</h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              {t(
                'Co-création de programmes de recherche-action, forums citoyens et résidences démocratiques ancrés dans chaque région du continent.',
                'Co-creation of action-research programs, civic forums, and democratic residencies rooted in every region of the continent.'
              )}
            </p>
          </div>

          <div className="bg-[#F7F8F9] p-8 rounded-2xl border border-[#1E1E1E]/10 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#E63928]/10 text-[#E63928] flex items-center justify-center">
              <Landmark size={24} />
            </div>
            <h3 className="font-bold text-lg text-[#1E1E1E]">{t('Institutions & Bailleurs', 'Institutions & Funders')}</h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              {t(
                'Déploiement de programmes continentaux pour la participation des jeunes, la gouvernance inclusive et le dialogue public.',
                'Deployment of continental programs for youth participation, inclusive governance, and public dialogue.'
              )}
            </p>
          </div>

          <div className="bg-[#F7F8F9] p-8 rounded-2xl border border-[#1E1E1E]/10 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#B3781E]/15 text-[#B3781E] flex items-center justify-center">
              <GraduationCap size={24} />
            </div>
            <h3 className="font-bold text-lg text-[#1E1E1E]">{t('Universités & Recherche', 'Universities & Research')}</h3>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              {t(
                'Numérisation des cursus académiques, co-certifications et diffusion ouverte des savoirs en streaming à travers le monde.',
                'Digitalization of academic curricula, joint certifications, and open streaming distribution of knowledge.'
              )}
            </p>
          </div>
        </div>
      </section>

      <LandingFooter onViewChange={onViewChange} />
    </div>
  );
};

export default PartnersPage;
