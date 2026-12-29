/**
 * Normalized CMS & Relational Database Schema for Innovation Foundation for Democracy (IFD).
 * Designed for seamless migration into PostgreSQL (Drizzle/Prisma) or a Headless CMS
 * (Strapi / Directus / Sanity). Every entity uses stable string IDs and foreign keys.
 */

export type ContentLocale = 'fr' | 'en';

export interface LocalizedText {
  fr: string;
  en: string;
}

export type ModerationStatus = 'approved' | 'pending' | 'flagged' | 'archived';

export type MagazineFormat =
  | 'article'
  | 'analyse'
  | 'interview'
  | 'tribune'
  | 'dossier'
  | 'enquete';

export type ProgramType =
  | 'event'
  | 'formation'
  | 'conference'
  | 'call_for_applications'
  | 'seminar'
  | 'debate'
  | 'workshop';

export type LabLayer = 'headquarters' | 'lab' | 'corridor' | 'partner_hub';

export type NewsletterInterest = 'magazine' | 'events' | 'academy' | 'circles' | 'atelier';

/** Table: authors */
export interface CmsAuthor {
  id: string;
  slug: string;
  fullName: string;
  role: LocalizedText;
  organization: string;
  country: string;
  bio: LocalizedText;
  avatarUrl?: string;
  initials: string;
  isLeadership?: boolean;
}

/** Table: lab_locations */
export interface CmsLabLocation {
  id: string;
  slug: string;
  name: LocalizedText;
  city: string;
  country: string;
  region: LocalizedText;
  layer: LabLayer;
  hostOrganization: string;
  coordinatorName: string;
  description: LocalizedText;
  focusAreas: LocalizedText[];
  imageUrl?: string;
  /** Normalized SVG map coordinates on our custom Africa + Europe corridor viewBox (0..600, 0..640) */
  mapX: number;
  mapY: number;
  externalUrl?: string;
  initiativesCount: number;
}

/** Table: hero_slides */
export interface CmsHeroSlide {
  id: string;
  orderIndex: number;
  kicker: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  imageUrl: string;
  imageAlt: LocalizedText;
  primaryCtaLabel: LocalizedText;
  primaryCtaTarget: 'foundation' | 'platform' | 'magazine' | 'circles' | 'atelier' | 'programmation';
  secondaryCtaLabel: LocalizedText;
  secondaryCtaTarget: 'foundation' | 'platform' | 'magazine' | 'circles' | 'atelier' | 'programmation' | 'partners';
}

/** Table: mission_pillars */
export interface CmsMissionPillar {
  id: string;
  indexLabel: string;
  title: LocalizedText;
  description: LocalizedText;
  accentHex: string;
}

/** Table: impact_metrics */
export interface CmsImpactMetric {
  id: string;
  value: string;
  label: LocalizedText;
  context: LocalizedText;
  timeframe: string;
}

/** Table: foundation_timeline */
export interface CmsTimelineEvent {
  id: string;
  dateLabel: LocalizedText;
  isoDate: string;
  title: LocalizedText;
  description: LocalizedText;
}

/** Table: program_events */
export interface CmsProgramEvent {
  id: string;
  slug: string;
  type: ProgramType;
  typeLabel: LocalizedText;
  title: LocalizedText;
  location: string;
  dateLabel: LocalizedText;
  isoStartDate: string;
  excerpt: LocalizedText;
  imageUrl: string;
  labId?: string;
  externalUrl?: string;
  featured: boolean;
}

/** Table: magazine_poll_options */
export interface CmsPollOption {
  id: string;
  label: LocalizedText;
  initialVotes: number;
}

/** Table: magazine_articles */
export interface CmsMagazineArticle {
  id: string;
  slug: string;
  format: MagazineFormat;
  formatLabel: LocalizedText;
  categorySlug: string;
  categoryLabel: LocalizedText;
  title: LocalizedText;
  deck: LocalizedText;
  bodyParagraphs: LocalizedText[];
  pullQuote?: LocalizedText;
  /** Foreign key -> authors.id */
  authorId: string;
  /** Foreign key -> lab_locations.id */
  labId?: string;
  sourceLabel: string;
  publishedAt: string;
  readTimeMinutes: number;
  imageUrl: string;
  tags: string[];
  featuredRank?: 1 | 2 | 3;
  externalUrl?: string;
  /** Optional poll embedded in enquete articles */
  pollQuestion?: LocalizedText;
  pollOptions?: CmsPollOption[];
}

/** Table: atelier_tools */
export interface CmsAtelierTool {
  id: string;
  slug: string;
  category: 'cartography' | 'civic_lab' | 'digital_tool' | 'emerging_tech';
  categoryLabel: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  deliverableFormat: LocalizedText;
  statusLabel: LocalizedText;
  labId: string;
  imageUrl: string;
  highlights: LocalizedText[];
}

/** Table: community_circles */
export interface CmsCommunityCircle {
  id: string;
  slug: string;
  audience: 'youth' | 'women' | 'students' | 'activists' | 'diaspora';
  name: LocalizedText;
  description: LocalizedText;
  guidelines: LocalizedText;
  coordinatorAuthorId: string;
  memberCount: number;
  activeThreadsCount: number;
  accentHex: string;
  imageUrl: string;
}

/** Table: circle_members */
export interface CmsCircleMember {
  id: string;
  fullName: string;
  handle: string;
  role: LocalizedText;
  city: string;
  country: string;
  circleIds: string[];
  bio: LocalizedText;
  contributionsCount: number;
  initials: string;
  accentHex: string;
}

/** Table: circle_posts */
export interface CmsCirclePost {
  id: string;
  /** Foreign key -> community_circles.id */
  circleId: string;
  /** Foreign key -> circle_members.id (or guest label) */
  authorName: string;
  authorRole: string;
  authorCity: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  likes: number;
  repliesCount: number;
  moderationStatus: ModerationStatus;
  flagCount?: number;
}

/** Table: newsletter_subscribers */
export interface CmsNewsletterSubscriber {
  id: string;
  email: string;
  fullName: string;
  country?: string;
  language: ContentLocale;
  interests: NewsletterInterest[];
  consentAccepted: boolean;
  consentTimestamp: string;
  subscribedAt: string;
  source: 'landing_footer' | 'newsletter_section' | 'magazine' | 'legacy_migration';
  status: 'active' | 'unsubscribed';
  importedLegacy: boolean;
}

/** Full CMS relational export snapshot */
export interface IfdCmsSnapshot {
  schemaVersion: string;
  updatedAt: string;
  authors: CmsAuthor[];
  labs: CmsLabLocation[];
  heroSlides: CmsHeroSlide[];
  missions: CmsMissionPillar[];
  impactMetrics: CmsImpactMetric[];
  timeline: CmsTimelineEvent[];
  events: CmsProgramEvent[];
  articles: CmsMagazineArticle[];
  atelierTools: CmsAtelierTool[];
  circles: CmsCommunityCircle[];
  circleMembers: CmsCircleMember[];
  initialCirclePosts: CmsCirclePost[];
}
