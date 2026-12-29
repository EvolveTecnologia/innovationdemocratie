import React, { useEffect, useState } from 'react';
import { Mail, CheckCircle2, AlertCircle, Download, Trash2, Users, ChevronDown } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { CmsNewsletterSubscriber, NewsletterInterest } from '../data/ifdSchema';
import { subscribersToCsv } from '../lib/ifdCms';

interface NewsletterSectionProps {
  id?: string;
  source?: 'newsletter_section' | 'magazine' | 'landing_footer';
}

const INTEREST_OPTIONS: { id: NewsletterInterest; labelFr: string; labelEn: string }[] = [
  { id: 'magazine', labelFr: 'Magazine & Analyses', labelEn: 'Magazine & Analysis' },
  { id: 'events', labelFr: 'Programmation & Événements', labelEn: 'Events & Forums' },
  { id: 'academy', labelFr: 'Académie & Formations', labelEn: 'Academy & Courses' },
  { id: 'circles', labelFr: 'Cercles communautaires', labelEn: 'Community Circles' },
  { id: 'atelier', labelFr: 'Atelier & Cartographies', labelEn: 'Workshop & Mapping' },
];

const NewsletterSection: React.FC<NewsletterSectionProps> = ({
  id = 'newsletter',
  source = 'newsletter_section',
}) => {
  const { t, language } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<NewsletterInterest[]>(['magazine', 'events']);
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // CMS Subscriber Manager State
  const [showManager, setShowManager] = useState(false);
  const [subscribers, setSubscribers] = useState<CmsNewsletterSubscriber[]>([]);
  const [counts, setCounts] = useState({ total: 0, active: 0, legacy: 0 });
  const [loadingList, setLoadingList] = useState(false);

  const fetchSubscribers = async () => {
    setLoadingList(true);
    try {
      const res = await fetch('/api/newsletter/subscribers');
      if (!res.ok) return;
      const data = await res.json();
      setSubscribers(Array.isArray(data.subscribers) ? data.subscribers : []);
      if (data.counts) setCounts(data.counts);
    } catch {
      // Quietly ignore offline errors
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const toggleInterest = (interestId: NewsletterInterest) => {
    setSelectedInterests((prev) =>
      prev.includes(interestId) ? prev.filter((item) => item !== interestId) : [...prev, interestId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          country,
          language,
          interests: selectedInterests,
          consentAccepted: consent,
          source,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({
          type: 'error',
          text: data.error || t('Impossible de finaliser votre inscription.', 'Could not complete your subscription.'),
        });
      } else {
        setStatusMsg({
          type: 'success',
          text:
            data.message ||
            t(
              'Merci ! Votre inscription à la newsletter est enregistrée.',
              'Thank you! Your newsletter subscription is confirmed.'
            ),
        });
        setFullName('');
        setEmail('');
        setCountry('');
        setConsent(false);
        fetchSubscribers();
      }
    } catch {
      setStatusMsg({
        type: 'error',
        text: t('Erreur réseau. Veuillez réessayer.', 'Network error. Please try again.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (subId: string) => {
    try {
      const res = await fetch(`/api/newsletter/subscribers/${encodeURIComponent(subId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchSubscribers();
      }
    } catch {
      // ignore
    }
  };

  const handleExportCsv = () => {
    const csv = subscribersToCsv(subscribers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ifd-newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id={id}
      className="py-20 sm:py-24 px-6 md:px-14 bg-[#F6F4EF] text-[#1E1E1E] border-t border-[#1E1E1E]/10 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left editorial intro */}
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3781E]">
              {t('Lettre d’information & continuité', 'Newsletter & Continuity')}
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight text-[#1E1E1E] [text-wrap:balance]">
              {t(
                'Restez relié aux idées, aux Labos et à la programmation',
                'Stay connected to our ideas, Labs, and programming'
              )}
            </h2>
            <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              {t(
                'Recevez chaque mois nos dossiers du Magazine, les appels à candidatures, les rendez-vous des Cercles communautaires et les nouvelles formations. Les abonnés historiques de innovationdemocratie.org sont préservés sans interruption.',
                'Receive monthly Magazine dossiers, open calls, Community Circle gatherings, and new training tracks. Legacy subscribers from innovationdemocratie.org are preserved seamlessly.'
              )}
            </p>

            {/* Subscriber count summary (clean inline line, no pills) */}
            <div className="pt-4 border-t border-[#1E1E1E]/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#4A4A4A] tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E1E1E]">
                <Users size={14} className="text-[#2E5B1A]" />
                {counts.active} {t('abonnés actifs', 'active subscribers')}
              </span>
              <span>·</span>
              <span>
                {counts.legacy} {t('historiques préservés', 'legacy records preserved')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !showManager;
                setShowManager(next);
                if (next) fetchSubscribers();
              }}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E5B1A] hover:text-[#E63928] transition-colors bg-transparent border-0 p-0 cursor-pointer"
            >
              <span>{t('Gérer la base abonnés (CMS)', 'Manage subscriber base (CMS)')}</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${showManager ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 bg-white border border-[#1E1E1E]/10 p-6 sm:p-9">
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#1E1E1E]">
                    {t('Nom complet', 'Full name')}
                  </span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('Ex. Aminata Diop', 'e.g. Aminata Diop')}
                    maxLength={100}
                    className="w-full px-3.5 py-2.5 bg-[#F7F8F9] border border-[#1E1E1E]/10 text-sm text-[#1E1E1E] focus:outline-none focus:border-[#2E5B1A] transition-colors"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#1E1E1E]">
                    {t('Adresse e-mail *', 'Email address *')}
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="prenom.nom@organisation.org"
                    maxLength={254}
                    className="w-full px-3.5 py-2.5 bg-[#F7F8F9] border border-[#1E1E1E]/10 text-sm text-[#1E1E1E] focus:outline-none focus:border-[#2E5B1A] transition-colors"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1E1E1E]">
                  {t('Pays / Ville (optionnel)', 'Country / City (optional)')}
                </span>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder={t('Ex. Dakar, Sénégal', 'e.g. Nairobi, Kenya')}
                  maxLength={80}
                  className="w-full px-3.5 py-2.5 bg-[#F7F8F9] border border-[#1E1E1E]/10 text-sm text-[#1E1E1E] focus:outline-none focus:border-[#2E5B1A] transition-colors"
                />
              </label>

              {/* Topic Selection */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1E1E1E]">
                  {t('Thématiques souhaitées', 'Preferred topics')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((opt) => {
                    const active = selectedInterests.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleInterest(opt.id)}
                        className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2E5B1A] text-white border-[#2E5B1A]'
                            : 'bg-white text-[#4A4A4A] border-[#1E1E1E]/10 hover:border-[#2E5B1A]'
                        }`}
                      >
                        {language === 'en' ? opt.labelEn : opt.labelFr}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* POPIA / GDPR Consent */}
              <label className="flex items-start gap-3 text-xs text-[#4A4A4A] leading-relaxed cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 accent-[#2E5B1A] w-4 h-4 shrink-0"
                />
                <span>
                  {t(
                    'J’accepte de recevoir les communications de la Innovation Foundation for Democracy et comprends pouvoir me désinscrire à tout moment (conformité RGPD / POPIA).',
                    'I agree to receive communications from the Innovation Foundation for Democracy and understand I can unsubscribe anytime (GDPR / POPIA compliant).'
                  )}
                </span>
              </label>

              {statusMsg && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 p-3.5 text-xs font-medium border ${
                    statusMsg.type === 'success'
                      ? 'bg-[#2E5B1A]/10 border-[#2E5B1A]/30 text-[#2E5B1A]'
                      : 'bg-[#E63928]/10 border-[#E63928]/30 text-[#C92F20]'
                  }`}
                >
                  {statusMsg.type === 'success' ? (
                    <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  )}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3 bg-[#1E1E1E] hover:bg-[#2E5B1A] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Mail size={15} />
                <span>
                  {submitting
                    ? t('Enregistrement...', 'Subscribing...')
                    : t('S’inscrire à la newsletter', 'Subscribe to newsletter')}
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* Expandable CMS Subscriber Base Manager */}
        {showManager && (
          <div className="mt-10 bg-white border border-[#1E1E1E]/10 p-6 sm:p-8 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1E1E1E]/10">
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[#1E1E1E]">
                  {t('Registre des abonnés & migration historique', 'Subscriber Registry & Legacy Migration')}
                </h3>
                <p className="text-xs text-[#4A4A4A] mt-1">
                  {t(
                    'Vue structurée prête pour l’export CSV sécurisé ou la synchronisation PostgreSQL / CMS.',
                    'Structured view ready for safe CSV export or PostgreSQL / CMS synchronization.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={subscribers.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#B3781E] hover:bg-[#9E6818] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider cursor-pointer shrink-0"
              >
                <Download size={14} />
                <span>{t('Exporter CSV', 'Export CSV')}</span>
              </button>
            </div>

            {loadingList ? (
              <p className="py-6 text-xs text-[#4A4A4A]">{t('Chargement...', 'Loading...')}</p>
            ) : (
              <div className="overflow-x-auto mt-4">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#1E1E1E]/10 text-[#4A4A4A] uppercase tracking-wider text-[11px]">
                      <th className="py-3 pr-4 font-bold">{t('Nom', 'Name')}</th>
                      <th className="py-3 pr-4 font-bold">Email</th>
                      <th className="py-3 pr-4 font-bold">{t('Origine', 'Origin')}</th>
                      <th className="py-3 pr-4 font-bold">{t('Langue', 'Lang')}</th>
                      <th className="py-3 pr-4 font-bold">{t('Sujets', 'Topics')}</th>
                      <th className="py-3 text-right font-bold">{t('Action', 'Action')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E1E1E]/10">
                    {subscribers.map((sub) => (
                      <tr key={sub.id} className="hover:bg-[#F6F4EF]/60">
                        <td className="py-3 pr-4 font-semibold text-[#1E1E1E] whitespace-nowrap">
                          {sub.fullName}
                        </td>
                        <td className="py-3 pr-4 text-[#4A4A4A] whitespace-nowrap">{sub.email}</td>
                        <td className="py-3 pr-4 whitespace-nowrap text-[#4A4A4A]">
                          {sub.importedLegacy
                            ? t('Migration site actuel', 'Legacy migration')
                            : sub.source}
                        </td>
                        <td className="py-3 pr-4 uppercase font-bold text-[#1E1E1E]">{sub.language}</td>
                        <td className="py-3 pr-4 text-[#4A4A4A]">
                          {sub.interests.join(' · ')}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(sub.id)}
                            aria-label={`${t('Supprimer', 'Remove')} ${sub.email}`}
                            className="inline-flex items-center gap-1 text-[#E63928] hover:text-[#1E1E1E] bg-transparent border-0 p-1 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default NewsletterSection;
