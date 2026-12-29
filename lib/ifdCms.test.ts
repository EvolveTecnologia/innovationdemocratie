import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getAuthorById,
  getLabById,
  filterMagazineArticles,
  computePollPercentages,
  filterCirclePosts,
  sanitizePlainText,
  validateNewsletterInput,
  normalizeNewsletterInterests,
  escapeCsvCell,
  subscribersToCsv,
} from './ifdCms';
import {
  IFD_AUTHORS,
  IFD_LABS,
  IFD_MAGAZINE_ARTICLES,
  IFD_INITIAL_CIRCLE_POSTS,
  IFD_LEGACY_NEWSLETTER_SAMPLE,
} from '../data/ifdContent';

describe('ifdCms pure helpers', () => {
  it('resolves authors and labs by foreign key id', () => {
    const author = getAuthorById(IFD_AUTHORS, 'auth-achille-mbembe');
    assert.ok(author);
    assert.equal(author?.slug, 'achille-mbembe');
    assert.equal(getAuthorById(IFD_AUTHORS, 'missing'), undefined);

    const lab = getLabById(IFD_LABS, 'lab-johannesburg');
    assert.ok(lab);
    assert.equal(lab?.city, 'Johannesburg');
    assert.equal(getLabById(IFD_LABS, undefined), undefined);
  });

  it('filters magazine articles by format and bilingual search', () => {
    const polls = filterMagazineArticles(IFD_MAGAZINE_ARTICLES, { format: 'enquete', locale: 'fr' });
    assert.equal(polls.length, 1);
    assert.equal(polls[0].id, 'art-enquete-priorites-2027');

    const hitsEn = filterMagazineArticles(IFD_MAGAZINE_ARTICLES, { search: 'holberg', locale: 'en' });
    assert.ok(hitsEn.length >= 1);
    assert.equal(hitsEn[0].id, 'art-politique-respiration');

    const empty = filterMagazineArticles(IFD_MAGAZINE_ARTICLES, { search: 'zzzz_no_match', locale: 'fr' });
    assert.equal(empty.length, 0);
  });

  it('computes poll vote totals and rounded percentages accurately', () => {
    const res = computePollPercentages(
      [
        { id: 'a', initialVotes: 10 },
        { id: 'b', initialVotes: 30 },
      ],
      { a: 10 }
    );
    assert.equal(res.totalVotes, 50);
    assert.deepEqual(res.rows, [
      { id: 'a', votes: 20, percentage: 40 },
      { id: 'b', votes: 30, percentage: 60 },
    ]);

    const zero = computePollPercentages([{ id: 'x', initialVotes: 0 }], {});
    assert.equal(zero.totalVotes, 0);
    assert.equal(zero.rows[0].percentage, 0);
  });

  it('filters out flagged posts unless explicitly requested', () => {
    const posts = [
      ...IFD_INITIAL_CIRCLE_POSTS,
      {
        ...IFD_INITIAL_CIRCLE_POSTS[0],
        id: 'post-flagged',
        title: 'Flagged thread',
        moderationStatus: 'flagged' as const,
      },
    ];
    const publicPosts = filterCirclePosts(posts, { circleId: 'all' });
    assert.equal(publicPosts.some((p) => p.id === 'post-flagged'), false);

    const modPosts = filterCirclePosts(posts, { circleId: 'all', includeFlagged: true });
    assert.equal(modPosts.some((p) => p.id === 'post-flagged'), true);

    const youthOnly = filterCirclePosts(posts, { circleId: 'circle-jeunes' });
    assert.ok(youthOnly.every((p) => p.circleId === 'circle-jeunes'));
  });

  it('sanitizes plain text and strips angle brackets and control chars', () => {
    assert.equal(sanitizePlainText('  <script>alert(1)</script> Hello\n\tWorld  '), 'scriptalert(1)/script Hello World');
  });

  it('validates newsletter subscriptions and normalizes interests', () => {
    assert.equal(validateNewsletterInput({ email: 'bad', consentAccepted: true }).valid, false);
    assert.equal(validateNewsletterInput({ email: 'user@example.org', consentAccepted: false }).valid, false);

    const ok = validateNewsletterInput({
      email: '  Aminata@Example.ORG ',
      fullName: 'Aminata Diop',
      consentAccepted: true,
    });
    assert.equal(ok.valid, true);
    assert.equal(ok.normalizedEmail, 'aminata@example.org');
    assert.equal(ok.sanitizedName, 'Aminata Diop');

    assert.deepEqual(normalizeNewsletterInterests(['magazine', 'unknown', 'magazine', 'atelier']), ['magazine', 'atelier']);
    assert.deepEqual(normalizeNewsletterInterests([]), ['magazine', 'events']);
  });

  it('neutralizes CSV formula injection in subscriber exports', () => {
    assert.equal(escapeCsvCell('=CMD|calc!A0'), `"'=CMD|calc!A0"`);
    assert.equal(escapeCsvCell('+1+1'), `"'+1+1"`);
    assert.equal(escapeCsvCell('Hello "IFD"'), `"Hello ""IFD"""`);

    const csv = subscribersToCsv(IFD_LEGACY_NEWSLETTER_SAMPLE);
    const lines = csv.split('\n');
    assert.equal(lines.length, IFD_LEGACY_NEWSLETTER_SAMPLE.length + 1);
    assert.ok(lines[0].includes('importedLegacy'));
    assert.ok(lines[1].includes('direction.recherche@ugb.sn'));
  });
});
