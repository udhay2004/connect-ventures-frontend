// Site-wide SEO layer, run by vite.config.ts.
//  - generatePages(): writes the hub and service pages from seo/pack.json (copy
//    approved in the Content Pack). Outputs are git-ignored; edit pack.json instead.
//  - seoPlugin(): on every page, inlines the shared header and footer, sets the
//    metadata, and replaces old JSON-LD with one linked graph. Also emits sitemap.xml.
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { fetchItems, itemCards, itemMain, itemMeta, type Item } from './listings';
import { COUNTRIES, countryMain, type Country } from './countries';
import { checklistMain, TERM_NOTE, termSheetMain } from './documents';
import { briefMain, scorecardMain, toolsMain } from './tools';
import { selectorMain } from './selector';

const root = path.resolve(import.meta.dirname, '..');
const pack = JSON.parse(fs.readFileSync(path.join(root, 'seo/pack.json'), 'utf8'));
export const HOST = 'https://www.theconnectventures.com';
const CG = 'https://complyglobally.com';
const WA = 'https://wa.me/919999981613';

const esc = (s: string) => s.replace(/&(?!\w+;|#)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (p: string) => (p === '/' ? 'home' : p.slice(1).replace(/\//g, '-'));
const handoffUrl = (cgPath: string, page: string) => `${CG}${cgPath}?utm_source=cv&utm_medium=handoff&utm_campaign=${slug(page)}`;

// ---- Metadata for pages the Content Pack does not list, or lists at a URL we have not migrated to ----
type Meta = { name: string; title: string; description: string };
const extraMeta: Record<string, Meta> = {
  '/consulting': pack.meta['/5c-model/consulting'],
  '/marketplace': pack.meta['/deals-capital/marketplace'],
  '/coaching': { name: 'C1 Coaching', title: 'CEO Coaching for Global Growth | Connect Ventures', description: 'C1 Coaching prepares founders and leadership teams to choose a market, lead abroad and message investors, led by Dr. Anil Gupta.' },
  '/connecting': { name: 'C3 Connecting', title: 'Find, Vet & Meet Partners Abroad | C3 Connecting', description: 'C3 Connecting finds, vets and introduces distributors, buyers, suppliers, investors and government contacts in your target market.' },
  '/collaboration': { name: 'C4 Collaborating', title: 'Cross-Border Deals & Partnerships | C4 Collaborating', description: 'C4 Collaborating turns introductions into working partnerships: deals, commercial contracts, warehouses, representatives and sales partners.' },
  '/co-creation': { name: 'C5 Co-Creating', title: 'Joint Ventures & Co-Investment | C5 Co-Creating', description: 'C5 Co-Creating brings shared ownership and capital: co-investment, joint ventures, M&A and debt funding, offered selectively.' },
  '/projects': { name: 'Projects', title: 'Projects Seeking Partners & Investors | Connect Ventures', description: 'Live cross-border projects, reviewed before listing, open to qualified distributors, partners and investors.' },
  '/partners': { name: 'Become a Partner', title: 'Become a Partner | Connect Ventures', description: 'Join the Connect Ventures partner network. Tell us your markets and expertise and we will contact you when a mandate matches.' },
  '/tools/partner-search-brief': { name: 'Partner Search Brief', title: 'Partner Search Brief | Connect Ventures', description: 'Tell us your product, market and ideal partner in a 15-minute brief and receive a written proposal within 48 hours. Free to submit.' },
  '/tools/readiness-scorecard': { name: 'Readiness Scorecard', title: 'Global Expansion Readiness Scorecard | CV', description: 'Fifteen questions on the 5Cs. See in five minutes how ready your business is to sell abroad, with a recommended next step.' },
  '/tools/partner-vetting-checklist': { name: 'Partner Vetting Checklist', title: 'Partner Vetting Checklist: 40 Checks | Connect Ventures', description: 'Forty checks on identity, finances, capability, compliance and commercial fit before you sign with a foreign distributor or partner.' },
  '/tools/distributor-term-sheet': { name: 'Distributor Term Sheet', title: 'Distributor Agreement Term Sheet | Connect Ventures', description: 'The 15 commercial points to settle with an overseas distributor before drafting the agreement. Fill it in and save it as a PDF.' },
  '/tools/export-market-selector': { name: 'Export Market Selector', title: 'Export Market Selector for Indian Exporters | CV', description: "Rank seven export markets for your product on India's published export figures, trade agreements, language and shipping distance." },
  '/resources': { name: 'Resources', title: 'Trade Guides & Calculators | Connect Ventures', description: 'Country trade guides and export calculators for Indian businesses planning to sell abroad.' },
};
let items: Item[] = [];
const itemAt = (p: string) => items.find((i) => i.path === p);
const metaFor = (p: string): Meta | undefined => {
  const item = itemAt(p);
  return item ? itemMeta(item) : extraMeta[p] ?? pack.meta[p];
};
// Pages that exist today. /insights and the country pages join once they have content.
const PUBLIC = ['/', '/services', '/find-partners', '/market-presence', '/go-to-market', '/deals-capital',
  '/find-partners/distributors', '/find-partners/india', '/market-presence/local-representative',
  '/market-presence/warehouse-3pl-sourcing', '/go-to-market/market-entry-strategy', '/marketplace', '/projects',
  '/countries', ...COUNTRIES.map((c) => c.path), '/5c-model', '/coaching', '/consulting', '/connecting', '/collaboration', '/co-creation',
  '/tools', '/tools/partner-search-brief', '/tools/readiness-scorecard', '/tools/partner-vetting-checklist', '/tools/distributor-term-sheet', '/tools/export-market-selector', '/faq', '/about', '/dr-anil-gupta', '/contact', '/partners', '/resources'];
const PARENT: Record<string, string> = {
  '/coaching': '/5c-model', '/consulting': '/5c-model', '/connecting': '/5c-model', '/collaboration': '/5c-model',
  '/co-creation': '/5c-model', '/marketplace': '/deals-capital', '/projects': '/deals-capital', '/dr-anil-gupta': '/about',
};
const countryAt = (p: string) => COUNTRIES.find((c) => c.path === p);
const SHORT: Record<string, string> = {
  '/find-partners': 'Find Partners', '/market-presence': 'Market Presence', '/go-to-market': 'Go-to-Market',
  '/deals-capital': 'Deals and Capital', '/services': 'Services', '/countries': 'Countries', '/5c-model': 'The 5C Framework', '/tools': 'Tools',
};
const nameOf = (p: string) => countryAt(p)?.name ?? SHORT[p] ?? metaFor(p)?.name ?? p;
function trail(p: string): string[] {
  const out: string[] = [];
  let c: string | undefined = p;
  while (c && c !== '/') {
    out.unshift(c);
    const up: string = c.slice(0, c.lastIndexOf('/'));
    c = PARENT[c] ?? (up && metaFor(up) ? up : undefined);
  }
  return ['/', ...out];
}

// ---- Approved service copy. Clauses the pack marks [CONFIRM] or [INSERT] are held back ----
type Svc = { path: string; h1: string; Summary: string; FAQs: string[][]; [k: string]: any };
const noBrackets = (s: string) => s.replace(/ ?\[(?:CONFIRM|INSERT|DATA)[^\]]*\]/g, '');
function service(p: string): Svc | undefined {
  const s = pack.services.find((x: Svc) => x.path === p);
  return s && { ...s, 'Hand-off panel': noBrackets(s['Hand-off panel']) };
}
type Faq = { q: string; a: string; cat: string };
const faqItems: Faq[] = pack.faq;

// ---- Structured data ----
const ORG = `${HOST}/#org`, PERSON = `${HOST}/dr-anil-gupta#person`;
function graph(p: string) {
  const g: object[] = [
    {
      '@type': 'Organization', '@id': ORG, name: 'Connect Ventures (India)',
      alternateName: ['Connect Ventures', 'TheConnectVentures', 'Connect Ventures Group'],
      legalName: 'Connect Ventures Services Private Limited', url: `${HOST}/`, logo: `${HOST}/assets/logo.png`,
      description: 'Connect Ventures finds the distributors, buyers, representatives, warehouses and investors Indian businesses need to win abroad, and helps foreign businesses find partners in India.',
      identifier: { '@type': 'PropertyValue', propertyID: 'CIN', value: 'U69201DL2023PTC419127' },
      founder: { '@id': PERSON },
      parentOrganization: { '@type': 'Organization', name: 'Connect Ventures Inc.', address: 'Union City, California, USA' },
      subOrganization: [{ '@type': 'Organization', name: 'Comply Globally', url: `${CG}/` }, { '@type': 'Organization', name: 'Align Globe', url: 'https://alignglobe.com/' }, { '@type': 'Organization', name: 'Flying Advisors', url: 'https://flyingadvisors.com/' }, { '@type': 'Organization', name: 'CV Capital' }],
      address: { '@type': 'PostalAddress', streetAddress: 'B-5-A, Pole-72, Durga Park, Palam Village', addressLocality: 'New Delhi', postalCode: '110045', addressCountry: 'IN' },
      contactPoint: [
        { '@type': 'ContactPoint', contactType: 'sales', telephone: '+91-99999-81613', email: 'partners@theconnectventures.com', areaServed: 'Worldwide', availableLanguage: ['en', 'hi'] },
        { '@type': 'ContactPoint', contactType: 'sales', telephone: '+1-302-214-1717', areaServed: 'US' },
      ],
      areaServed: 'Worldwide',
      knowsAbout: ['market entry strategy', 'distributor search', 'B2B matchmaking', 'cross-border M&A', 'business localisation', 'export marketing'],
      award: 'Most Promising Service Provider of the Year 2025, BC Business Connect',
      sameAs: ['https://www.linkedin.com/company/connect-ventures-inc/'],
    },
    { '@type': 'Person', '@id': PERSON, name: 'Dr. Anil Gupta', jobTitle: 'Chairman, Connect Ventures Group', worksFor: { '@id': ORG }, url: `${HOST}/dr-anil-gupta`, image: `${HOST}/assets/team/anil-gupta.jpg` },
    { '@type': 'WebSite', '@id': `${HOST}/#website`, url: `${HOST}/`, name: 'Connect Ventures', publisher: { '@id': ORG }, inLanguage: 'en-IN' },
  ];
  if (p !== '/') g.push({
    '@type': 'BreadcrumbList',
    itemListElement: trail(p).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c === '/' ? 'Home' : nameOf(c), item: HOST + c })),
  });
  const listed = items.filter((i) => `/${i.kind}` === p);
  if (listed.length) g.push({
    '@type': 'ItemList',
    itemListElement: listed.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.title, url: HOST + i.path })),
  });
  const svc = service(p);
  if (svc) g.push({
    '@type': 'Service', '@id': `${HOST}${p}#service`, name: svc.h1, serviceType: nameOf(p), provider: { '@id': ORG },
    areaServed: 'Worldwide', description: svc.Summary, url: HOST + p,
  });
  const qa: { q: string; a: string }[] = p === '/faq' ? faqItems : countryAt(p) ? countryAt(p)!.faqs.map(([q, a]) => ({ q, a })) : svc ? svc.FAQs.map(([q, a]) => ({ q, a })) : [];
  if (qa.length) g.push({ '@type': 'FAQPage', mainEntity: qa.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
}

// ---- Page pieces ----
const HANDOFF: Record<string, [string, string]> = {
  '/find-partners/distributors': ['/ior-aor-eor/', 'Importer of Record services by Comply Globally'],
  '/market-presence/local-representative': ['/company-formation-management/', 'Statutory representation by Comply Globally'],
  '/market-presence/warehouse-3pl-sourcing': ['/customs-logistics/', 'Customs and import clearance by Comply Globally'],
  '/go-to-market/market-entry-strategy': ['/company-formation-management/', 'Company formation by Comply Globally'],
  '/collaboration': ['/ior-aor-eor/', 'Employer and Importer of Record by Comply Globally'],
};
const GENERIC = 'Entity formation, tax, secretarial and regulatory work is handled by our sister firm, Comply Globally.';
function handoffPanel(p: string, copy = GENERIC): string {
  const ct = countryAt(p);
  const [to, label] = ct ? [ct.cg, ct.cgLabel] : HANDOFF[p] ?? ['/company-formation-management/', 'Company formation and compliance by Comply Globally'];
  return `<section class="pk pk-handoff-sec"><div class="pk-wrap"><div class="pk-handoff">
<div><span class="pk-k">Legal and compliance side</span><p>${esc(copy)}</p></div>
<a href="${esc(handoffUrl(to, p))}" target="_blank" rel="noopener" data-handoff>${esc(label)} ↗</a></div></div></section>`;
}
const strip = '<ul class="pk-trust"><li>Mandate fee plus success fee</li><li>Response within 4 business hours</li><li>1,100+ clients served by the Group</li><li>50+ countries</li></ul>';
const crumbs = (p: string) => `<nav class="pk-crumbs" aria-label="Breadcrumb">${trail(p).map((c) => (c === p ? `<span aria-current="page">${esc(nameOf(c))}</span>` : `<a href="${c}">${c === '/' ? 'Home' : esc(nameOf(c))}</a>`)).join('<i>/</i>')}</nav>`;
function waText(p: string) {
  if (p === '/find-partners/distributors') return 'Hello, I would like to find distributors in [country] for [product]. Please let me know how to begin.';
  if (p === '/market-presence/warehouse-3pl-sourcing') return 'Hello, I am looking for a warehouse or 3PL partner in [country] for [product]. Monthly volume is about [quantity].';
  if (p === '/find-partners/india') return 'Hello, we are a [country] company looking for a [manufacturer / distributor / JV partner] in India for [product].';
  const ct = countryAt(p);
  if (ct) return `Hello, I would like to find distributors in ${ct.inName} for [product]. Please let me know how to begin.`;
  return 'Hello, I would like to discuss expanding my business abroad. My product is [product] and my target market is [country].';
}
// WhatsApp leaves the square brackets in for the visitor to fill in
const waLink = (p: string) => `${WA}?text=${encodeURIComponent(waText(p))}`;
// Where each call to action leads; anything else goes to the contact form
const BRIEF = '/tools/partner-search-brief', SCORE = '/tools/readiness-scorecard';
function ctaUrl(cta: string) {
  if (/readiness/i.test(cta)) return SCORE;
  const country = COUNTRIES.find((c) => cta.endsWith(` in ${c.inName}`));
  if (country) return `${BRIEF}?market=${country.name}`;
  if (/distributor search/i.test(cta)) return `${BRIEF}?type=Distributor`;
  if (/search in India/i.test(cta)) return `${BRIEF}?market=India`;
  if (/partner search/i.test(cta)) return BRIEF;
  if (/browse/i.test(cta)) return '/marketplace';
  return '/contact#leadForm';
}
const hero = (p: string, h1: string, lead: string, cta: string) => `<header class="pk-hero"><div class="pk-wrap">${crumbs(p)}<h1>${esc(h1)}</h1><p class="pk-lead">${esc(lead)}</p>
<div class="pk-btns"><a class="btn btn-primary btn-lg" href="${ctaUrl(cta)}">${esc(cta)}</a><a class="btn btn-outline-white btn-lg" href="${waLink(p)}" target="_blank" rel="noopener">WhatsApp us</a></div>${strip}</div></header>`;
const finalCta = `<section class="cta-banner"><div class="container"><h2 class="cta-title">Tell us where you want to go.</h2><p class="cta-desc">Share your product and your target market, and a Connect Ventures specialist will reply within four business hours with a realistic view of how to proceed.</p><div class="btn-group-center"><a href="${BRIEF}" class="btn btn-primary btn-lg">Start a partner search</a><a href="${waLink('/')}" class="btn btn-outline-white btn-lg" target="_blank" rel="noopener">WhatsApp us</a></div></div></section>`;
const shell = (main: string, tools: '' | 'tools' | 'documents' = '') => `<!DOCTYPE html>
<html lang="en-IN" class="notranslate"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" type="image/x-icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/assets/logo.png"><meta name="google" content="notranslate"><title></title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/global.css"><link rel="stylesheet" href="/assets/css/pack.css">${tools ? '<link rel="stylesheet" href="/assets/css/tools.css">' : ''}</head>
<body><div id="site-header"></div>
<main class="pk">${main}</main>
<div id="site-footer"></div>
<script src="/assets/js/include-partials.js" defer></script>${tools ? `<script src="/assets/js/form-guard.js" defer></script><script src="/assets/js/${tools}.js" defer></script>` : ''}<script type="module" src="/src/chatWidget.ts"></script></body></html>
`;
const cap = (x: string) => x[0].toUpperCase() + x.slice(1);
const sentences = (s: string) => s.replace(/\.$/, '').split(/;\s+/).map(cap);
const steps = (s: string) => s.replace(/\.$/, '').split(/\s*→\s*/).map(cap);
const list = (items: string[]) => `<ul class="pk-list">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;

type Child = { path: string; h1: string; summary: string; live: boolean };
function children(hub: string): Child[] {
  const own = pack.services.filter((s: Svc) => s.path.startsWith(`${hub}/`));
  const full: Child[] = own.map((s: Svc) => ({ path: s.path.endsWith('/marketplace') ? '/marketplace' : s.path, h1: s.h1, summary: s.Summary, live: true }));
  const rest: Child[] = pack.summaries.filter((s: Child) => s.path.startsWith(`${hub}/`)).map((s: Child) => {
    const live = s.path === '/deals-capital/projects';
    return { path: live ? '/projects' : s.path, h1: s.h1, summary: noBrackets(s.summary), live };
  });
  return [...full, ...rest];
}
const anchor = (c: Child) => c.path.split('/').pop();

function servicePage(s: Svc) {
  const hub = trail(s.path)[1];
  const related = children(hub).filter((c) => c.live && c.path !== s.path).slice(0, 2);
  const cta = s['Call to action'].split(/\s+\|\s+/)[0].replace(/ (?:for|in) \[country\]/, '');
  return shell(`${hero(s.path, s.h1, s.Summary, cta)}
<section class="pk-sec"><div class="pk-wrap pk-two"><div><h2>What you get</h2>${list(sentences(s['What you get']))}</div><div><h2>What we need from you</h2>${list(sentences(s['What we need from you']))}</div></div></section>
<section class="pk-sec pk-alt"><div class="pk-wrap"><h2>How it works</h2><ol class="pk-steps">${steps(s['How it works']).map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
<dl class="pk-facts"><div><dt>Typical timeline</dt><dd>${esc(s['Typical timeline'])}</dd></div><div><dt>How it is paid</dt><dd>${esc(s['How it is paid'])}</dd></div></dl></div></section>
<section class="pk-sec"><div class="pk-wrap"><h2>Questions founders ask</h2>${s.FAQs.map(([q, a]) => `<div class="pk-qa"><h3>${esc(q)}</h3><p>${esc(a).replace('Distributor Agreement Term Sheet', '<a class="pk-go" href="/tools/distributor-term-sheet">Distributor Agreement Term Sheet</a>').replace('the Export Market Selector', 'the <a class="pk-go" href="/tools/export-market-selector">Export Market Selector</a>')}</p></div>`).join('')}
<p class="pk-rel">Related: <a href="${hub}">${esc(nameOf(hub))}</a>${related.map((r) => ` · <a href="${r.path}">${esc(r.h1)}</a>`).join('')} · <a href="/countries">Countries we cover</a></p></div></section>
${handoffPanel(s.path, s['Hand-off panel'])}${finalCta}`);
}
// Services without a full page yet are described on their hub: no one-line thin pages.
const childCard = (c: Child) => `<article class="pk-card" id="${anchor(c)}"><h3>${c.live ? `<a href="${c.path}">${esc(c.h1)}</a>` : esc(c.h1)}</h3><p>${esc(c.summary)}</p><a class="pk-go" href="${c.live ? c.path : '/contact#leadForm'}">${c.live ? 'See how it works' : 'Ask about this service'} →</a></article>`;
const HUB_LABEL: Record<string, string> = {
  '/find-partners': 'What we find for you', '/market-presence': 'Ways to be present',
  '/go-to-market': 'What the plan covers', '/deals-capital': 'How we help with deals and capital',
};
const hubPage = (p: string) => {
  const h = pack.hubs[p];
  return shell(`${hero(p, h.h1, h.intro, h.cta)}<section class="pk-sec"><div class="pk-wrap"><h2>${HUB_LABEL[p]}</h2><div class="pk-grid">${children(p).map(childCard).join('')}</div></div></section>${handoffPanel(p)}${finalCta}`);
};
// [hub, id kept from the old services page so existing links still land, label, copy]
const SILOS: [string, string, string, string][] = [
  ['/find-partners', 'stakeholder-search', 'Find Partners', 'Distributors, buyers, suppliers, investors, joint-venture partners and government contacts.'],
  ['/market-presence', 'local-representation', 'Market Presence', 'Representatives, dealers, master franchisees, warehouses and offices.'],
  ['/go-to-market', 'globalization', 'Go-to-Market', 'Market selection, pricing, channel design, localisation, website and digital presence, coaching.'],
  ['/deals-capital', 'marketplace', 'Deals and Capital', 'Business marketplace, M&A, co-investment, due diligence, debt funding and recovery.'],
];
const servicesPage = () => shell(`${hero('/services', (pack.meta['/services'] as { h1: string }).h1, 'Once your company is registered, the real work begins: finding the people who will buy, sell, stock, represent and fund you. Connect Ventures does that work in four areas. For entity formation, tax and compliance, our sister firm Comply Globally takes over, and the two teams work as one.', 'Start a partner search')}
${SILOS.map(([p, id, t, d], i) => `<section class="pk-sec${i % 2 ? ' pk-alt' : ''}" id="${id}"><div class="pk-wrap"><h2><a href="${p}">${esc(t)}</a></h2><p class="pk-sub">${esc(d)}</p><ul class="pk-links">${children(p).map((c) => `<li><a href="${c.live ? c.path : `${p}#${anchor(c)}`}">${esc(c.h1)}</a></li>`).join('')}</ul></div></section>`).join('')}
${handoffPanel('/services', 'Need an entity, tax or compliance support? Comply Globally, our sister firm, handles company formation, tax, secretarial and regulatory compliance in 50+ countries.')}${finalCta}`);

const countryPage = (c: Country) => shell(`${hero(c.path, c.h1, c.summary, `Start a partner search in ${c.inName}`)}${countryMain(c)}${handoffPanel(c.path, c.handoff)}${finalCta}`);
const listingPage = (i: Item) => shell(itemMain(i, esc, crumbs(i.path)) + (i.kind === 'marketplace' ? handoffPanel(i.path) : '') + finalCta)
  .replace('<script src="/assets/js/include-partials.js" defer></script>', '<script src="/assets/js/include-partials.js" defer></script><script src="/assets/js/listing.js" defer></script>');

export async function generatePages(): Promise<string[]> {
  items = await fetchItems();
  const out: Record<string, string> = {
    'services.html': servicesPage(),
    'tools.html': shell(toolsMain(crumbs('/tools'), (pack.meta['/tools'] as { h1: string }).h1) + finalCta, 'tools'),
    'tools/partner-search-brief.html': shell(briefMain(crumbs(BRIEF)), 'tools'),
    'tools/readiness-scorecard.html': shell(scorecardMain(crumbs(SCORE)), 'tools'),
    'tools/export-market-selector.html': shell(selectorMain(crumbs('/tools/export-market-selector')) + finalCta, 'tools'),
    'tools/partner-vetting-checklist.html': shell(checklistMain(crumbs('/tools/partner-vetting-checklist')) + handoffPanel('/tools/partner-vetting-checklist') + finalCta, 'documents'),
    'tools/distributor-term-sheet.html': shell(termSheetMain(crumbs('/tools/distributor-term-sheet')) + handoffPanel('/tools/distributor-term-sheet', TERM_NOTE) + finalCta, 'documents'),
  };
  for (const c of COUNTRIES) out[`${c.path.slice(1)}.html`] = countryPage(c);
  for (const p of Object.keys(pack.hubs)) out[`${p.slice(1)}.html`] = hubPage(p);
  for (const s of pack.services) if (!s.path.endsWith('/marketplace')) out[`${s.path.slice(1)}.html`] = servicePage(service(s.path)!);
  // listings withdrawn since the last local build must not linger
  for (const d of ['marketplace', 'projects']) fs.rmSync(path.join(root, d), { recursive: true, force: true });
  const pages = Object.fromEntries(items.map((i) => [`${i.path.slice(1)}.html`, listingPage(i)]));
  for (const [f, body] of Object.entries({ ...out, ...pages })) {
    if (!(f in pages) && /\[(CONFIRM|INSERT|DATA)/.test(body)) throw new Error(`Unconfirmed placeholder left in ${f}`);
    const abs = path.join(root, f);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    if (!fs.existsSync(abs) || fs.readFileSync(abs, 'utf8') !== body) fs.writeFileSync(abs, body);
  }
  return [...Object.keys(out), ...Object.keys(pages)];
}

// ---- FAQ page: list, filter tabs and FAQPage schema all come from pack.json, so counts always match ----
const FAQ_CATS: [string, string][] = [['Fundamentals', 'fundamentals'], ['Fees', 'fees'], ['Partners', 'partners'], ['Presence', 'presence'], ['Go-to-market', 'gtm'], ['Deals', 'deals'], ['India', 'india'], ['Selling online', 'online'], ['Group', 'group']];
function faqMarkup() {
  const by = (c: string) => faqItems.filter((f) => f.cat === c);
  const missing = faqItems.filter((f) => !FAQ_CATS.some(([c]) => c === f.cat));
  if (missing.length) throw new Error(`FAQ category not listed: ${missing.map((f) => f.cat)}`);
  const tab = (id: string, t: string, n: number, on = '') => `<button class="filter-tab${on}" data-category="${id}">${t} <span class="filter-badge" id="badge-${id}">${n}</span></button>`;
  const cgLink = ` <a href="${esc(handoffUrl('/expand-your-business-in-usa/', '/faq'))}" target="_blank" rel="noopener" data-handoff>US company formation by Comply Globally</a>.`;
  return {
    tabs: tab('all', 'All Questions', faqItems.length, ' active') + FAQ_CATS.map(([c, id]) => tab(id, c, by(c).length)).join(''),
    list: FAQ_CATS.map(([c, id]) => `<div class="faq-category-section" data-category="${id}"><h2 class="faq-category-header">${c}</h2><div class="faq-container">${by(c).map((f, i) => `
<div class="faq-item" data-id="${id}-${i + 1}"><h3 class="faq-h3"><button class="faq-btn" aria-expanded="false"><span class="faq-q-text">${esc(f.q)}</span><span class="faq-icon-holder">+</span></button></h3><div class="faq-content-wrapper"><div class="faq-content"><p>${esc(f.a)}${c === 'Selling online' ? cgLink : ''}</p></div></div></div>`).join('')}</div></div>`).join('\n'),
  };
}

export function seoPlugin(): Plugin {
  const partial = (n: string) => fs.readFileSync(path.join(root, 'public/partials', n), 'utf8');
  return {
    name: 'cv-seo',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const p = ctx.path.replace(/index\.html$/, '').replace(/\.html$/, '') || '/';
        const m = metaFor(p);
        if (!m) return html;
        // tags below replace whatever the page carried
        html = html
          .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
          .replace(/\s*<meta\s+(?:name|property)="(?:description|keywords|robots|og:[a-z_]+|twitter:[a-z]+)"[^>]*>/g, '')
          .replace(/\s*<link\s+rel="canonical"[^>]*>/g, '')
          .replace('<html lang="en"', '<html lang="en-IN"');
        const url = HOST + p, t = esc(m.title), d = esc(m.description);
        const ogFile = `assets/og/${slug(p)}.jpg`;
        const og = `${HOST}/${fs.existsSync(path.join(root, 'public', ogFile)) ? ogFile : 'assets/og-cover.jpg'}`;
        const ga = process.env.GA_MEASUREMENT_ID || '';
        const gaTag = /^G-[A-Z0-9]+$/.test(ga) ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}',{linker:{domains:['theconnectventures.com','complyglobally.com']}});</script>` : '';
        const verify = process.env.GOOGLE_SITE_VERIFICATION || '';
        const verifyTag = /^[\w-]+$/.test(verify) ? `<meta name="google-site-verification" content="${verify}">` : '';
        const head = `<title>${t}</title>
<meta name="description" content="${d}"><meta name="robots" content="index, follow"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Connect Ventures"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${url}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${t}"><meta name="twitter:description" content="${d}"><meta name="twitter:image" content="${og}">
<script type="application/ld+json">${graph(p)}</script>
${verifyTag}${gaTag}<script src="/assets/js/analytics.js" defer></script>${html.includes('pack.css') ? '' : '\n<link rel="stylesheet" href="/assets/css/pack.css">'}`;
        html = html.replace(/<title>[\s\S]*?<\/title>/, () => head)
          .replace('<div id="site-header"></div>', () => `<div id="site-header">${partial('header.html')}</div>`)
          .replace('<div id="site-footer"></div>', () => `<div id="site-footer">${partial('footer.html')}</div>`)
          .replace('<!-- handoff -->', () => handoffPanel(p));
        for (const kind of ['marketplace', 'projects'] as const) {
          const own = p === `/${kind}` ? items.filter((i) => i.kind === kind) : [];
          html = html.replace(`<!-- listings:${kind} -->`, () => (own.length ? `<div class="pk pk-grid">${itemCards(own, esc)}</div>` : kind === 'projects' ? '<p class="pk-empty">There are no open projects at the moment. Post yours and our team will connect you with the right counterparts.</p>' : ''));
        }
        if (p === '/faq') {
          const f = faqMarkup();
          html = html.replace('<!-- faq:tabs -->', () => f.tabs).replace('<!-- faq:list -->', () => f.list);
        }
        // internal links use clean URLs: about.html -> /about, index.html#contact -> /contact#leadForm
        return html.replace(/href="\/?index\.html#contact"/g, 'href="/contact#leadForm"')
          .replace(/href="\/?index\.html"/g, 'href="/"')
          .replace(/href="\/?([a-z0-9-]+(?:\/[a-z0-9-]+)*)\.html(#[^"]*)?"/g, (_s, f, h) => `href="/${f}${h ?? ''}"`)
          .replace(/(href|src)="assets\//g, '$1="/assets/');
      },
    },
    generateBundle() {
      const day = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...PUBLIC.map((p) => [p, day]), ...items.map((i) => [i.path, i.updated || day])].map(([p, d]) => `  <url><loc>${HOST}${p}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n` });
    },
  };
}
