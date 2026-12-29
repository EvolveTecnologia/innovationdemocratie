import React from 'react';
import { Logo } from './Logo';
import { MapPin, Mail, Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export type LandingView =
  | 'home'
  | 'foundation'
  | 'magazine'
  | 'atelier'
  | 'circles'
  | 'categories'
  | 'technology'
  | 'impact'
  | 'about'
  | 'partners'
  | 'contact'
  | 'help'
  | 'terms'
  | 'privacy';

interface LandingFooterProps {
  onViewChange: (view: LandingView) => void;
}

const LandingFooter: React.FC<LandingFooterProps> = ({ onViewChange }) => {
  const { t } = useLanguage();
  const handleNav = (view: LandingView) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    onViewChange(view);
  };

  return (
    <footer className="bg-[#1E1E1E] text-white/80 py-16 px-6 md:px-14 border-t border-[#E6B878]/30 text-xs relative z-20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-6 gap-10 mb-12">
        {/* Brand & Address Column */}
        <div className="lg:col-span-2 space-y-4">
          <button
            type="button"
            className="cursor-pointer bg-transparent border-0 p-0"
            onClick={() => handleNav('home')}
            aria-label="Innovation Foundation for Democracy"
          >
            <Logo inverted={true} className="h-11" />
          </button>
          <p className="text-white/75 text-sm leading-relaxed max-w-sm pt-2">
            {t(
              "Plateforme éducative et numérique dédiée au renouveau démocratique, à la recherche ouverte, au leadership citoyen et à l’intelligence collective à travers l'Afrique.",
              'Educational and digital platform dedicated to democratic renewal, open research, civic leadership, and collective intelligence across Africa.'
            )}
          </p>
          <div className="pt-2 space-y-2.5 text-white/75">
            <div className="flex items-start gap-2.5">
              <MapPin size={16} className="text-[#F2D200] shrink-0 mt-0.5" />
              <span>University of the Witwatersrand, 5th Floor, University Corner, Braamfontein 2050, Johannesburg, South Africa</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Globe size={16} className="text-[#E6B878] shrink-0" />
              <a
                href="https://innovationdemocratie.org"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                innovationdemocratie.org
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail size={16} className="text-[#E63928] shrink-0" />
              <a href="mailto:contact@innovationdemocratie.org" className="hover:text-white transition-colors">
                contact@innovationdemocratie.org
              </a>
            </div>
          </div>
        </div>

        {/* Footer Menus: 2 columns side-by-side on mobile, 4 columns on desktop */}
        <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-8">
          {/* Menu Écosystème */}
          <div className="space-y-3">
            <h4 className="font-bold text-[#E6B878] uppercase tracking-widest text-[11px] sm:text-xs border-b border-white/10 pb-2">
              {t('Écosystème', 'Ecosystem')}
            </h4>
            <button type="button" onClick={() => handleNav('magazine')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t('Magazine & Enquêtes', 'Magazine & Polls')}
            </button>
            <button type="button" onClick={() => handleNav('atelier')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t('Atelier & Cartographie', 'Workshop & Mapping')}
            </button>
            <button type="button" onClick={() => handleNav('circles')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t('Cercles communautaires', 'Community Circles')}
            </button>
            <button type="button" onClick={() => handleNav('categories')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t('Catégories & Cours', 'Categories & Courses')}
            </button>
          </div>

          {/* Menu Support */}
          <div className="space-y-3">
            <h4 className="font-bold text-[#E6B878] uppercase tracking-widest text-[11px] sm:text-xs border-b border-white/10 pb-2">
              {t('Support', 'Support')}
            </h4>
            <button type="button" onClick={() => handleNav('help')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t("Centre d'Assistance", 'Help Center')}
            </button>
            <button type="button" onClick={() => handleNav('terms')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t("Mentions légales", 'Legal Notice')}
            </button>
            <button type="button" onClick={() => handleNav('privacy')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t('Politique de Confidentialité', 'Privacy Policy')}
            </button>
            <button type="button" onClick={() => handleNav('technology')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t('Technologie Adaptative', 'Adaptive Technology')}
            </button>
          </div>

          {/* Menu À Propos */}
          <div className="space-y-3">
            <h4 className="font-bold text-[#E6B878] uppercase tracking-widest text-[11px] sm:text-xs border-b border-white/10 pb-2">
              {t('À Propos', 'About')}
            </h4>
            <button type="button" onClick={() => handleNav('foundation')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t('La Fondation', 'The Foundation')}
            </button>
            <button type="button" onClick={() => handleNav('impact')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t('Impact Social & Afrique', 'Social Impact & Africa')}
            </button>
            <button type="button" onClick={() => handleNav('partners')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t('Partenaires & Alliances', 'Partners & Alliances')}
            </button>
            <button type="button" onClick={() => handleNav('contact')} className="block text-white/75 hover:text-[#F2D200] cursor-pointer transition-colors text-left bg-transparent border-0 p-0 leading-snug">
              {t('Contactez-Nous', 'Contact Us')}
            </button>
          </div>

          {/* Social Networks Column (beside À Propos) */}
          <div className="space-y-3">
            <h4 className="font-bold text-[#E6B878] uppercase tracking-widest text-[11px] sm:text-xs border-b border-white/10 pb-2">
              {t('Réseaux', 'Social')}
            </h4>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="https://www.linkedin.com/company/fondation-de-l-innovation-pour-la-democratie/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex items-center gap-2.5 text-white/75 hover:text-[#F2D200] transition-colors group"
                >
                  <span className="w-7 h-7 rounded-sm bg-white/10 group-hover:bg-[#B3781E] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                  </span>
                  <span>LinkedIn</span>
                </a>
              </li>
              <li>
                <a
                  href="https://x.com/livingdemocracy"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X (Twitter)"
                  className="inline-flex items-center gap-2.5 text-white/75 hover:text-[#F2D200] transition-colors group"
                >
                  <span className="w-7 h-7 rounded-sm bg-white/10 group-hover:bg-[#F2D200] group-hover:text-[#1E1E1E] flex items-center justify-center transition-colors shrink-0">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </span>
                  <span>X</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/innovationdemocratie/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="inline-flex items-center gap-2.5 text-white/75 hover:text-[#F2D200] transition-colors group"
                >
                  <span className="w-7 h-7 rounded-sm bg-white/10 group-hover:bg-[#E63928] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="0.75" className="fill-current stroke-none" />
                    </svg>
                  </span>
                  <span>Instagram</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.facebook.com/fondationinnovationdemocratie"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="inline-flex items-center gap-2.5 text-white/75 hover:text-[#F2D200] transition-colors group"
                >
                  <span className="w-7 h-7 rounded-sm bg-white/10 group-hover:bg-[#2E5B1A] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                      <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14A22.7 22.7 0 0 0 14.31 4c-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32z" />
                    </svg>
                  </span>
                  <span>Facebook</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.youtube.com/@innovationdemocratie1406"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="inline-flex items-center gap-2.5 text-white/75 hover:text-[#F2D200] transition-colors group"
                >
                  <span className="w-7 h-7 rounded-sm bg-white/10 group-hover:bg-[#E63928] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                      <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.24 3.6-6.24 3.6z" />
                    </svg>
                  </span>
                  <span>YouTube</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-white/60">
        <p>{t('© 2026 Innovation Foundation for Democracy. Tous droits réservés.', '© 2026 Innovation Foundation for Democracy. All rights reserved.')}</p>
        <p className="text-[11px]">
          {t("Fondation de l'Innovation pour la Démocratie", 'Innovation Foundation for Democracy')} · Johannesburg, South Africa
        </p>
      </div>
    </footer>
  );
};

export default LandingFooter;
