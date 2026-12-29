import type {
  CmsAuthor,
  CmsLabLocation,
  CmsMagazineArticle,
  CmsNewsletterSubscriber,
  CmsCirclePost,
  MagazineFormat,
  NewsletterInterest,
  ContentLocale,
} from '../data/ifdSchema';

export function getAuthorById(authors: CmsAuthor[], authorId: string): CmsAuthor | undefined {
  return authors.find((a) => a.id === authorId);
}

export function getLabById(labs: CmsLabLocation[], labId?: string): CmsLabLocation | undefined {
  if (!labId) return undefined;
  return labs.find((l) => l.id === labId);
}

export function filterMagazineArticles(
  articles: CmsMagazineArticle[],
  options: { format?: MagazineFormat | 'all'; search?: string; locale?: ContentLocale }
): CmsMagazineArticle[] {
  const { format = 'all', search = '', locale = 'fr' } = options;
  const q = search.trim().toLowerCase();

  return articles.filter((art) => {
    if (format !== 'all' && art.format !== format) return false;
    if (!q) return true;
    const title = art.title[locale].toLowerCase();
    const deck = art.deck[locale].toLowerCase();
    const cat = art.categoryLabel[locale].toLowerCase();
    const tags = art.tags.join(' ').toLowerCase();
    return title.includes(q) || deck.includes(q) || cat.includes(q) || tags.includes(q);
  });
}

export function computePollPercentages(
  options: { id: string; initialVotes: number }[],
  extraVotesByOption: Record<string, number>
): { totalVotes: number; rows: { id: string; votes: number; percentage: number }[] } {
  const counts = options.map((opt) => ({
    id: opt.id,
    votes: opt.initialVotes + (Number(extraVotesByOption[opt.id]) || 0),
  }));
  const totalVotes = counts.reduce((sum, r) => sum + r.votes, 0);
  const rows = counts.map((r) => ({
    id: r.id,
    votes: r.votes,
    percentage: totalVotes > 0 ? Math.round((r.votes / totalVotes) * 100) : 0,
  }));
  return { totalVotes, rows };
}

export function filterCirclePosts(
  posts: CmsCirclePost[],
  options: { circleId?: string | 'all'; includeFlagged?: boolean; search?: string }
): CmsCirclePost[] {
  const { circleId = 'all', includeFlagged = false, search = '' } = options;
  const q = search.trim().toLowerCase();

  return posts.filter((post) => {
    if (!includeFlagged && post.moderationStatus === 'flagged') return false;
    if (circleId !== 'all' && post.circleId !== circleId) return false;
    if (!q) return true;
    return (
      post.title.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q) ||
      post.authorName.toLowerCase().includes(q) ||
      post.tags.join(' ').toLowerCase().includes(q)
    );
  });
}

export interface NewsletterValidationResult {
  valid: boolean;
  errorFr?: string;
  errorEn?: string;
  normalizedEmail?: string;
  sanitizedName?: string;
}

const VALID_INTERESTS: NewsletterInterest[] = ['magazine', 'events', 'academy', 'circles', 'atelier'];

export function sanitizePlainText(input: string, maxLen = 180): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function validateNewsletterInput(payload: {
  email?: unknown;
  fullName?: unknown;
  consentAccepted?: unknown;
  interests?: unknown;
}): NewsletterValidationResult {
  const rawEmail = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (!rawEmail || !emailRegex.test(rawEmail) || rawEmail.length > 254) {
    return {
      valid: false,
      errorFr: 'Veuillez saisir une adresse e-mail valide.',
      errorEn: 'Please enter a valid email address.',
    };
  }

  if (payload.consentAccepted !== true) {
    return {
      valid: false,
      errorFr: 'Veuillez accepter la politique de confidentialité pour vous inscrire.',
      errorEn: 'Please accept the privacy policy to subscribe.',
    };
  }

  const rawName = typeof payload.fullName === 'string' ? payload.fullName : '';
  const sanitizedName = sanitizePlainText(rawName, 100) || rawEmail.split('@')[0];

  return {
    valid: true,
    normalizedEmail: rawEmail,
    sanitizedName,
  };
}

export function normalizeNewsletterInterests(input: unknown): NewsletterInterest[] {
  if (!Array.isArray(input)) return ['magazine', 'events'];
  const filtered = input.filter(
    (item): item is NewsletterInterest => typeof item === 'string' && VALID_INTERESTS.includes(item as NewsletterInterest)
  );
  return filtered.length > 0 ? Array.from(new Set(filtered)) : ['magazine', 'events'];
}

/** Prevents CSV spreadsheet formula injection (=, +, -, @, \t, \r) */
export function escapeCsvCell(value: string): string {
  const clean = String(value ?? '').replace(/"/g, '""');
  const needsPrefix = /^[=+\-@\t\r]/.test(clean);
  return `"${needsPrefix ? "'" : ''}${clean}"`;
}

export function subscribersToCsv(subscribers: CmsNewsletterSubscriber[]): string {
  const headers = ['id', 'email', 'fullName', 'country', 'language', 'interests', 'source', 'status', 'importedLegacy', 'subscribedAt'];
  const rows = subscribers.map((s) =>
    [
      s.id,
      s.email,
      s.fullName,
      s.country || '',
      s.language,
      s.interests.join('|'),
      s.source,
      s.status,
      String(s.importedLegacy),
      s.subscribedAt,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
