import { GapIllustration } from './GapIllustration';
import { AwardBadge, TwoWayIllustration } from './ProofArt';
import React, { useEffect, useRef, useState } from 'react';

// Adds .pk-in to the element when it scrolls into view (once); CSS in pack.css does the rest.
// Without JavaScript or with reduced motion the content simply shows.
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.add('pk-anim');
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('pk-in'); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
// Counts up from zero the first time it scrolls into view; shows the final figure otherwise.
function CountUp({ value }: { value: string }) {
  const target = Number(value.replace(/\D/g, '')), suffix = value.replace(/[\d,]/g, '');
  const ref = useRef<HTMLElement>(null), [n, setN] = useState(target);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1600); setN(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target]);
  return <b ref={ref}>{n.toLocaleString('en-IN')}{suffix}</b>;
}
const STAT_ICONS = [
  <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>,
  <><rect x="3.5" y="7.5" width="17" height="12" rx="2" /><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.5 12.5h17" /></>,
  <><path d="M3 9.5 12 5l9 4.5-9 4.5z" /><path d="M7 11.6v4.2c1.4 1.4 3 2.1 5 2.1s3.6-.7 5-2.1v-4.2M21 9.5v5" /></>,
];
const ICONS: Record<string, React.ReactNode> = {
  '/find-partners': <><circle cx="9" cy="8" r="3.2" /><circle cx="17" cy="9.5" r="2.6" /><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M14.5 14.6c.8-.4 1.6-.6 2.5-.6 2.2 0 3.9 1.5 4.4 4" /></>,
  '/market-presence': <><path d="M4 10h16l-1.5-4.5h-13z" /><path d="M5 10v9h14v-9M10 19v-5h4v5" /><path d="M4 10c0 1.4 1.1 2.4 2.7 2.4S9.3 11.4 9.3 10c0 1.4 1.2 2.4 2.7 2.4s2.7-1 2.7-2.4c0 1.4 1.1 2.4 2.6 2.4S20 11.4 20 10" /></>,
  '/go-to-market': <><circle cx="12" cy="12" r="8.5" /><path className="pk-needle" d="M14.8 9.2 13 13l-3.8 1.8L11 11z" /></>,
  '/deals-capital': <><path d="M4 19h16" /><path className="pk-bar1" d="M7 19v-5" /><path className="pk-bar2" d="M12 19v-9" /><path className="pk-bar3" d="M17 19V6" /><path d="m6 9 4.5-3.5 3 2L18 3.5" /></>,
};

// Home page sections from the approved Content Pack (Part 3). Keep the static
// fallback in index.html in step with this copy.
const SILOS = [
  ['Find partners', 'Distributors, buyers, suppliers, investors and joint-venture partners, screened before you meet them.', '/find-partners'],
  ['Build market presence', 'A commercial representative, a dealer, a master franchisee, a warehouse or an office, without opening a company first.', '/market-presence'],
  ['Plan your go-to-market', 'Market selection, pricing, channel design, localisation and one-to-one coaching with Dr. Anil Gupta.', '/go-to-market'],
  ['Do deals and raise capital', 'Buy or sell a business, form a joint venture, bring in investors or arrange debt funding through CV Capital.', '/deals-capital'],
];
const STEPS = [
  ['Brief', 'You tell us your product, margins, target market and the kind of partner you want. The Partner Search Brief takes about 15 minutes.'],
  ['Search and screen', 'We identify 50 to 200 candidates and narrow them to 10 to 30 prospects after checking registration, track record, references and fit.'],
  ['Introductions', 'A shortlist of qualified partners is introduced to you, each with a short briefing note. First introductions typically follow in six to twelve weeks.'],
  ['Meetings and negotiation', 'We arrange the meetings and support the commercial discussion, up to a signed agreement.'],
];
const STATS = [
  ['50+', 'countries'],
  ['1,100+', 'clients served by the Group'],
  ['8,000+', 'entrepreneurs coached by Dr. Anil Gupta'],
];

export function HomeOffer() {
  const cards = useReveal<HTMLDivElement>(), steps = useReveal<HTMLOListElement>();
  return (
    <div className="pk">
      <section className="pk-sec">
        <div className="pk-wrap pk-gap">
          <div>
            <h2>The company is registered. Now what?</h2>
          <p>Incorporation gives you the right to trade abroad. It does not give you a buyer, a distributor, a warehouse or a first order. Many Indian businesses stall at exactly this point: the entity exists, the website is live, and nobody in the market knows you yet.</p>
          <p>That is the gap Connect Ventures fills. We do the work of finding, checking and meeting the right people, so that your first conversations in a new market are with partners who are ready to deal.</p>
          </div>
          <GapIllustration />
        </div>
      </section>
      <section className="pk-sec pk-alt" id="services">
        <div className="pk-wrap">
          <h2>Four ways we help you win abroad</h2>
          <div className="pk-grid pk-4 pk-reveal" ref={cards}>
            {SILOS.map(([t, d, to], i) => (
              <article className="pk-card pk-lift" key={to} style={{ ['--i' as string]: i }}>
                <span className="pk-ico" aria-hidden="true"><svg viewBox="0 0 24 24">{ICONS[to]}</svg></span>
                <h3><a href={to}>{t}</a></h3>
                <p>{d}</p>
                <a className="pk-go" href={to}>Explore →</a>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="pk-sec">
        <div className="pk-wrap">
          <h2>How a partner search works</h2>
          <ol className="pk-steps pk-reveal" ref={steps}>
            {STEPS.map(([t, d], i) => <li key={t} style={{ ['--i' as string]: i }}><b>{t}</b>{d}</li>)}
          </ol>
          <h2>You pay mainly for results</h2>
          <p>Our partner-search engagements run on a written mandate: a small sign-up fee when the search begins, and the larger part of our fee only when you sign a partner we introduced. The amounts depend on the country, product and partner type, and are agreed in writing before work starts.</p>
          <a className="pk-btn" href="/tools/partner-search-brief">Start a partner search</a>
        </div>
      </section>
    </div>
  );
}

export function HomeProof() {
  const stats = useReveal<HTMLDivElement>(), more = useReveal<HTMLDivElement>();
  return (
    <div className="pk">
      <section className="pk-sec pk-alt">
        <div className="pk-wrap pk-gap pk-gap-r">
          <TwoWayIllustration />
          <div>
            <h2>Foreign business looking for a partner in India?</h2>
            <p>We work in both directions. Through entryIndia.com, we match foreign companies with Indian manufacturers, distributors and joint-venture partners, and Indian businesses with partners abroad.</p>
            <a className="pk-go" href="/find-partners/india">Find partners in India →</a>
          </div>
        </div>
      </section>
      <section className="pk-sec">
        <div className="pk-wrap">
          <h2>Trusted by Indian businesses in 50+ countries</h2>
          <div className="pk-stats pk-reveal" ref={stats}>
            {STATS.map(([n, l], i) => (
              <div className="pk-stat" key={n} style={{ ['--i' as string]: i }}>
                <span className="pk-ring" aria-hidden="true"><svg viewBox="0 0 56 56"><circle className="pk-ring-bg" cx="28" cy="28" r="25" /><circle className="pk-ring-fg" cx="28" cy="28" r="25" pathLength="100" /></svg><svg className="pk-ring-ico" viewBox="0 0 24 24">{STAT_ICONS[i]}</svg></span>
                <CountUp value={n} /><span>{l}</span>
              </div>
            ))}
          </div>
          <div className="pk-more pk-reveal" ref={more}>
            <div className="pk-chips" style={{ ['--i' as string]: 0 }}>
              <span className="pk-k">Market guides</span>
              <a href="/countries/usa">USA</a><a href="/countries/uk">UK</a><a href="/countries/uae">UAE</a><a href="/countries">All countries →</a>
              <span className="pk-k">Free tools</span>
              <a href="/tools/readiness-scorecard">Readiness Scorecard</a><a href="/tools/partner-vetting-checklist">Vetting Checklist</a><a href="/tools/export-market-selector">Export Market Selector</a>
            </div>
            <div className="pk-award" style={{ ['--i' as string]: 1 }}>
              <AwardBadge />
              <div><span className="pk-k">Recognition</span><p>Most Promising Service Provider of the Year 2025, BC Business Connect.</p></div>
            </div>
          </div>
        </div>
      </section>
      <section className="pk-handoff-sec">
        <div className="pk-wrap">
          <div className="pk-handoff">
            <div>
              <span className="pk-k">The legal side, handled by Comply Globally</span>
              <p>Company formation, tax, secretarial work, FEMA and payroll compliance are handled by our sister firm, so that nothing falls between two advisers.</p>
            </div>
            <a href="https://complyglobally.com/company-formation-management/?utm_source=cv&utm_medium=handoff&utm_campaign=home" target="_blank" rel="noopener" data-handoff>Company formation and compliance by Comply Globally ↗</a>
          </div>
        </div>
      </section>
    </div>
  );
}
