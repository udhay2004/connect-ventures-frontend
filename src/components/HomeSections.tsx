import { GapIllustration } from './GapIllustration';
import React from 'react';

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
          <div className="pk-grid pk-4">
            {SILOS.map(([t, d, to]) => (
              <article className="pk-card" key={to}>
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
          <ol className="pk-steps">
            {STEPS.map(([t, d]) => <li key={t}><b>{t}</b>{d}</li>)}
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
  return (
    <div className="pk">
      <section className="pk-sec pk-alt">
        <div className="pk-wrap">
          <h2>Foreign business looking for a partner in India?</h2>
          <p>We work in both directions. Through entryIndia.com, we match foreign companies with Indian manufacturers, distributors and joint-venture partners, and Indian businesses with partners abroad.</p>
          <a className="pk-go" href="/find-partners/india">Find partners in India →</a>
        </div>
      </section>
      <section className="pk-sec">
        <div className="pk-wrap">
          <h2>Trusted by Indian businesses in 50+ countries</h2>
          <div className="pk-stats">
            {STATS.map(([n, l]) => <div key={n}><b>{n}</b><span>{l}</span></div>)}
          </div>
          <p>Market guides: <a className="pk-go" href="/countries/usa">USA</a> · <a className="pk-go" href="/countries/uk">UK</a> · <a className="pk-go" href="/countries/uae">UAE</a> · <a className="pk-go" href="/countries">All countries</a>. Free tools: <a className="pk-go" href="/tools/readiness-scorecard">Readiness Scorecard</a> · <a className="pk-go" href="/tools/partner-vetting-checklist">Vetting Checklist</a></p>
          <p>Recognition: Most Promising Service Provider of the Year 2025, BC Business Connect.</p>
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
