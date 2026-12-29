import React, { useEffect, useState } from 'react';
import { Heart, Flag, MessageSquare, Send, AlertCircle, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import CorporateHeader from '../../components/CorporateHeader';
import LandingFooter, { LandingView } from '../../components/LandingFooter';
import NewsletterSection from '../../components/NewsletterSection';
import { ParallaxBackdrop, ScrollReveal } from '../../components/ScrollFX';
import { IFD_CIRCLE_MEMBERS, IFD_CIRCLES, IFD_INITIAL_CIRCLE_POSTS } from '../../data/ifdContent';
import type { CmsCirclePost } from '../../data/ifdSchema';
import { filterCirclePosts } from '../../lib/ifdCms';
import { useLanguage } from '../../contexts/LanguageContext';

interface CirclesPageProps {
  onViewChange: (view: LandingView) => void;
  onEnterPlatform: () => void;
}

const CirclesPage: React.FC<CirclesPageProps> = ({ onViewChange, onEnterPlatform }) => {
  const { t, language } = useLanguage();
  const loc = language === 'en' ? 'en' : 'fr';

  const [selectedCircleId, setSelectedCircleId] = useState<string | 'all'>('all');
  const [search, setSearch] = useState('');
  const [posts, setPosts] = useState<CmsCirclePost[]>(IFD_INITIAL_CIRCLE_POSTS);
  const [likedIds, setLikedIds] = useState<string[]>([]);

  // Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [authorCity, setAuthorCity] = useState('');
  const [postCircleId, setPostCircleId] = useState(IFD_CIRCLES[0].id);
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadPosts = async () => {
    try {
      const res = await fetch('/api/circles/posts');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.posts)) setPosts(data.posts);
    } catch {
      // keep initial seed
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleLike = async (postId: string) => {
    if (likedIds.includes(postId)) return;
    setLikedIds((prev) => [...prev, postId]);
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p)));
    try {
      await fetch(`/api/circles/posts/${encodeURIComponent(postId)}/like`, { method: 'POST' });
    } catch {
      // optimistic state kept
    }
  };

  const handleFlag = async (postId: string) => {
    try {
      const res = await fetch(`/api/circles/posts/${encodeURIComponent(postId)}/flag`, { method: 'POST' });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.id !== postId));
        setFeedback({
          type: 'success',
          text: t(
            'Ce message a été signalé à l’équipe de modération et masqué du fil public.',
            'This post has been flagged for moderation and hidden from the public feed.'
          ),
        });
      }
    } catch {
      // ignore
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/circles/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          circleId: postCircleId,
          authorName,
          authorCity,
          title: postTitle,
          content: postContent,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data.error || t('Impossible de publier cette contribution.', 'Unable to publish this contribution.'),
        });
      } else {
        setPosts((prev) => [data.post, ...prev]);
        setPostTitle('');
        setPostContent('');
        setAuthorName('');
        setAuthorCity('');
        setComposerOpen(false);
        setFeedback({
          type: 'success',
          text: t(
            'Votre contribution est publiée dans le cercle sélectionné.',
            'Your contribution has been published to the selected circle.'
          ),
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: t('Erreur réseau. Veuillez réessayer.', 'Network error. Please try again.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const visiblePosts = filterCirclePosts(posts, {
    circleId: selectedCircleId,
    search,
  });

  const activeCircle =
    selectedCircleId === 'all' ? null : IFD_CIRCLES.find((c) => c.id === selectedCircleId) || null;

  return (
    <div className="min-h-screen bg-white text-[#1E1E1E] font-sans overflow-x-hidden">
      <CorporateHeader
        currentView="circles"
        onViewChange={onViewChange}
        onEnterPlatform={onEnterPlatform}
        overDarkHero={true}
      />

      {/* Parallax Hero */}
      <ParallaxBackdrop
        imageUrl="/assets/ifd/hero4.webp"
        imageAlt={t('Cercles communautaires de la Fondation', 'Foundation Community Circles')}
        overlayClassName="bg-gradient-to-r from-[#1E1E1E]/95 via-[#1E1E1E]/80 to-[#1E1E1E]/50"
        className="pt-32 pb-20 md:pt-40 md:pb-24 px-6 md:px-14"
      >
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F2D200] mb-3">
            {t('Cercles communautaires · S’impliquer', 'Community Circles · Get Involved')}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-medium text-white leading-[1.08] max-w-3xl [text-wrap:balance]">
            {t(
              'Des espaces de dialogue, d’entraide et de co-création citoyenne',
              'Spaces for dialogue, solidarity, and civic co-creation'
            )}
          </h1>
          <p className="text-white/80 text-base md:text-lg leading-relaxed max-w-2xl mt-5">
            {t(
              'Jeunes, femmes, étudiants, militants et diasporas se retrouvent dans cinq cercles thématiques modérés pour partager ressources, expériences locales et pistes d’action.',
              'Youth, women, students, activists, and diasporas gather in five moderated thematic circles to share resources, field experiences, and action ideas.'
            )}
          </p>
        </div>
      </ParallaxBackdrop>

      {/* Thematic Circles Grid */}
      <section className="py-16 px-6 md:px-14 bg-[#F6F4EF] border-b border-[#1E1E1E]/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h2 className="font-editorial text-3xl font-semibold text-[#1E1E1E]">
              {t('Choisir un cercle thématique', 'Explore thematic circles')}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedCircleId('all')}
              className={`text-xs font-bold uppercase tracking-wider cursor-pointer bg-transparent border-0 p-0 ${
                selectedCircleId === 'all' ? 'text-[#2E5B1A] underline underline-offset-4' : 'text-[#4A4A4A] hover:text-[#1E1E1E]'
              }`}
            >
              {t('Voir tous les cercles', 'Show all circles')} ({posts.length})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {IFD_CIRCLES.map((circle) => {
              const active = selectedCircleId === circle.id;
              return (
                <button
                  key={circle.id}
                  type="button"
                  onClick={() => setSelectedCircleId(circle.id)}
                  className={`text-left border transition-colors overflow-hidden flex flex-col cursor-pointer bg-white ${
                    active ? 'border-[#2E5B1A] ring-1 ring-[#2E5B1A]' : 'border-[#1E1E1E]/10 hover:border-[#B3781E]'
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#1E1E1E]">
                    <img
                      src={circle.imageUrl}
                      alt={circle.name[loc]}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <h3 className="font-editorial text-base font-medium leading-snug text-[#1E1E1E]">
                      {circle.name[loc]}
                    </h3>
                    <p className="text-[11px] text-[#4A4A4A] tabular-nums">
                      {circle.memberCount} {t('membres', 'members')} · {circle.activeThreadsCount}{' '}
                      {t('sujets', 'threads')}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Forum Feed + Sidebar Public Profiles */}
      <section className="py-16 md:py-20 px-6 md:px-14 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Main Discussions Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1E1E1E]/10">
              <div className="space-y-1">
                <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1E1E1E]">
                  {activeCircle ? activeCircle.name[loc] : t('Fils de discussion récents', 'Recent discussions')}
                </h2>
                {activeCircle && (
                  <p className="text-xs text-[#4A4A4A] max-w-xl">{activeCircle.guidelines[loc]}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setComposerOpen((v) => !v)}
                className="px-5 py-2.5 bg-[#E63928] hover:bg-[#C92F20] text-white text-xs font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0"
              >
                {composerOpen ? t('Fermer', 'Close') : t('Nouvelle contribution', 'New post')}
              </button>
            </div>

            {feedback && (
              <div
                role="status"
                className={`flex items-start gap-2.5 p-4 text-xs font-medium border ${
                  feedback.type === 'success'
                    ? 'bg-[#2E5B1A]/10 border-[#2E5B1A]/30 text-[#2E5B1A]'
                    : 'bg-[#E63928]/10 border-[#E63928]/30 text-[#C92F20]'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Post Composer */}
            {composerOpen && (
              <form
                onSubmit={handlePublish}
                className="bg-[#F6F4EF] border border-[#1E1E1E]/10 p-6 space-y-4 animate-in fade-in duration-200"
              >
                <div className="flex items-center gap-2 text-xs text-[#2E5B1A] font-semibold">
                  <ShieldCheck size={15} />
                  <span>
                    {t(
                      'Modération active : les scripts, codes et contenus dangereux ou explicites sont automatiquement bloqués.',
                      'Active moderation: scripts, code injection, and unsafe or explicit content are automatically blocked.'
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E1E1E]">
                      {t('Votre nom *', 'Your name *')}
                    </span>
                    <input
                      type="text"
                      required
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="Ex. Moussa Traoré"
                      maxLength={60}
                      className="w-full px-3 py-2 bg-white border border-[#1E1E1E]/10 text-xs focus:outline-none focus:border-[#2E5B1A]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E1E1E]">
                      {t('Ville', 'City')}
                    </span>
                    <input
                      type="text"
                      value={authorCity}
                      onChange={(e) => setAuthorCity(e.target.value)}
                      placeholder="Ex. Bamako"
                      maxLength={50}
                      className="w-full px-3 py-2 bg-white border border-[#1E1E1E]/10 text-xs focus:outline-none focus:border-[#2E5B1A]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E1E1E]">
                      {t('Cercle *', 'Circle *')}
                    </span>
                    <select
                      value={postCircleId}
                      onChange={(e) => setPostCircleId(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#1E1E1E]/10 text-xs focus:outline-none focus:border-[#2E5B1A]"
                    >
                      {IFD_CIRCLES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name[loc]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E1E1E]">
                    {t('Titre de la discussion *', 'Discussion title *')}
                  </span>
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder={t('Partagez une question, une initiative ou une ressource...', 'Share a question, initiative, or resource...')}
                    maxLength={140}
                    className="w-full px-3 py-2 bg-white border border-[#1E1E1E]/10 text-xs focus:outline-none focus:border-[#2E5B1A]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E1E1E]">
                    {t('Message *', 'Message *')}
                  </span>
                  <textarea
                    required
                    rows={4}
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    maxLength={1200}
                    className="w-full px-3 py-2 bg-white border border-[#1E1E1E]/10 text-xs leading-relaxed focus:outline-none focus:border-[#2E5B1A]"
                  />
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2E5B1A] hover:bg-[#234714] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <Send size={14} />
                  <span>{submitting ? t('Publication...', 'Publishing...') : t('Publier dans le cercle', 'Post to circle')}</span>
                </button>
              </form>
            )}

            {/* Search Threads */}
            <label className="relative block max-w-sm">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4A4A4A]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('Filtrer les discussions...', 'Filter discussions...')}
                className="w-full pl-9 pr-3 py-2 bg-[#F6F4EF] border border-[#1E1E1E]/10 text-xs focus:outline-none focus:border-[#2E5B1A]"
              />
            </label>

            {/* Posts List */}
            <div className="divide-y divide-[#1E1E1E]/10 border-y border-[#1E1E1E]/10">
              {visiblePosts.length === 0 ? (
                <p className="py-12 text-sm text-[#4A4A4A] text-center">
                  {t('Aucune discussion trouvée pour ce filtre.', 'No discussions found for this filter.')}
                </p>
              ) : (
                visiblePosts.map((post) => {
                  const circle = IFD_CIRCLES.find((c) => c.id === post.circleId);
                  const liked = likedIds.includes(post.id);
                  return (
                    <ScrollReveal key={post.id}>
                      <article className="py-7 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A4A4A]">
                          <span>
                            <span className="font-bold text-[#1E1E1E]">{post.authorName}</span>
                            {' · '}
                            {post.authorRole} · {post.authorCity}
                          </span>
                          {circle && (
                            <span className="font-bold uppercase tracking-wider text-[11px] text-[#B3781E]">
                              {circle.name[loc]}
                            </span>
                          )}
                        </div>

                        <h3 className="font-editorial text-xl sm:text-2xl font-medium text-[#1E1E1E] leading-snug">
                          {post.title}
                        </h3>

                        <p className="text-sm text-[#4A4A4A] leading-relaxed">{post.content}</p>

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4A4A4A]">
                          <div className="flex items-center gap-5">
                            <button
                              type="button"
                              onClick={() => handleLike(post.id)}
                              className={`inline-flex items-center gap-1.5 bg-transparent border-0 p-0 cursor-pointer transition-colors ${
                                liked ? 'text-[#E63928] font-bold' : 'text-[#4A4A4A] hover:text-[#E63928]'
                              }`}
                            >
                              <Heart size={14} className={liked ? 'fill-current' : ''} />
                              <span className="tabular-nums">{post.likes}</span>
                            </button>
                            <span className="inline-flex items-center gap-1.5">
                              <MessageSquare size={14} />
                              <span className="tabular-nums">{post.repliesCount}</span>
                            </span>
                            {post.tags.length > 0 && (
                              <span className="hidden sm:inline text-[#4A4A4A]/75">
                                {post.tags.join(' · ')}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleFlag(post.id)}
                            title={t('Signaler pour modération', 'Flag for moderation')}
                            className="inline-flex items-center gap-1 text-[11px] text-[#4A4A4A]/70 hover:text-[#E63928] bg-transparent border-0 p-0 cursor-pointer"
                          >
                            <Flag size={12} />
                            <span>{t('Signaler', 'Flag')}</span>
                          </button>
                        </div>
                      </article>
                    </ScrollReveal>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Sidebar: Public Member Profiles */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            <div className="bg-[#F6F4EF] border border-[#1E1E1E]/10 p-6 space-y-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B3781E]">
                  {t('Communauté active', 'Active Community')}
                </p>
                <h3 className="font-editorial text-2xl font-medium text-[#1E1E1E] mt-1">
                  {t('Profils publics engagés', 'Public member profiles')}
                </h3>
              </div>

              <div className="divide-y divide-[#1E1E1E]/10">
                {IFD_CIRCLE_MEMBERS.map((member) => (
                  <div key={member.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: member.accentHex }}
                      >
                        {member.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1E1E1E] truncate">{member.fullName}</p>
                        <p className="text-[11px] text-[#4A4A4A] truncate">
                          {member.handle} · {member.city}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-[#4A4A4A] leading-relaxed">{member.bio[loc]}</p>
                    <p className="text-[11px] font-semibold text-[#2E5B1A] tabular-nums">
                      {member.contributionsCount} {t('contributions', 'contributions')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <NewsletterSection />
      <LandingFooter onViewChange={onViewChange} />
    </div>
  );
};

export default CirclesPage;
