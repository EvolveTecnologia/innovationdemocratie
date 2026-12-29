import React, { useEffect, useRef, useState } from 'react';
import { Search, X, Share2, Check, ExternalLink, Clock, BarChart3, ArrowRight } from 'lucide-react';
import CorporateHeader from '../../components/CorporateHeader';
import LandingFooter, { LandingView } from '../../components/LandingFooter';
import NewsletterSection from '../../components/NewsletterSection';
import { ParallaxBackdrop, ReadingProgressBar, ScrollReveal } from '../../components/ScrollFX';
import { IFD_AUTHORS, IFD_LABS, IFD_MAGAZINE_ARTICLES } from '../../data/ifdContent';
import type { CmsMagazineArticle, MagazineFormat } from '../../data/ifdSchema';
import { computePollPercentages, filterMagazineArticles, getAuthorById, getLabById } from '../../lib/ifdCms';
import { useLanguage } from '../../contexts/LanguageContext';

interface MagazinePageProps {
  onViewChange: (view: LandingView) => void;
  onEnterPlatform: () => void;
  initialArticleId?: string | null;
}

const FORMAT_TABS: { id: MagazineFormat | 'all'; fr: string; en: string }[] = [
  { id: 'all', fr: 'Tout', en: 'All' },
  { id: 'dossier', fr: 'Dossiers', en: 'Dossiers' },
  { id: 'analyse', fr: 'Analyses', en: 'Analysis' },
  { id: 'interview', fr: 'Interviews', en: 'Interviews' },
  { id: 'tribune', fr: 'Tribunes', en: 'Op-Eds' },
  { id: 'article', fr: 'Articles', en: 'Articles' },
  { id: 'enquete', fr: 'Enquêtes', en: 'Polls' },
];

type PollData = { totalVotes: number; rows: { id: string; votes: number; percentage: number }[] };

const MagazinePage: React.FC<MagazinePageProps> = ({
  onViewChange,
  onEnterPlatform,
  initialArticleId = null,
}) => {
  const { t, language } = useLanguage();
  const loc = language === 'en' ? 'en' : 'fr';

  const [format, setFormat] = useState<MagazineFormat | 'all'>('all');
  const [search, setSearch] = useState('');
  const [activeArticle, setActiveArticle] = useState<CmsMagazineArticle | null>(() =>
    initialArticleId ? IFD_MAGAZINE_ARTICLES.find((a) => a.id === initialArticleId) || null : null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Poll state backed by /api/magazine/polls
  const [polls, setPolls] = useState<Record<string, PollData>>({});
  const [votedOptions, setVotedOptions] = useState<Record<string, string>>({});
  const [votingBusy, setVotingBusy] = useState(false);

  const readerScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadPolls = async () => {
      try {
        const res = await fetch('/api/magazine/polls');
        if (!res.ok) return;
        const data = await res.json();
        if (data.polls) setPolls(data.polls);
      } catch {
        // Fallback to initial seed counts
      }
    };
    loadPolls();

    try {
      const saved = localStorage.getItem('ifd_poll_votes');
      if (saved) setVotedOptions(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (activeArticle) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setActiveArticle(null);
      };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [activeArticle]);

  const handleVote = async (article: CmsMagazineArticle, optionId: string) => {
    if (!article.pollOptions || votingBusy) return;
    setVotingBusy(true);
    try {
      const res = await fetch(`/api/magazine/polls/${encodeURIComponent(article.id)}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionId }),
      });
      if (res.ok) {
        const data = await res.json();
        setPolls((prev) => ({ ...prev, [article.id]: data.poll }));
        const nextVotes = { ...votedOptions, [article.id]: optionId };
        setVotedOptions(nextVotes);
        try {
          localStorage.setItem('ifd_poll_votes', JSON.stringify(nextVotes));
        } catch {
          // ignore
        }
      }
    } finally {
      setVotingBusy(false);
    }
  };

  const getPollResult = (article: CmsMagazineArticle): PollData | null => {
    if (!article.pollOptions) return null;
    if (polls[article.id]) return polls[article.id];
    return computePollPercentages(article.pollOptions, {});
  };

  const handleShare = async (article: CmsMagazineArticle) => {
    const shareUrl = `${window.location.origin}/?magazine=${article.slug}`;
    const text = `${article.title[loc]} — Innovation Foundation for Democracy`;
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title[loc], text, url: shareUrl });
        return;
      }
    } catch {
      // Fall back to clipboard
    }
    try {
      await navigator.clipboard.writeText(`${text} ${shareUrl}`);
      setCopiedId(article.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // ignore
    }
  };

  const filtered = filterMagazineArticles(IFD_MAGAZINE_ARTICLES, { format, search, locale: loc });
  const leadArticle = filtered[0];
  const secondaryArticles = filtered.slice(1);
  const pollArticle = IFD_MAGAZINE_ARTICLES.find((a) => a.format === 'enquete');

  return (
    <div className="min-h-screen bg-white text-[#1E1E1E] font-sans overflow-x-hidden">
      <CorporateHeader
        currentView="magazine"
        onViewChange={onViewChange}
        onEnterPlatform={onEnterPlatform}
        overDarkHero={true}
      />

      {/* Editorial Hero */}
      <ParallaxBackdrop
        imageUrl="/assets/ifd/retisser.webp"
        imageAlt={t('Magazine de la Fondation de l’Innovation pour la Démocratie', 'IFD Editorial Magazine')}
        overlayClassName="bg-gradient-to-r from-[#1E1E1E]/95 via-[#1E1E1E]/80 to-[#1E1E1E]/60"
        className="pt-32 pb-20 md:pt-40 md:pb-24 px-6 md:px-14"
      >
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F2D200] mb-3">
            {t('Magazine Éditorial · Actus', 'Editorial Magazine · Dispatches')}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-medium text-white leading-[1.08] max-w-3xl [text-wrap:balance]">
            {t(
              'Idées, analyses, tribunes et enquêtes pour penser demain',
              'Ideas, analyses, op-eds, and polls shaping tomorrow'
            )}
          </h1>
          <p className="text-white/80 text-base md:text-lg leading-relaxed max-w-2xl mt-5">
            {t(
              'Un espace de lecture apaisé et rigoureux nourri par les chercheurs, journalistes, féministes et collectifs partenaires de nos laboratoires régionaux.',
              'A calm, rigorous reading space nourished by researchers, journalists, feminists, and partner collectives across our regional labs.'
            )}
          </p>
        </div>
      </ParallaxBackdrop>

      {/* Filter & Search Bar */}
      <section className="sticky top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-[#1E1E1E]/10 px-6 md:px-14 py-4">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label={t('Filtrer par format', 'Filter by format')}>
            {FORMAT_TABS.map((tab) => {
              const active = format === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFormat(tab.id)}
                  className={`px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1E1E1E] text-white'
                      : 'text-[#4A4A4A] hover:text-[#1E1E1E] hover:bg-[#F6F4EF]'
                  }`}
                >
                  {language === 'en' ? tab.en : tab.fr}
                </button>
              );
            })}
          </div>

          <label className="relative w-full lg:w-72">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4A4A4A]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('Rechercher un article, un thème...', 'Search articles, topics...')}
              className="w-full pl-9 pr-3 py-2 bg-[#F6F4EF] border border-[#1E1E1E]/10 text-xs text-[#1E1E1E] focus:outline-none focus:border-[#2E5B1A]"
            />
          </label>
        </div>
      </section>

      {/* Main Editorial Grid */}
      <section className="py-14 md:py-20 px-6 md:px-14 bg-white">
        <div className="max-w-7xl mx-auto space-y-16">
          {filtered.length === 0 ? (
            <div className="py-16 text-center space-y-3 border border-[#1E1E1E]/10 bg-[#F6F4EF]">
              <p className="font-editorial text-2xl text-[#1E1E1E]">
                {t('Aucun article ne correspond à votre recherche.', 'No articles match your search.')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFormat('all');
                  setSearch('');
                }}
                className="text-xs font-bold uppercase tracking-wider text-[#2E5B1A] underline cursor-pointer bg-transparent border-0"
              >
                {t('Réinitialiser les filtres', 'Reset filters')}
              </button>
            </div>
          ) : (
            <>
              {/* Lead Story */}
              {leadArticle && (
                <ScrollReveal>
                  <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pb-14 border-b border-[#1E1E1E]/10 items-center">
                    <button
                      type="button"
                      onClick={() => setActiveArticle(leadArticle)}
                      className="lg:col-span-7 overflow-hidden bg-[#1E1E1E] border border-[#1E1E1E]/10 cursor-pointer group p-0"
                    >
                      <img
                        src={leadArticle.imageUrl}
                        alt={leadArticle.title[loc]}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-[16/10] object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </button>

                    <div className="lg:col-span-5 space-y-4">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E63928]">
                        {leadArticle.formatLabel[loc]} · {leadArticle.categoryLabel[loc]}
                      </p>
                      <h2 className="font-editorial text-3xl sm:text-4xl font-medium leading-[1.15] text-[#1E1E1E]">
                        <button
                          type="button"
                          onClick={() => setActiveArticle(leadArticle)}
                          className="text-left bg-transparent border-0 p-0 cursor-pointer hover:text-[#2E5B1A] transition-colors"
                        >
                          {leadArticle.title[loc]}
                        </button>
                      </h2>
                      <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                        {leadArticle.deck[loc]}
                      </p>
                      <p className="text-xs text-[#4A4A4A] tabular-nums">
                        {getAuthorById(IFD_AUTHORS, leadArticle.authorId)?.fullName || leadArticle.sourceLabel}
                        {' · '}
                        {new Date(leadArticle.publishedAt).toLocaleDateString(loc === 'en' ? 'en-GB' : 'fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                        {' · '}
                        {leadArticle.readTimeMinutes} min
                      </p>
                      <div className="pt-2 flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setActiveArticle(leadArticle)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E1E1E] hover:bg-[#2E5B1A] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          <span>{leadArticle.format === 'enquete' ? t('Répondre à l’enquête', 'Take the poll') : t('Lire l’article', 'Read article')}</span>
                          <ArrowRight size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShare(leadArticle)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A4A4A] hover:text-[#1E1E1E] bg-transparent border-0 p-0 cursor-pointer"
                        >
                          {copiedId === leadArticle.id ? <Check size={14} className="text-[#2E5B1A]" /> : <Share2 size={14} />}
                          <span>{copiedId === leadArticle.id ? t('Lien copié', 'Copied') : t('Partager', 'Share')}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              )}

              {/* Secondary Stories Grid */}
              {secondaryArticles.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                  {secondaryArticles.map((art, idx) => {
                    const author = getAuthorById(IFD_AUTHORS, art.authorId);
                    return (
                      <ScrollReveal key={art.id} delayMs={idx * 60}>
                        <article className="h-full flex flex-col justify-between group">
                          <div className="space-y-3.5">
                            <button
                              type="button"
                              onClick={() => setActiveArticle(art)}
                              className="w-full overflow-hidden bg-[#1E1E1E] border border-[#1E1E1E]/10 cursor-pointer p-0 block"
                            >
                              <img
                                src={art.imageUrl}
                                alt={art.title[loc]}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="w-full aspect-[16/10] object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </button>
                            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B3781E]">
                              {art.formatLabel[loc]} · {art.categoryLabel[loc]}
                            </p>
                            <h3 className="font-editorial text-2xl font-medium leading-snug text-[#1E1E1E]">
                              <button
                                type="button"
                                onClick={() => setActiveArticle(art)}
                                className="text-left bg-transparent border-0 p-0 cursor-pointer hover:text-[#2E5B1A] transition-colors"
                              >
                                {art.title[loc]}
                              </button>
                            </h3>
                            <p className="text-sm text-[#4A4A4A] leading-relaxed line-clamp-3">
                              {art.deck[loc]}
                            </p>
                          </div>

                          <div className="mt-5 pt-3 border-t border-[#1E1E1E]/10 flex items-center justify-between gap-2 text-xs text-[#4A4A4A]">
                            <span className="truncate">
                              {author?.fullName || art.sourceLabel} · {art.readTimeMinutes} min
                            </span>
                            <button
                              type="button"
                              onClick={() => handleShare(art)}
                              aria-label={`${t('Partager', 'Share')} ${art.title[loc]}`}
                              className="text-[#4A4A4A] hover:text-[#2E5B1A] bg-transparent border-0 p-1 cursor-pointer shrink-0"
                            >
                              {copiedId === art.id ? <Check size={14} className="text-[#2E5B1A]" /> : <Share2 size={14} />}
                            </button>
                          </div>
                        </article>
                      </ScrollReveal>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Embedded Live Poll Spotlight */}
          {pollArticle && pollArticle.pollOptions && (
            <ScrollReveal>
              <div className="bg-[#F6F4EF] border border-[#1E1E1E]/10 p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2E5B1A] inline-flex items-center gap-1.5">
                    <BarChart3 size={14} />
                    <span>{t('Enquête citoyenne ouverte', 'Open Citizen Poll')}</span>
                  </p>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1E1E1E] leading-tight">
                    {pollArticle.pollQuestion?.[loc]}
                  </h2>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    {pollArticle.deck[loc]}
                  </p>
                  <p className="text-xs text-[#4A4A4A] tabular-nums pt-1">
                    {getPollResult(pollArticle)?.totalVotes || 0} {t('voix exprimées', 'votes cast')}
                  </p>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  {(() => {
                    const stats = getPollResult(pollArticle);
                    const userChoice = votedOptions[pollArticle.id];
                    return pollArticle.pollOptions!.map((option) => {
                      const row = stats?.rows.find((r) => r.id === option.id);
                      const pct = row?.percentage || 0;
                      const isChosen = userChoice === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={votingBusy}
                          onClick={() => handleVote(pollArticle, option.id)}
                          className={`relative w-full text-left border p-4 overflow-hidden transition-colors cursor-pointer bg-white ${
                            isChosen ? 'border-[#2E5B1A]' : 'border-[#1E1E1E]/10 hover:border-[#B3781E]'
                          }`}
                        >
                          <div
                            className={`absolute inset-y-0 left-0 transition-transform duration-500 origin-left ${
                              isChosen ? 'bg-[#2E5B1A]/10' : 'bg-[#E6B878]/25'
                            }`}
                            style={{ width: '100%', transform: `scaleX(${pct / 100})` }}
                            aria-hidden="true"
                          />
                          <div className="relative z-10 flex items-center justify-between gap-4">
                            <span className="text-sm font-semibold text-[#1E1E1E]">
                              {option.label[loc]}
                            </span>
                            <span className="text-xs font-bold text-[#1E1E1E] tabular-nums shrink-0">
                              {pct}%
                            </span>
                          </div>
                        </button>
                      );
                    });
                  })()}
                  {votedOptions[pollArticle.id] && (
                    <p className="text-xs font-semibold text-[#2E5B1A] pt-1">
                      {t('Merci, votre vote a été enregistré.', 'Thank you, your vote has been recorded.')}
                    </p>
                  )}
                </div>
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* Full Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title[loc]}
          className="fixed inset-0 z-[100] bg-[#1E1E1E]/75 backdrop-blur-xs flex items-center justify-center p-0 sm:p-6"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="bg-white text-[#1E1E1E] w-full max-w-3xl h-full sm:h-auto sm:max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Reader Toolbar */}
            <div className="shrink-0 bg-white border-b border-[#1E1E1E]/10">
              <div className="px-6 py-4 flex items-center justify-between gap-4">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#B3781E] truncate">
                  {activeArticle.formatLabel[loc]} · {activeArticle.categoryLabel[loc]}
                </p>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleShare(activeArticle)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1E1E] hover:text-[#2E5B1A] bg-transparent border-0 p-1 cursor-pointer"
                  >
                    {copiedId === activeArticle.id ? <Check size={15} className="text-[#2E5B1A]" /> : <Share2 size={15} />}
                    <span className="hidden sm:inline">{copiedId === activeArticle.id ? t('Copié', 'Copied') : t('Partager', 'Share')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(null)}
                    aria-label={t('Fermer la lecture', 'Close reader')}
                    className="inline-flex items-center justify-center w-8 h-8 border border-[#1E1E1E]/10 hover:bg-[#F6F4EF] cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
              <ReadingProgressBar scrollContainerRef={readerScrollRef} />
            </div>

            {/* Scrollable Article Content */}
            <div ref={readerScrollRef} className="overflow-y-auto flex-1">
              <img
                src={activeArticle.imageUrl}
                alt={activeArticle.title[loc]}
                referrerPolicy="no-referrer"
                className="w-full max-h-80 object-cover bg-[#1E1E1E]"
              />
              <div className="px-6 sm:px-10 py-8 sm:py-10 space-y-6 max-w-2xl mx-auto">
                <div className="space-y-3 border-b border-[#1E1E1E]/10 pb-6">
                  <h2 className="font-editorial text-3xl sm:text-4xl font-medium leading-[1.16] text-[#1E1E1E]">
                    {activeArticle.title[loc]}
                  </h2>
                  <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
                    {activeArticle.deck[loc]}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4A4A4A] pt-1">
                    <span className="font-bold text-[#1E1E1E]">
                      {getAuthorById(IFD_AUTHORS, activeArticle.authorId)?.fullName || activeArticle.sourceLabel}
                    </span>
                    <span>·</span>
                    <span>
                      {new Date(activeArticle.publishedAt).toLocaleDateString(loc === 'en' ? 'en-GB' : 'fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {activeArticle.readTimeMinutes} min
                    </span>
                    {getLabById(IFD_LABS, activeArticle.labId) && (
                      <>
                        <span>·</span>
                        <span>{getLabById(IFD_LABS, activeArticle.labId)?.city}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-5 text-[15px] sm:text-base text-[#1E1E1E]/90 leading-[1.75]">
                  {activeArticle.bodyParagraphs.map((para, i) => (
                    <p key={i} className={i === 0 ? 'ifd-drop-cap' : ''}>
                      {para[loc]}
                    </p>
                  ))}
                </div>

                {activeArticle.pullQuote && (
                  <blockquote className="my-8 py-6 border-y border-[#B3781E]/40 font-editorial text-xl sm:text-2xl italic text-[#2E5B1A] text-center leading-snug">
                    {activeArticle.pullQuote[loc]}
                  </blockquote>
                )}

                {activeArticle.pollOptions && (
                  <div className="bg-[#F6F4EF] border border-[#1E1E1E]/10 p-5 space-y-3">
                    <p className="font-editorial text-lg font-medium text-[#1E1E1E]">
                      {activeArticle.pollQuestion?.[loc]}
                    </p>
                    {activeArticle.pollOptions.map((option) => {
                      const stats = getPollResult(activeArticle);
                      const row = stats?.rows.find((r) => r.id === option.id);
                      const pct = row?.percentage || 0;
                      const isChosen = votedOptions[activeArticle.id] === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => handleVote(activeArticle, option.id)}
                          className={`relative w-full text-left border p-3.5 overflow-hidden cursor-pointer bg-white ${
                            isChosen ? 'border-[#2E5B1A]' : 'border-[#1E1E1E]/10 hover:border-[#B3781E]'
                          }`}
                        >
                          <div
                            className={`absolute inset-y-0 left-0 origin-left transition-transform duration-500 ${
                              isChosen ? 'bg-[#2E5B1A]/10' : 'bg-[#E6B878]/25'
                            }`}
                            style={{ width: '100%', transform: `scaleX(${pct / 100})` }}
                            aria-hidden="true"
                          />
                          <div className="relative z-10 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold">
                            <span>{option.label[loc]}</span>
                            <span className="tabular-nums">{pct}%</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="pt-6 border-t border-[#1E1E1E]/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4A4A4A]">
                  <span>{activeArticle.tags.join(' · ')}</span>
                  {activeArticle.externalUrl && (
                    <a
                      href={activeArticle.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-[#2E5B1A] hover:text-[#E63928]"
                    >
                      <span>{t('Source officielle', 'Official source')}</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <NewsletterSection source="magazine" />
      <LandingFooter onViewChange={onViewChange} />
    </div>
  );
};

export default MagazinePage;
