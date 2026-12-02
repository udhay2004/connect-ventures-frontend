// Export Market Selector. Figures are India's goods exports in FY 2025-26, US$ billion,
// from the India Brand Equity Foundation country pages (checked December 2026).
// Scoring runs in public/assets/js/tools.js; the table below is also printed for crawlers and no-JS visitors.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const CATEGORIES: [string, string][] = [
  ['E', 'Engineering goods'], ['X', 'Electronic goods'], ['P', 'Drugs and pharmaceuticals'], ['G', 'Gems and jewellery'],
  ['T', 'Readymade garments and textiles'], ['C', 'Organic and inorganic chemicals'], ['O', 'Petroleum products'],
  ['F', 'Food and agricultural products'], ['Z', 'Something else, or several'],
];
type Market = { name: string; total: number; top: Record<string, number>; deal: boolean; dealText: string; english: boolean; ship: 0 | 1 | 2; page?: string; src: string; dealSrc?: string };
const IBEF = (s: string) => `https://www.ibef.org/indian-exports/india-${s}-trade`;
export const MARKETS: Market[] = [
  { name: 'USA', total: 87.31, top: { X: 24.41, E: 19.61, P: 9.47, G: 5.08, T: 4.83 }, deal: false, dealText: 'No trade agreement with India in force; talks are continuing.', english: true, ship: 2, page: '/countries/usa', src: IBEF('us') },
  { name: 'UAE', total: 37.35, top: { G: 8.68, E: 7.46, O: 5.63, X: 5.29, C: 1.29 }, deal: true, dealText: 'India–UAE CEPA, in force since 01/05/2022.', english: true, ship: 0, page: '/countries/uae', src: IBEF('uae') },
  { name: 'UK', total: 13.44, top: { E: 4.74, T: 1.5, X: 1.0, P: 0.9, G: 0.7 }, deal: true, dealText: 'UK–India trade agreement, in force since 15/07/2026.', english: true, ship: 1, page: '/countries/uk', src: IBEF('uk'), dealSrc: 'https://www.gov.uk/government/collections/uk-india-trade-deal' },
  { name: 'Singapore', total: 11.86, top: { E: 4.5, O: 4.44, C: 0.82, X: 0.63, G: 0.55 }, deal: true, dealText: 'India–Singapore CECA, in force since 2005. Singapore charges no import duty on most goods.', english: true, ship: 0, src: IBEF('singapore') },
  { name: 'Germany', total: 11.53, top: { E: 4.97, X: 1.0, T: 0.93, C: 0.91, P: 0.64 }, deal: false, dealText: 'No India–EU trade agreement in force at our last check.', english: false, ship: 1, src: IBEF('germany') },
  { name: 'Australia', total: 7.28, top: { O: 2.71, E: 1.57, P: 0.53, G: 0.37, T: 0.34 }, deal: true, dealText: 'India–Australia ECTA in force; Indian exports have had zero-duty access since 01/01/2026.', english: true, ship: 1, src: IBEF('australia') },
  { name: 'Canada', total: 4.67, top: { E: 1.39, P: 0.63, G: 0.38, C: 0.28, T: 0.24 }, deal: false, dealText: 'No trade agreement in force; a CEPA is under negotiation.', english: true, ship: 2, src: IBEF('canada') },
];
const SHIP = ['Short', 'Medium', 'Long'];
const PRIORITIES: [string, string][] = [
  ['size', 'A large existing market for Indian goods'], ['deal', 'A trade agreement with India in force'],
  ['english', 'English as the business language'], ['ship', 'Shorter shipping from India'],
];
const usd = (n: number) => `US$ ${n.toFixed(2)} bn`;

export function selectorMain(crumbs: string) {
  const cat = Object.fromEntries(CATEGORIES);
  const tops = (m: Market) => Object.entries(m.top).map(([k, v]) => `${cat[k]} ${v.toFixed(2)}`).join('; ');
  return `<header class="pk-hero tl-hero"><div class="pk-wrap">${crumbs}<h1>Export Market Selector</h1>
<p class="pk-lead">Choose your product category and what matters most to you. The selector ranks seven markets on India's published export figures, trade agreements, language and shipping distance, and explains each result.</p></div></header>
<section class="pk-sec"><div class="pk-wrap tl-narrow"><form id="selForm">
<div class="tl-f"><label for="sel-cat">Your product category</label><select id="sel-cat" name="cat" required><option value="">Select</option>${CATEGORIES.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></div>
<fieldset class="tl-checks"><legend>What matters most to you? Choose any.</legend>${PRIORITIES.map(([k, l]) => `<label><input type="checkbox" name="pri" value="${k}"> ${esc(l)}</label>`).join('')}</fieldset>
<p class="tl-error" id="selError" role="alert" hidden></p><button type="submit" class="pk-btn">Rank the markets</button>
</form>
<section id="selOut" class="tl-result" hidden><h2 tabindex="-1">Your first view</h2><p data-note></p><ol class="sel-list"></ol>
<p class="tl-note">This is a first view from published figures, not advice. Duty depends on your exact tariff code and on meeting the agreement's rules of origin, so check both before you quote.</p>
<div class="tl-nav"><a class="pk-btn" href="/tools/partner-search-brief" data-brief>Start a partner search</a><a class="tl-back" href="/go-to-market/market-entry-strategy">Get a full market entry strategy</a></div></section>
<script type="application/json" id="selData">${JSON.stringify({ cat, markets: MARKETS.map(({ name, total, top, deal, dealText, english, ship, page }) => ({ name, total, top, deal, dealText, english, ship, page })) }).replace(/</g, '\\u003c')}</script>
</div></section>
<section class="pk-sec pk-alt"><div class="pk-wrap"><h2>The figures behind the ranking</h2>
<p class="pk-sub">India's goods exports in FY 2025-26, with the five largest categories in US$ billion.</p>
<div class="sel-table"><table><thead><tr><th scope="col">Market</th><th scope="col">India's exports</th><th scope="col">Five largest categories</th><th scope="col">Trade agreement</th><th scope="col">English</th><th scope="col">Shipping from India</th></tr></thead><tbody>
${MARKETS.map((m) => `<tr><th scope="row">${m.page ? `<a href="${m.page}">${m.name}</a>` : m.name}</th><td><a href="${m.src}" rel="noopener" target="_blank">${usd(m.total)}</a></td><td>${esc(tops(m))}</td><td>${m.dealSrc ? `<a href="${m.dealSrc}" rel="noopener" target="_blank">${esc(m.dealText)}</a>` : esc(m.dealText)}</td><td>${m.english ? 'Yes' : 'No'}</td><td>${SHIP[m.ship]}</td></tr>`).join('\n')}
</tbody></table></div>
<p class="tl-note">Sources: India Brand Equity Foundation country trade pages (linked from each figure) and GOV.UK. Shipping distance is a rough guide: short means the Gulf or South-East Asia, medium means Europe or Australia, long means North America. Kenya is not included because no comparable published figures were available.</p>
<h2>How the score works</h2>
<p>Up to 40 points come from how much of your category India already sells to the market, compared with the market that buys the most of it. Each priority you tick adds up to 15 points: market size, an agreement in force, English, and shorter shipping. Markets are then listed from the highest score.</p>
</div></section>`;
}
