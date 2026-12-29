import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  OFFICIAL_PARTNERS,
  filterPartnersByCategory,
  countPartnersByCategory,
} from './partners';

test('contains all 16 official partners extracted from innovationdemocratie.org', () => {
  assert.equal(OFFICIAL_PARTNERS.length, 16);
  const ids = new Set(OFFICIAL_PARTNERS.map((p) => p.id));
  assert.equal(ids.size, 16, 'Partner IDs must be unique');
});

test('every partner logo file exists locally under public/', () => {
  for (const partner of OFFICIAL_PARTNERS) {
    assert.ok(partner.logo.startsWith('/partners/'), `Expected local logo path for ${partner.id}`);
    const fullPath = path.join(process.cwd(), 'public', partner.logo);
    assert.ok(fs.existsSync(fullPath), `Missing local logo file: ${fullPath}`);
    assert.ok(fs.statSync(fullPath).size > 500, `Logo file seems empty: ${fullPath}`);
  }
});

test('every partner has a valid HTTPS url', () => {
  for (const partner of OFFICIAL_PARTNERS) {
    assert.ok(partner.url.startsWith('https://'), `Invalid URL for ${partner.id}: ${partner.url}`);
  }
});

test('filterPartnersByCategory filters accurately', () => {
  assert.equal(filterPartnersByCategory(OFFICIAL_PARTNERS, 'all').length, 16);
  const financial = filterPartnersByCategory(OFFICIAL_PARTNERS, 'financial');
  assert.equal(financial.length, 1);
  assert.equal(financial[0].id, 'afd');
});

test('countPartnersByCategory sums to total', () => {
  const counts = countPartnersByCategory(OFFICIAL_PARTNERS);
  assert.equal(counts.all, 16);
  assert.equal(counts.lab + counts.academic + counts.financial + counts.network, 16);
});
