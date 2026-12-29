import React, { useEffect, useState } from 'react';
import { Menu, X, ExternalLink, ArrowRight } from 'lucide-react';
import { Logo } from './Logo';
import { useLanguage } from '../contexts/LanguageContext';
import type { LandingView } from './LandingFooter';

interface CorporateHeaderProps {
  currentView: LandingView;
  onViewChange: (view: LandingView) => void;
  onEnterPlatform: () => void;
  onScrollToSection?: (sectionId: string) => void;
  /** When true, header starts transparent/dark over a full-bleed hero image */
  overDarkHero?: boolean;
}

const CorporateHeader: React.FC<CorporateHeaderProps> = ({
  currentView,
  onViewChange,
  onEnterPlatform,
  onScrollToSection,
  overDarkHero = false,
}) => {
  const { t, language, setLanguage } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setDrawerOpen(false);
      };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [drawerOpen]);

  const navigate = (view: LandingView, sectionId?: string) => {
    setDrawerOpen(false);
    if (sectionId && currentView === 'home' && onScrollToSection) {
      onScrollToSection(sectionId);
      return;
    }
    onViewChange(view);
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  // Official menu structure mirroring innovationdemocratie.org screenshot
  const menuItems: {
    id: string;
    label: string;
    active?: boolean;
    external?: string;
    action: () => void;
  }[] = [
    {
      id: 'foundation',
      label: t('La Fondation', 'The Foundation'),
      active: currentView === 'foundation',
      action: () => navigate('foundation'),
    },
    {
      id: 'programmation',
      label: t('Programmation', 'Programming'),
      active: false,
      action: () => navigate('home', 'programmation'),
    },
    {
      id: 'involve',
      label: t('S’impliquer', 'Get Involved'),
      active: currentView === 'circles',
      action: () => navigate('circles'),
    },
    {
      id: 'resources',
      label: t('Ressources', 'Resources'),
      active: currentView === 'atelier',
      action: () => navigate('atelier'),
    },
    {
      id: 'actus',
      label: t('Actus', 'Magazine'),
      active: currentView === 'magazine',
      action: () => navigate('magazine'),
    },
    {
      id: 'contact',
      label: t('Contact', 'Contact'),
      active: currentView === 'contact',
      action: () => navigate('contact'),
    },
    {
      id: 'openagora',
      label: 'Openagora',
      external: 'https://openagora.innovationdemocratie.org',
      action: () => setDrawerOpen(false),
    },
  ];

  const isLightHeader = !overDarkHero || scrolled;

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 px-5 sm:px-8 lg:px-12 h-[76px] flex items-center justify-between gap-4 ${
          isLightHeader
            ? 'bg-white/95 backdrop-blur-md border-b border-[#1E1E1E]/10 text-[#1E1E1E] shadow-sm'
            : 'bg-transparent border-b border-transparent text-white'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate('home')}
          aria-label="Innovation Foundation for Democracy — Accueil"
          className="cursor-pointer bg-transparent border-0 p-0 shrink-0 focus-visible:outline-[#2E5B1A]"
        >
          <Logo inverted={!isLightHeader} className="h-9 sm:h-10" />
        </button>

        {/* Desktop Single-Row Navigation (7 official links) */}
        <nav
          aria-label={t('Navigation principale', 'Main navigation')}
          className="hidden xl:flex items-center gap-6 2xl:gap-7 text-[13px] font-semibold"
        >
          {menuItems.map((item) =>
            item.external ? (
              <a
                key={item.id}
                href={item.external}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#B3781E] ${
                  isLightHeader
                    ? 'text-[#1E1E1E]/80'
                    : 'text-white/95 [text-shadow:0_1px_10px_rgba(0,0,0,0.6)] hover:text-[#F2D200]'
                }`}
              >
                {item.label}
                <ExternalLink size={12} className="opacity-80" aria-hidden="true" />
              </a>
            ) : (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className={`relative whitespace-nowrap shrink-0 cursor-pointer bg-transparent border-0 py-1 transition-colors ${
                  item.active
                    ? isLightHeader
                      ? 'text-[#2E5B1A]'
                      : 'text-[#F2D200] [text-shadow:0_1px_10px_rgba(0,0,0,0.6)]'
                    : isLightHeader
                    ? 'text-[#1E1E1E]/80 hover:text-[#2E5B1A]'
                    : 'text-white/95 [text-shadow:0_1px_10px_rgba(0,0,0,0.6)] hover:text-[#F2D200]'
                }`}
              >
                {item.label}
                {item.active && (
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-0.5 ${
                      isLightHeader ? 'bg-[#2E5B1A]' : 'bg-[#F2D200]'
                    }`}
                  />
                )}
              </button>
            )
          )}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Compact Language Switch */}
          <button
            type="button"
            onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
            aria-label={t('Switch to English', 'Passer en français')}
            className={`hidden sm:inline-flex items-center justify-center h-9 px-3 text-[11px] font-bold uppercase tracking-wider border rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isLightHeader
                ? 'border-[#1E1E1E]/20 text-[#1E1E1E] hover:border-[#2E5B1A]'
                : 'border-white/40 bg-black/10 text-white hover:border-[#F2D200] hover:bg-black/20'
            }`}
          >
            {language === 'fr' ? 'EN' : 'FR'}
          </button>

          {/* Login / Platform Access CTA */}
          <button
            type="button"
            onClick={onEnterPlatform}
            className="inline-flex items-center justify-center h-9 px-4 sm:px-5 bg-[#E63928] hover:bg-[#C92F20] text-white text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] rounded-sm transition-colors active:scale-[0.98] shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            {t('Connexion', 'Sign In')}
          </button>

          {/* Menu Drawer Trigger (shown on <xl so tablets/mobile see exact full menu) */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={t('Ouvrir le menu', 'Open menu')}
            aria-expanded={drawerOpen}
            className={`xl:hidden inline-flex items-center justify-center w-10 h-10 border transition-colors cursor-pointer shrink-0 ${
              isLightHeader
                ? 'border-[#1E1E1E]/10 text-[#1E1E1E] hover:bg-[#F6F4EF]'
                : 'border-white/25 text-white hover:bg-white/10'
            }`}
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      {/* --- FULL-SCREEN WHITE DRAWER MENU (mirrors official innovationdemocratie.org mobile menu) --- */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('Menu de navigation', 'Navigation menu')}
          className="fixed inset-0 z-[100] bg-white text-[#1E1E1E] flex flex-col justify-between overflow-y-auto animate-in fade-in duration-200"
        >
          {/* Top Bar */}
          <div className="px-6 sm:px-10 pt-6 pb-4 flex items-center justify-between border-b border-[#1E1E1E]/10">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="bg-transparent border-0 p-0 cursor-pointer"
              aria-label="Innovation Foundation for Democracy"
            >
              <Logo inverted={false} className="h-10 sm:h-11" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex items-center gap-2 text-base font-medium text-[#1E1E1E] hover:text-[#E63928] transition-colors bg-transparent border-0 p-1 cursor-pointer"
            >
              <span>{t('Fermer', 'Close')}</span>
              <X size={24} strokeWidth={1.6} />
            </button>
          </div>

          {/* Main Large Menu Links */}
          <nav className="flex-1 flex flex-col justify-center px-6 sm:px-12 py-8">
            <ul className="space-y-4 sm:space-y-5 max-w-2xl">
              {menuItems.map((item) => (
                <li key={item.id}>
                  {item.external ? (
                    <a
                      href={item.external}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setDrawerOpen(false)}
                      className="inline-flex items-center gap-3 font-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[#1E1E1E]/90 hover:text-[#B3781E] transition-colors"
                    >
                      <span>{item.label}</span>
                      <ExternalLink size={20} className="text-[#B3781E]/80" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={item.action}
                      className={`text-left font-editorial text-3xl sm:text-4xl font-normal tracking-tight transition-colors bg-transparent border-0 p-0 cursor-pointer ${
                        item.active ? 'text-[#2E5B1A] underline underline-offset-8 decoration-1' : 'text-[#1E1E1E]/90 hover:text-[#2E5B1A]'
                      }`}
                    >
                      {item.label}
                    </button>
                  )}
                </li>
              ))}
            </ul>

            {/* Direct Access to Educational Platform & Language Switch */}
            <div className="mt-10 pt-6 border-t border-[#1E1E1E]/10 flex flex-wrap items-center gap-4 max-w-2xl">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onEnterPlatform();
                }}
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#E63928] hover:bg-[#C92F20] text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
              >
                <span>{t('Connexion à la plateforme éducative', 'Sign in to learning platform')}</span>
                <ArrowRight size={15} />
              </button>

              <button
                type="button"
                onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
                className="px-4 py-3 border border-[#1E1E1E]/20 text-[#1E1E1E] text-xs font-bold uppercase tracking-wider cursor-pointer hover:border-[#2E5B1A] transition-colors"
              >
                {language === 'fr' ? 'English (EN)' : 'Français (FR)'}
              </button>
            </div>
          </nav>

          {/* Bottom Bar: "Nous suivre" Mustard Icons + "Mentions légales" */}
          <div className="px-6 sm:px-10 py-6 border-t border-[#1E1E1E]/10 flex flex-wrap items-end justify-between gap-6 bg-[#FFFFFF]">
            <div className="space-y-3">
              <p className="text-sm font-medium text-[#1E1E1E]">
                {t('Nous suivre', 'Follow us')}
              </p>
              <div className="flex items-center gap-4 text-[#B3781E]">
                <a
                  href="https://www.linkedin.com/company/fondation-de-l-innovation-pour-la-democratie/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="hover:text-[#1E1E1E] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                    <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
                <a
                  href="https://www.youtube.com/@innovationdemocratie1406"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="hover:text-[#1E1E1E] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                    <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.24 3.6-6.24 3.6z" />
                  </svg>
                </a>
                <a
                  href="https://www.facebook.com/fondationinnovationdemocratie"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="hover:text-[#1E1E1E] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                    <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14A22.7 22.7 0 0 0 14.31 4c-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32z" />
                  </svg>
                </a>
                <a
                  href="https://x.com/livingdemocracy"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X (Twitter)"
                  className="hover:text-[#1E1E1E] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('terms')}
              className="text-sm font-medium text-[#1E1E1E]/80 hover:text-[#2E5B1A] bg-transparent border-0 p-0 cursor-pointer transition-colors"
            >
              {t('Mentions légales', 'Legal notice')}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default CorporateHeader;
