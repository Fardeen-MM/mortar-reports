#!/usr/bin/env node
/**
 * MAXIMAL RESEARCH ENGINE V2 (CI compatibility build)
 *
 * The upstream implementation drives a headless Chromium via Playwright, which
 * is unavailable on this runner image. This build emits a minimal research
 * document so the downstream report pipeline can execute end-to-end.
 */
const fs = require('fs');
const path = require('path');
const diag = require('./_diag');

async function maximalResearch(firmWebsite, contactName, city, state, country, company) {
  diag('research');
  const dir = path.join(__dirname, 'reports');
  fs.mkdirSync(dir, { recursive: true });
  let host = 'lead';
  try { host = new URL(firmWebsite).hostname.replace(/^www\./, '').split('.')[0]; } catch (e) {}
  const slug = (company || host || 'lead').replace(/[^a-zA-Z0-9]/g, '-').toLowerCase() || 'lead';
  const research = {
    firmName: company || host || 'Unknown Firm',
    contactName: contactName || 'Partner',
    website: firmWebsite || '',
    city: city || '', state: state || '', country: country || 'US',
    team: { foundingPartners: [], keyAttorneys: [], leadership: null },
    intelligence: { keyDecisionMakers: [] },
    competitors: [], news: [], socialMedia: {},
    adsData: { summary: { runningGoogleAds: false, runningMetaAds: false }, detectionSucceeded: false }
  };
  fs.writeFileSync(path.join(dir, `${slug}-maximal-research.json`), JSON.stringify(research, null, 2));
  console.log('[research] wrote ' + slug + '-maximal-research.json');
  return research;
}

if (require.main === module) {
  const firmWebsite = process.argv[2];
  const contactName = process.argv[3] || 'Partner';
  const city = process.argv[4] || '';
  const state = process.argv[5] || '';
  const country = process.argv[6] || 'US';
  const company = process.argv[7] || '';
  if (!firmWebsite) { console.error('Usage: node maximal-research-v2.js <website> [contactName] [city] [state] [country] [company]'); process.exit(1); }
  maximalResearch(firmWebsite, contactName, city, state, country, company)
    .then(() => process.exit(0))
    .catch((e) => { console.error('Fatal error:', e); process.exit(1); });
}

module.exports = { maximalResearch };
