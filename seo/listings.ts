// Approved marketplace listings and open projects, fetched when the site is built
// so each has its own crawlable page. Only the fields named here are published.
const API = process.env.LISTINGS_API || 'https://cvbackend-production-843a.up.railway.app/api';

export type Item = {
  kind: 'marketplace' | 'projects'; path: string; title: string; summary: string; details: string;
  industry: string; country: string; facts: [string, string][]; updated: string;
};
const DEAL: Record<string, string> = { acquisition: 'Acquisition', merger: 'Merger', franchise: 'Franchise', investment: 'Investment', 'asset-sale': 'Asset sale' };
const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

async function load(url: string, key: string): Promise<any[]> {
  // Two tries: a backend that has been idle can be slow to answer the first call
  for (let i = 0; i < 2; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const list = (await res.json())[key];
      if (!Array.isArray(list)) throw new Error('unexpected reply');
      return list.filter((x) => x && typeof x === 'object');
    } catch (err) {
      if (i) console.warn(`[listings] ${url}: ${(err as Error).message}. Building without these pages.`);
    }
  }
  return [];
}

export async function fetchItems(): Promise<Item[]> {
  const [listings, projects] = await Promise.all([load(`${API}/marketplace`, 'listings'), load(`${API}/projects?status=open`, 'projects')]);
  const out: Item[] = [];
  const add = (kind: Item['kind'], d: any, details: string, facts: [string, string][]) => {
    const slug = text(d?.slug), title = text(d?.title), summary = text(d?.summary);
    // slugs become file names: accept only the shape the backend generates
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*-?$/.test(slug) || slug.length > 120 || !title || !summary) {
      console.warn(`[listings] Skipped ${kind} "${title || slug}": no usable slug, title or summary.`);
      return;
    }
    const updated = new Date(d.updatedAt || d.createdAt);
    out.push({
      kind, path: `/${kind}/${slug}`, title, summary, details, industry: text(d.industry), country: text(d.country),
      facts: facts.filter(([, v]) => v), updated: isNaN(+updated) ? '' : updated.toISOString().slice(0, 10),
    });
  };
  for (const l of listings) if (!l.status || l.status === 'approved') add('marketplace', l, '', [
    ['Country', text(l.country)], ['Industry', text(l.industry)], ['Deal type', DEAL[text(l.dealType)] || text(l.dealType)],
    ['Asking price', text(l.askingPrice) || 'On request'], ['Annual revenue', text(l.revenue) || 'Undisclosed'],
    ['Year established', text(l.yearEstablished)], ['Employees', text(l.employees)]]);
  for (const p of projects) if (p.status === 'open') add('projects', p, text(p.details), [['Country', text(p.country)], ['Industry', text(p.industry)], ['Status', 'Open']]);
  console.log(`[listings] ${out.length} listing page${out.length === 1 ? '' : 's'} built.`);
  return out;
}

const clip = (s: string, n: number) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : `${t.slice(0, n - 1).replace(/\s+\S*$/, '')}…`;
};
export const itemMeta = (i: Item) => ({
  name: clip(i.title, 60),
  title: clip(i.title, 41) + (i.kind === 'marketplace' ? ' | CV Marketplace' : ' | CV Projects'),
  description: clip(i.summary, 155),
});

export function itemMain(i: Item, esc: (s: string) => string, crumbs: string) {
  const para = (s: string) => s.split(/\n{2,}/).map((x) => `<p>${esc(x).replace(/\n/g, '<br>')}</p>`).join('');
  const sale = i.kind === 'marketplace';
  return `<header class="pk-hero"><div class="pk-wrap">${crumbs}<h1>${esc(i.title)}</h1>
<div class="pk-btns"><a class="btn btn-primary btn-lg" href="/contact?ref=${encodeURIComponent(i.title)}&amp;kind=${sale ? 'listing' : 'project'}#leadForm">${sale ? 'Ask about this business' : 'Ask about this project'}</a><a class="btn btn-outline-white btn-lg" href="/${i.kind}">${sale ? 'All businesses' : 'All projects'}</a></div></div></header>
<section class="pk-sec" id="item" data-path="${i.path}"><div class="pk-wrap pk-two"><div><h2>Summary</h2>${para(i.summary)}${i.details ? `<h2>Full details</h2>${para(i.details)}` : ''}</div>
<div><h2>At a glance</h2><dl class="pk-glance">${i.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<p>${sale ? 'Connect Ventures facilitates introductions, due diligence and deal structuring for this listing.' : 'Reach out through Connect Ventures and our team will facilitate the introduction.'}</p></div></div></section>`;
}
// Shown on the index pages until the live list replaces it
export const itemCards = (items: Item[], esc: (s: string) => string) =>
  items.map((i) => `<article class="pk-card"><h2 class="pk-card-h"><a href="${i.path}">${esc(i.title)}</a></h2><p>${esc(clip(i.summary, 220))}</p><span>${esc([i.country, i.industry].filter(Boolean).join(' · '))}</span></article>`).join('');
