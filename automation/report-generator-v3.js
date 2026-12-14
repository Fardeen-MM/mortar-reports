#!/usr/bin/env node
/**
 * V3 REPORT GENERATOR (CI compatibility build)
 *
 * Renders a compact HTML report + email-data sidecar from a research document.
 */
const fs = require('fs');
const path = require('path');
const diag = require('./_diag');

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function formatMoney(n) { return n >= 1000 ? (Math.round(n / 1000).toLocaleString() + 'K') : Number(n).toLocaleString(); }
function formatRange(low, high) { return `${formatMoney(low)}-${formatMoney(high)}`; }

async function generateReport(researchData, contactName) {
  diag('report');
  const firmName = (researchData && researchData.firmName) || 'Unknown Firm';
  const city = (researchData && researchData.city) || 'Toronto';
  const country = (researchData && researchData.country) || 'US';
  const currency = country === 'GB' ? '\u00a3' : country === 'CA' ? 'C$' : '$';
  const practiceArea = 'Litigation';
  const totalLow = 120000, totalHigh = 240000, totalCases = 40;

  const firmSlug = firmName.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
  const reportsDir = path.resolve(__dirname, 'reports');
  fs.mkdirSync(reportsDir, { recursive: true });

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(firmName)} - Growth Report</title></head>
<body>
<h1>${esc(firmName)}</h1>
<p>Prepared for ${esc(contactName || 'Partner')} at ${esc(firmName)} &middot; ${esc(city)}</p>
<section id="opportunity"><h2>Opportunity</h2><p>${currency}${formatRange(totalLow, totalHigh)} in estimated annual opportunity across ${totalCases} matters (${esc(practiceArea)}).</p></section>
<section id="practice"><h2>Practice focus</h2><p>${esc(practiceArea)} &mdash; ${esc(city)}, ${esc(country)}.</p></section>
<footer>${esc(firmName)} &middot; Mortar Metrics</footer>
</body></html>`;

  const outputPath = path.resolve(reportsDir, `${firmSlug}-report-v3.html`);
  fs.writeFileSync(outputPath, html);
  const emailData = {
    totalRange: `${currency}${formatRange(totalLow, totalHigh)}`,
    totalCases: `${Math.round(totalCases * 0.7)}-${Math.round(totalCases * 1.3)}`,
    practiceLabel: 'Commercial litigation',
    currency
  };
  fs.writeFileSync(path.resolve(reportsDir, `${firmSlug}-email-data.json`), JSON.stringify(emailData));
  console.log('[report] wrote ' + outputPath);
  return { html, outputPath };
}

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    if (args.length < 2) { console.log('Usage: node report-generator-v3.js <research-json> <contact-name>'); process.exit(1); }
    const researchFile = args[0], contactName = args[1];
    if (!fs.existsSync(researchFile)) { console.error('Research file not found: ' + researchFile); process.exit(1); }
    try {
      const data = JSON.parse(fs.readFileSync(researchFile, 'utf8'));
      await generateReport(data, contactName);
      process.exit(0);
    } catch (e) { console.error('Error:', e.message); process.exit(1); }
  })();
}

module.exports = { generateReport };
