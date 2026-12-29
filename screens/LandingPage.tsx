import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Play,
  X,
  ExternalLink,
  BookOpen,
  Compass,
  Users,
  GraduationCap,
} from 'lucide-react';
import CorporateHeader from '../components/CorporateHeader';
import LandingFooter, { LandingView } from '../components/LandingFooter';
import PartnersSection from '../components/PartnersSection';
import NewsletterSection from '../components/NewsletterSection';
import { ParallaxBackdrop, ScrollReveal, AnimatedCounter } from '../components/ScrollFX';
import {
  IFD_AUTHORS,
  IFD_CIRCLES,
  IFD_EVENTS,
  IFD_HERO_SLIDES,
  IFD_IMPACT_METRICS,
  IFD_LABS,
  IFD_MAGAZINE_ARTICLES,
  IFD_MISSIONS,
} from '../data/ifdContent';
import type { CmsHeroSlide, ProgramType } from '../data/ifdSchema';
import { getAuthorById } from '../lib/ifdCms';
import { useLanguage } from '../contexts/LanguageContext';

// Existing sub-pages preserved
import CategoriesPage from './landing/CategoriesPage';
import TechnologyPage from './landing/TechnologyPage';
import ImpactPage from './landing/ImpactPage';
import AboutPage from './landing/AboutPage';
import PartnersPage from './landing/PartnersPage';
import ContactPage from './landing/ContactPage';
import HelpCenterPage from './landing/HelpCenterPage';
import TermsPage from './landing/TermsPage';
import PrivacyPage from './landing/PrivacyPage';

// New corporate CMS-ready pages
import FoundationPage from './landing/FoundationPage';
import MagazinePage from './landing/MagazinePage';
import AtelierPage from './landing/AtelierPage';
import CirclesPage from './landing/CirclesPage';

interface LandingPageProps {
  onEnter: () => void;
}

const EVENT_FILTERS: { id: 'all' | ProgramType; fr: string; en: string }[] = [
  { id: 'all', fr: 'Tout', en: 'All' },
  { id: 'event', fr: 'Événements', en: 'Events' },
  { id: 'formation', fr: 'Formations', en: 'Training' },
  { id: 'conference', fr: 'Conférences', en: 'Conferences' },
  { id: 'debate', fr: 'Débats', en: 'Debates' },
  { id: 'seminar', fr: 'Séminaires', en: 'Seminars' },
  { id: 'workshop', fr: 'Atelier', en: 'Workshop' },
];

const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  const { t, language } = useLanguage();
  const loc = language === 'en' ? 'en' : 'fr';

  const [currentView, setCurrentView] = useState<LandingView>('home');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [eventFilter, setEventFilter] = useState<'all' | ProgramType>('all');
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  const sliderIntervalRef = useRef<number | null>(null);

  // Always start loading from the top of every page / reload
  useEffect(() => {
    try {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [currentView]);

  const startSlider = () => {
    if (sliderIntervalRef.current) clearInterval(sliderIntervalRef.current);
    sliderIntervalRef.current = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % IFD_HERO_SLIDES.length);
    }, 7000);
  };

  useEffect(() => {
    if (currentView === 'home') {
      startSlider();
    }
    return () => {
      if (sliderIntervalRef.current) clearInterval(sliderIntervalRef.current);
    };
  }, [currentView]);

  const goToSlide = (index: number) => {
    const normalized = (index + IFD_HERO_SLIDES.length) % IFD_HERO_SLIDES.length;
    setCurrentSlide(normalized);
    startSlider();
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHeroAction = (
    target: CmsHeroSlide['primaryCtaTarget'] | CmsHeroSlide['secondaryCtaTarget']
  ) => {
    if (target === 'platform') return onEnter();
    if (target === 'programmation') return scrollToSection('programmation');
    if (target === 'partners') return scrollToSection('partners');
    setCurrentView(target);
  };

  const openMagazineArticle = (articleId?: string) => {
    setSelectedArticleId(articleId || null);
    setCurrentView('magazine');
  };

  // --- ROUTING ---
  if (currentView === 'foundation') {
    return <FoundationPage onViewChange={setCurrentView} onEnterPlatform={onEnter} />;
  }
  if (currentView === 'magazine') {
    return (
      <MagazinePage
        onViewChange={setCurrentView}
        onEnterPlatform={onEnter}
        initialArticleId={selectedArticleId}
      />
    );
  }
  if (currentView === 'atelier') {
    return <AtelierPage onViewChange={setCurrentView} onEnterPlatform={onEnter} />;
  }
  if (currentView === 'circles') {
    return <CirclesPage onViewChange={setCurrentView} onEnterPlatform={onEnter} />;
  }
  if (currentView === 'categories') {
    return <CategoriesPage onBack={() => setCurrentView('home')} onViewChange={(v) => setCurrentView(v)} />;
  }
  if (currentView === 'technology') {
    return <TechnologyPage onBack={() => setCurrentView('home')} onViewChange={(v) => setCurrentView(v)} />;
  }
  if (currentView === 'impact') {
    return <ImpactPage onBack={() => setCurrentView('home')} onViewChange={(v) => setCurrentView(v)} />;
  }
  if (currentView === 'about') {
    return <AboutPage onBack={() => setCurrentView('home')} onViewChange={(v) => setCurrentView(v)} />;
  }
  if (currentView === 'partners') {
    return <PartnersPage onBack={() => setCurrentView('home')} onViewChange={(v) => setCurrentView(v)} />;
  }
  if (currentView === 'contact') {
    return <ContactPage onBack={() => setCurrentView('home')} onViewChange={(v) => setCurrentView(v)} />;
  }
  if (currentView === 'help') {
    return <HelpCenterPage onBack={() => setCurrentView('home')} onViewChange={(v) => setCurrentView(v)} />;
  }
  if (currentView === 'terms') {
    return <TermsPage onBack={() => setCurrentView('home')} onViewChange={(v) => setCurrentView(v)} />;
  }
  if (currentView === 'privacy') {
    return <PrivacyPage onBack={() => setCurrentView('home')} onViewChange={(v) => setCurrentView(v)} />;
  }

  const visibleEvents =
    eventFilter === 'all'
      ? IFD_EVENTS.slice(0, 6)
      : IFD_EVENTS.filter((e) => e.type === eventFilter);

  const leadArticle = IFD_MAGAZINE_ARTICLES[0];
  const secondaryArticles = IFD_MAGAZINE_ARTICLES.slice(1, 3);
  const pollArticle = IFD_MAGAZINE_ARTICLES.find((a) => a.format === 'enquete');

  return (
    <div className="min-h-screen bg-white text-[#1E1E1E] font-sans overflow-x-hidden">
      <CorporateHeader
        currentView="home"
        onViewChange={setCurrentView}
        onEnterPlatform={onEnter}
        onScrollToSection={scrollToSection}
        overDarkHero={true}
      />

      {/* --- 1. HERO CAROUSEL (Full-bleed top-0 min-h-screen behind transparent navbar) --- */}
      <section
        aria-label={t('Actions phares de la Fondation', 'Foundation highlights')}
        className="relative top-0 w-full min-h-screen h-[100svh] overflow-hidden bg-[#1E1E1E]"
      >
        {IFD_HERO_SLIDES.map((slide, idx) => {
          const active = idx === currentSlide;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                active ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
              aria-hidden={!active}
            >
              <img
                src={slide.imageUrl}
                alt={slide.imageAlt[loc]}
                referrerPolicy="no-referrer"
                loading={idx === 0 ? 'eager' : 'lazy'}
                className={`absolute inset-0 w-full h-full object-cover object-center ${
                  active ? 'ifd-ken-burns' : ''
                }`}
              />
              {/* Directional contrast scrim + subtle top vignette for transparent floating navbar */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#1E1E1E]/90 via-[#1E1E1E]/60 to-[#1E1E1E]/20" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/75" />

              <div className="relative z-10 min-h-screen max-w-7xl mx-auto px-6 sm:px-10 md:px-14 flex flex-col justify-center pt-24 pb-28">
                <div className="max-w-2xl lg:max-w-3xl space-y-4 sm:space-y-5">
                  <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#F2D200] [text-shadow:0_1px_8px_rgba(0,0,0,0.45)]">
                    {slide.kicker[loc]}
                  </p>
                  <h1 className="font-editorial text-[2.1rem] sm:text-5xl lg:text-[3.5rem] xl:text-[4rem] font-medium text-white leading-[1.08] tracking-tight [text-wrap:balance] [text-shadow:0_2px_18px_rgba(0,0,0,0.35)]">
                    {slide.title[loc]}
                  </h1>
                  <p className="text-white/90 text-sm sm:text-base lg:text-[1.0625rem] leading-relaxed max-w-xl [text-shadow:0_1px_8px_rgba(0,0,0,0.4)]">
                    {slide.description[loc]}
                  </p>
                  <div className="pt-3 sm:pt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleHeroAction(slide.primaryCtaTarget)}
                      className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 bg-[#E63928] hover:bg-[#C92F20] text-white text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] rounded-sm transition-all shadow-md cursor-pointer whitespace-nowrap"
                    >
                      <span>{slide.primaryCtaLabel[loc]}</span>
                      <ArrowRight size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleHeroAction(slide.secondaryCtaTarget)}
                      className="inline-flex items-center justify-center px-5 sm:px-6 py-3 sm:py-3.5 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white border border-white/40 text-[11px] sm:text-xs font-bold uppercase tracking-[0.1em] rounded-sm transition-all cursor-pointer whitespace-nowrap"
                    >
                      {slide.secondaryCtaLabel[loc]}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Slide Controls */}
        <div className="absolute bottom-8 left-6 right-6 sm:left-10 sm:right-10 md:left-14 md:right-14 z-20 max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {IFD_HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${idx + 1}: ${s.kicker[loc]}`}
                onClick={() => goToSlide(idx)}
                className={`h-1 transition-all duration-300 cursor-pointer ${
                  idx === currentSlide ? 'w-12 bg-[#F2D200]' : 'w-5 bg-white/40 hover:bg-white/75'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToSlide(currentSlide - 1)}
              aria-label={t('Diapositive précédente', 'Previous slide')}
              className="w-10 h-10 border border-white/35 bg-black/20 backdrop-blur-sm text-white hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer rounded-sm"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => goToSlide(currentSlide + 1)}
              aria-label={t('Diapositive suivante', 'Next slide')}
              className="w-10 h-10 border border-white/35 bg-black/20 backdrop-blur-sm text-white hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer rounded-sm"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* --- 2. LA FONDATION, VIDÉO & 4 MISSIONS (Limestone) --- */}
      <section className="py-20 sm:py-24 px-6 md:px-14 bg-[#F6F4EF] border-b border-[#1E1E1E]/10">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <ScrollReveal className="lg:col-span-6 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E]">
                {t('La Fondation', 'The Foundation')}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.12] text-[#1E1E1E] [text-wrap:balance]">
                {t(
                  'Une organisation panafricaine pour renouveler l’imaginaire démocratique',
                  'A pan-African organization renewing the democratic imagination'
                )}
              </h2>
              <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                {t(
                  'Basée à Johannesburg (Université du Witwatersrand), la Fondation fédère chercheurs, collectifs citoyens, artistes, médias et institutions autour d’une ambition claire : faire vivre une démocratie substantive enracinée dans les réalités africaines.',
                  'Headquartered in Johannesburg (University of the Witwatersrand), the Foundation connects researchers, civic collectives, artists, media, and institutions to advance substantive democracy rooted in African realities.'
                )}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => setCurrentView('foundation')}
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E5B1A] hover:text-[#E63928] transition-colors bg-transparent border-0 p-0 cursor-pointer"
                >
                  <span>{t('Histoire, missions et équipes', 'History, missions and teams')}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={120} className="lg:col-span-6">
              <button
                type="button"
                onClick={() => setVideoModalOpen(true)}
                aria-label={t('Lire la présentation de la Fondation', 'Play Foundation introduction')}
                className="relative w-full overflow-hidden border border-[#1E1E1E]/10 bg-[#1E1E1E] group cursor-pointer block p-0"
              >
                <img
                  src="/assets/ifd/cover-video.webp"
                  alt={t('Présentation — Prof. Achille Mbembe', 'Introduction — Prof. Achille Mbembe')}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/10] object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1E1E]/80 via-[#1E1E1E]/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-16 h-16 rounded-full bg-[#E63928] text-white flex items-center justify-center shadow-xl transition-transform duration-300 group-hover:scale-110">
                    <Play size={24} className="ml-1 fill-current" />
                  </span>
                </div>
                <div className="absolute bottom-5 left-5 right-5 text-left text-white">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2D200]">
                    {t('Message inaugural', 'Inaugural message')}
                  </p>
                  <p className="font-editorial text-lg sm:text-xl font-medium">
                    Prof. Achille Mbembe — {t('« Les gisements d’aujourd’hui et de demain »', '“The Reserves of Today and Tomorrow”')}
                  </p>
                </div>
              </button>
            </ScrollReveal>
          </div>

          {/* 4 Mission Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-[#1E1E1E]/10">
            {IFD_MISSIONS.map((mission, idx) => (
              <ScrollReveal key={mission.id} delayMs={idx * 65}>
                <div className="space-y-2.5 border-t-2 pt-5 h-full" style={{ borderColor: mission.accentHex }}>
                  <span className="text-xs font-bold tracking-[0.18em] text-[#4A4A4A] tabular-nums">
                    {mission.indexLabel}
                  </span>
                  <h3 className="font-editorial text-2xl font-medium text-[#1E1E1E]">
                    {mission.title[loc]}
                  </h3>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">{mission.description[loc]}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* --- 3. IMPACT METRICS (Parallax full-bleed backdrop + Animated count-up numbers) --- */}
      <ParallaxBackdrop
        imageUrl="/assets/ifd/hero2.webp"
        imageAlt={t('Rencontres de la Fondation', 'Foundation gatherings')}
        overlayClassName="bg-[#1E1E1E]/80"
        className="py-20 sm:py-24 px-6 md:px-14 text-white"
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/20 pb-6">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F2D200]">
                {t('Rayonnement & Impact', 'Reach & Impact')}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-white leading-tight">
                {t('La Fondation en chiffres', 'The Foundation in numbers')}
              </h2>
            </div>
            <p className="text-sm text-white/75 max-w-md">
              {t(
                'Un écosystème panafricain structuré autour des laboratoires régionaux, de la recherche et des alliances citoyennes.',
                'A pan-African ecosystem built around regional labs, open research, and civic alliances.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
            {IFD_IMPACT_METRICS.map((metric, idx) => (
              <ScrollReveal key={metric.id} delayMs={idx * 70}>
                <div className="space-y-2.5 border-t border-[#F2D200]/60 pt-5">
                  <p className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium text-[#F2D200] leading-none">
                    <AnimatedCounter value={metric.value} durationMs={1350 + idx * 140} />
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-white leading-snug pt-1">
                    {metric.label[loc]}
                  </p>
                  <p className="text-xs text-white/70">
                    {metric.context[loc]} · {metric.timeframe}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </ParallaxBackdrop>

      {/* --- 4. PROGRAMMATION / À L'AFFICHE --- */}
      <section id="programmation" className="py-20 sm:py-24 px-6 md:px-14 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 pb-8 border-b border-[#1E1E1E]/10 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E]">
                {t('Programmation · À l’affiche', 'Programming · Featured')}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1E1E]">
                {t('Rencontres, formations, camps et débats', 'Gatherings, trainings, camps and debates')}
              </h2>
            </div>

            <div className="flex flex-wrap xl:flex-nowrap items-center gap-1 shrink-0" role="tablist" aria-label={t('Filtrer la programmation', 'Filter programming')}>
              {EVENT_FILTERS.map((f) => {
                const active = eventFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setEventFilter(f.id)}
                    className={`px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1E1E1E] text-white'
                        : 'text-[#4A4A4A] hover:text-[#1E1E1E] hover:bg-[#F6F4EF]'
                    }`}
                  >
                    {language === 'en' ? f.en : f.fr}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-11">
            {visibleEvents.map((ev, idx) => (
              <ScrollReveal key={ev.id} delayMs={idx * 55}>
                <article className="h-full flex flex-col justify-between group">
                  <div className="space-y-3.5">
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#1E1E1E] border border-[#1E1E1E]/10">
                      <img
                        src={ev.imageUrl}
                        alt={ev.title[loc]}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2E5B1A]">
                      {ev.typeLabel[loc]} · {ev.dateLabel[loc]}
                    </p>
                    <h3 className="font-editorial text-2xl font-medium leading-snug text-[#1E1E1E]">
                      {ev.title[loc]}
                    </h3>
                    <p className="text-sm text-[#4A4A4A] leading-relaxed line-clamp-2">
                      {ev.excerpt[loc]}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#1E1E1E]/10 flex items-center justify-between gap-2 text-xs text-[#4A4A4A]">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin size={13} className="text-[#E63928] shrink-0" />
                      <span className="truncate">{ev.location}</span>
                    </span>
                    {ev.externalUrl && (
                      <a
                        href={ev.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#1E1E1E] hover:text-[#2E5B1A] shrink-0"
                      >
                        <span>{t('Détails', 'Details')}</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* --- 5. MAGAZINE EDITORIAL HIGHLIGHT (Limestone) --- */}
      <section className="py-20 sm:py-24 px-6 md:px-14 bg-[#F6F4EF] border-y border-[#1E1E1E]/10">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#1E1E1E]/10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E] inline-flex items-center gap-1.5 mb-2">
                <BookOpen size={14} />
                <span>{t('Magazine · Editorial', 'Magazine · Editorial')}</span>
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1E1E]">
                {t('Articles, analyses, interviews, tribunes & enquêtes', 'Articles, analyses, interviews, op-eds & polls')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openMagazineArticle()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E1E1E] hover:bg-[#2E5B1A] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors shrink-0"
            >
              <span>{t('Ouvrir le Magazine', 'Open Magazine')}</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Lead Story */}
            <ScrollReveal className="lg:col-span-7">
              <article className="bg-white border border-[#1E1E1E]/10 h-full flex flex-col overflow-hidden group">
                <button
                  type="button"
                  onClick={() => openMagazineArticle(leadArticle.id)}
                  className="aspect-[16/10] w-full overflow-hidden bg-[#1E1E1E] p-0 border-0 cursor-pointer block"
                >
                  <img
                    src={leadArticle.imageUrl}
                    alt={leadArticle.title[loc]}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
                <div className="p-6 sm:p-8 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E63928]">
                      {leadArticle.formatLabel[loc]} · {leadArticle.categoryLabel[loc]}
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl font-medium leading-tight text-[#1E1E1E]">
                      <button
                        type="button"
                        onClick={() => openMagazineArticle(leadArticle.id)}
                        className="text-left bg-transparent border-0 p-0 cursor-pointer hover:text-[#2E5B1A] transition-colors"
                      >
                        {leadArticle.title[loc]}
                      </button>
                    </h3>
                    <p className="text-sm text-[#4A4A4A] leading-relaxed">{leadArticle.deck[loc]}</p>
                  </div>
                  <p className="text-xs text-[#4A4A4A] pt-4 border-t border-[#1E1E1E]/10">
                    {getAuthorById(IFD_AUTHORS, leadArticle.authorId)?.fullName} · {leadArticle.readTimeMinutes} min
                  </p>
                </div>
              </article>
            </ScrollReveal>

            {/* Two Secondary Stories + Poll Teaser */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              {secondaryArticles.map((art, idx) => (
                <ScrollReveal key={art.id} delayMs={idx * 80}>
                  <article className="bg-white border border-[#1E1E1E]/10 p-5 flex gap-4 items-start group">
                    <button
                      type="button"
                      onClick={() => openMagazineArticle(art.id)}
                      className="w-24 sm:w-28 aspect-[4/3] overflow-hidden bg-[#1E1E1E] shrink-0 p-0 border-0 cursor-pointer"
                    >
                      <img
                        src={art.imageUrl}
                        alt={art.title[loc]}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#B3781E]">
                        {art.formatLabel[loc]}
                      </p>
                      <h3 className="font-editorial text-lg font-medium leading-snug text-[#1E1E1E]">
                        <button
                          type="button"
                          onClick={() => openMagazineArticle(art.id)}
                          className="text-left bg-transparent border-0 p-0 cursor-pointer hover:text-[#2E5B1A] transition-colors line-clamp-2"
                        >
                          {art.title[loc]}
                        </button>
                      </h3>
                      <p className="text-[11px] text-[#4A4A4A]">{art.readTimeMinutes} min</p>
                    </div>
                  </article>
                </ScrollReveal>
              ))}

              {pollArticle && (
                <ScrollReveal delayMs={160}>
                  <div className="bg-[#1E1E1E] text-white p-6 space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2D200]">
                      {t('Enquête ouverte', 'Open Poll')}
                    </p>
                    <p className="font-editorial text-lg font-medium leading-snug">
                      {pollArticle.pollQuestion?.[loc]}
                    </p>
                    <button
                      type="button"
                      onClick={() => openMagazineArticle(pollArticle.id)}
                      className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F2D200] hover:text-white bg-transparent border-0 p-0 cursor-pointer pt-1"
                    >
                      <span>{t('Participer au vote', 'Cast your vote')}</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </ScrollReveal>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* --- 6. ATELIER / WORKSHOP & CARTOGRAPHY (Parallax backdrop) --- */}
      <ParallaxBackdrop
        imageUrl="/assets/ifd/mapping.webp"
        imageAlt={t('Cartographie panafricaine des Labos', 'Pan-African Labs Cartography')}
        overlayClassName="bg-gradient-to-r from-[#1E1E1E]/95 via-[#1E1E1E]/80 to-[#1E1E1E]/60"
        className="py-24 px-6 md:px-14 text-white"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <ScrollReveal className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F2D200] inline-flex items-center gap-1.5">
              <Compass size={14} />
              <span>{t('Atelier / Workshop · Espace expérimental', 'Workshop / Atelier · Experimental Space')}</span>
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-medium leading-[1.1] [text-wrap:balance]">
              {t(
                'Cartographies interactives, laboratoires citoyens et outils numériques',
                'Interactive maps, citizen labs and civic digital tools'
              )}
            </h2>
            <p className="text-white/80 text-sm sm:text-base leading-relaxed max-w-2xl">
              {t(
                'Explorez l’implantation géographique de nos 7 pôles actifs entre Johannesburg, Douala, Abidjan, Nairobi, Maputo, Antananarivo et Paris, ainsi que nos boîtes à outils de vérification média et d’IA éthique.',
                'Explore our 7 active hubs spanning Johannesburg, Douala, Abidjan, Nairobi, Maputo, Antananarivo, and Paris alongside our media verification and ethical AI toolkits.'
              )}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setCurrentView('atelier')}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#E63928] hover:bg-[#C92F20] text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
              >
                <span>{t('Explorer l’Atelier & la carte', 'Explore Workshop & map')}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={120} className="lg:col-span-5">
            <div className="border border-white/20 bg-white/5 backdrop-blur-xs p-6 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E6B878]">
                {t('Pôles actifs sur le réseau', 'Active hubs in the network')}
              </p>
              <div className="divide-y divide-white/10">
                {IFD_LABS.slice(0, 5).map((lab) => (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => setCurrentView('atelier')}
                    className="w-full py-3 flex items-center justify-between text-left bg-transparent border-0 text-white hover:text-[#F2D200] transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-medium">{lab.name[loc]}</span>
                    <span className="text-xs text-white/60 shrink-0 ml-3">{lab.city.split(' / ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </ParallaxBackdrop>

      {/* --- 7. CERCLES COMMUNAUTAIRES --- */}
      <section className="py-20 sm:py-24 px-6 md:px-14 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#1E1E1E]/10 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E] inline-flex items-center gap-1.5 mb-2">
                <Users size={14} />
                <span>{t('Cercles communautaires · S’impliquer', 'Community Circles · Get Involved')}</span>
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1E1E]">
                {t('Jeunes, femmes, étudiants, militants et diasporas', 'Youth, women, students, activists & diasporas')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCurrentView('circles')}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E5B1A] hover:text-[#E63928] bg-transparent border-0 p-0 cursor-pointer shrink-0"
            >
              <span>{t('Rejoindre les discussions', 'Join the discussions')}</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {IFD_CIRCLES.map((circle, idx) => (
              <ScrollReveal key={circle.id} delayMs={idx * 60}>
                <button
                  type="button"
                  onClick={() => setCurrentView('circles')}
                  className="text-left group h-full border border-[#1E1E1E]/10 hover:border-[#2E5B1A] bg-white overflow-hidden flex flex-col cursor-pointer transition-colors"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#1E1E1E]">
                    <img
                      src={circle.imageUrl}
                      alt={circle.name[loc]}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <h3 className="font-editorial text-lg font-medium leading-snug text-[#1E1E1E]">
                        {circle.name[loc]}
                      </h3>
                      <p className="text-xs text-[#4A4A4A] leading-relaxed line-clamp-2">
                        {circle.description[loc]}
                      </p>
                    </div>
                    <p className="text-[11px] font-semibold text-[#2E5B1A] tabular-nums pt-2 border-t border-[#1E1E1E]/10">
                      {circle.memberCount} {t('membres', 'members')}
                    </p>
                  </div>
                </button>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* --- 8. PLATEFORME ÉDUCATIVE CTA (Parallax backdrop -> Login) --- */}
      <ParallaxBackdrop
        imageUrl="/assets/ifd/hero3.webp"
        imageAlt={t('Plateforme éducative IFD', 'IFD Learning Platform')}
        overlayClassName="bg-gradient-to-r from-[#2E5B1A]/90 via-[#1E1E1E]/80 to-[#1E1E1E]/80"
        className="py-20 sm:py-24 px-6 md:px-14 text-white"
      >
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F2D200] inline-flex items-center gap-2 justify-center">
            <GraduationCap size={16} />
            <span>{t('Académie Numérique & PWA Hors-Ligne', 'Digital Academy & Offline PWA')}</span>
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-medium leading-[1.1] [text-wrap:balance]">
            {t(
              'Poursuivez votre parcours sur la plateforme éducative certifiante',
              'Continue your journey on the certified learning platform'
            )}
          </h2>
          <p className="text-white/80 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            {t(
              'Cours en streaming adaptés aux faibles débits, livrets PDF hors-ligne, certificats vérifiables et assistante pédagogique Clara accessible dans le Portail Académique.',
              'Low-bandwidth streaming courses, offline PDF study booklets, verifiable certificates, and Clara academic assistant inside the Academic Portal.'
            )}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onEnter}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#E63928] hover:bg-[#C92F20] text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
            >
              <span>{t('Connexion à la plateforme', 'Sign in to the platform')}</span>
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('technology')}
              className="px-6 py-3.5 border border-white/40 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
            >
              {t('Découvrir la technologie', 'Explore the technology')}
            </button>
          </div>
        </div>
      </ParallaxBackdrop>

      {/* --- 9. OFFICIAL PARTNERS (16 local partner logos) --- */}
      <PartnersSection id="partners" onBecomePartner={() => setCurrentView('contact')} />

      {/* --- 10. NEWSLETTER & LEGACY SUBSCRIBERS --- */}
      <NewsletterSection id="newsletter" source="newsletter_section" />

      {/* --- 11. FOOTER (side-by-side mobile menu preserved) --- */}
      <LandingFooter onViewChange={setCurrentView} />

      {/* Inaugural Video Lightbox Modal */}
      {videoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('Message inaugural de la Fondation', 'Foundation inaugural message')}
          className="fixed inset-0 z-[110] bg-[#1E1E1E]/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setVideoModalOpen(false)}
        >
          <div
            className="bg-[#1E1E1E] border border-white/20 w-full max-w-4xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 flex items-center justify-between text-white border-b border-white/10">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F2D200]">
                Prof. Achille Mbembe — Innovation Foundation for Democracy
              </p>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                aria-label={t('Fermer', 'Close')}
                className="text-white/80 hover:text-white bg-transparent border-0 p-1 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="relative aspect-video w-full bg-[#111] flex flex-col items-center justify-center overflow-hidden">
              <img
                src="/assets/ifd/cover-video.webp"
                alt="Prof. Achille Mbembe — Les gisements d’aujourd’hui et de demain"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div className="relative z-10 max-w-xl px-6 text-center space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F2D200]">
                  {t('Conférence inaugurale', 'Inaugural lecture')}
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-white leading-tight">
                  Prof. Achille Mbembe — {t('« Les gisements d’aujourd’hui et de demain »', '“The Reserves of Today and Tomorrow”')}
                </h3>
                <p className="text-sm text-white/80 leading-relaxed">
                  {t(
                    'Visionnez la conférence inaugurale officielle et les entretiens des laboratoires directement sur la chaîne YouTube de la Fondation.',
                    'Watch the official inaugural lecture and regional lab talks directly on the Foundation YouTube channel.'
                  )}
                </p>
                <div className="pt-2">
                  <a
                    href="https://www.youtube.com/@innovationdemocratie1406"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#E63928] hover:bg-[#C92F20] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    <Play size={15} className="fill-current" />
                    <span>{t('Regarder sur YouTube', 'Watch on YouTube')}</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
