// The two interactive tools (Content Pack Part 10). Behaviour is in public/assets/js/tools.js.
// Both send to the existing /api/contact endpoint, so results arrive in the CRM as enquiries.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

type Field = { l: string; n: string; t?: 'area' | 'select' | 'checks' | 'url'; o?: string[]; ph?: string };
const COUNTRIES = ['USA', 'UK', 'UAE', 'Singapore', 'Canada', 'Germany', 'Australia', 'Kenya', 'India (for foreign companies)', 'Other or several'];
export const SECTIONS: { t: string; f: Field[] }[] = [
  { t: 'Your business', f: [
    { l: 'Business activity', n: 'activity' }, { l: 'Products or services', n: 'products', t: 'area' },
    { l: 'Years in operation', n: 'years', t: 'select', o: ['Less than 1', '1 to 3', '4 to 10', 'More than 10'] },
    { l: 'Annual turnover', n: 'turnover', t: 'select', o: ['Up to ₹1 crore', '₹1 crore to ₹10 crore', '₹10 crore to ₹50 crore', '₹50 crore to ₹250 crore', 'Above ₹250 crore', 'Prefer not to say'] },
    { l: 'Certifications held', n: 'certs' }, { l: 'Website', n: 'website', ph: 'www.example.com' }] },
  { t: 'Your product', f: [
    { l: 'Top three products, with HS codes if known', n: 'top3', t: 'area' }, { l: 'Unique advantages', n: 'usp', t: 'area' },
    { l: 'Price list and minimum order', n: 'moq' }, { l: 'Samples available', n: 'samples', t: 'select', o: ['Yes', 'No', 'On request'] }] },
  { t: 'The partner you seek', f: [
    { l: 'Type of partner', n: 'ptype', t: 'checks', o: ['Distributor', 'Buyer', 'Supplier', 'Agent', 'JV partner', 'Investor', 'Other'] },
    { l: 'Must-have attributes', n: 'must', t: 'area' }, { l: 'Must-not-have attributes', n: 'mustnot', t: 'area' },
    { l: 'Categories the partner should already carry', n: 'carried' }] },
  { t: 'Markets', f: [
    { l: 'Main target country', n: 'market', t: 'select', o: COUNTRIES }, { l: 'Other priority countries, in order', n: 'markets' },
    { l: 'Countries to avoid', n: 'avoid' }, { l: 'Existing presence or customers abroad', n: 'presence', t: 'area' }] },
  { t: 'What you can offer', f: [
    { l: 'Exclusivity', n: 'excl', t: 'select', o: ['Yes', 'No', 'For the right partner'] }, { l: 'Margin or commission', n: 'margin' },
    { l: 'Credit terms', n: 'credit' }, { l: 'Marketing support', n: 'mktg' }, { l: 'Training and after-sales', n: 'after' }] },
  { t: 'Why a partner should work with you', f: [
    { l: 'Three reasons, in your own words', n: 'why', t: 'area' }, { l: 'Export awards or references', n: 'refs', t: 'area' }] },
  { t: 'Timeline and budget', f: [
    { l: 'Target start date', n: 'start' }, { l: 'Budget for market-building', n: 'budget' },
    { l: 'Urgency', n: 'urgency', t: 'select', o: ['Immediately', 'Within 3 months', 'Within 6 months', 'Researching for later'] }] },
];
function field(f: Field) {
  const id = `b-${f.n}`;
  if (f.t === 'checks') return `<fieldset class="tl-checks"><legend>${esc(f.l)}</legend>${f.o!.map((o) => `<label><input type="checkbox" name="${f.n}" value="${esc(o)}"> ${esc(o)}</label>`).join('')}</fieldset>`;
  const input = f.t === 'area' ? `<textarea id="${id}" name="${f.n}" rows="3"></textarea>`
    : f.t === 'select' ? `<select id="${id}" name="${f.n}"><option value="">Select</option>${f.o!.map((o) => `<option>${esc(o)}</option>`).join('')}</select>`
    : `<input id="${id}" name="${f.n}" type="text"${f.ph ? ` placeholder="${f.ph}"` : ''}>`;
  return `<div class="tl-f${f.t === 'area' ? ' tl-wide' : ''}"><label for="${id}">${esc(f.l)}</label>${input}</div>`;
}
const contact = (p: string, company: boolean) => `<div class="tl-grid">
<div class="tl-f"><label for="${p}-name">Name *</label><input id="${p}-name" name="name" type="text" required autocomplete="name"></div>
<div class="tl-f"><label for="${p}-email">Email *</label><input id="${p}-email" name="email" type="email" required autocomplete="email"></div>
<div class="tl-f"><label for="${p}-phone">WhatsApp number, with country code *</label><input id="${p}-phone" name="phone" type="tel" required autocomplete="tel" placeholder="+91"></div>
${company ? `<div class="tl-f"><label for="${p}-company">Company</label><input id="${p}-company" name="company" type="text" autocomplete="organization"></div>` : ''}</div>`;
const privacy = '<p class="tl-note">Your details are used only to respond to your enquiry and are never sold.</p>';

export function briefMain(crumbs: string) {
  const n = SECTIONS.length + 1;
  return `<header class="pk-hero tl-hero"><div class="pk-wrap">${crumbs}<h1>Tell us who you need to meet. We will find them.</h1>
<p class="pk-lead">Complete this 15-minute brief and receive, within 48 hours, a written proposal with the search approach, timeline and mandate terms for your product and market.</p></div></header>
<section class="pk-sec"><div class="pk-wrap tl-narrow">
<form id="briefForm" novalidate>
<div class="tl-progress" hidden><div class="tl-bar"><i></i></div><p id="briefStep" aria-live="polite"></p></div>
${SECTIONS.map((s, i) => `<section class="tl-step" data-title="${esc(s.t)}"><div class="tl-head"><h2 tabindex="-1">${i + 1}. ${esc(s.t)}</h2><label class="tl-na"><input type="checkbox" data-na> Not applicable</label></div><div class="tl-grid" data-fields>${s.f.map(field).join('')}</div></section>`).join('\n')}
<section class="tl-step" data-title="Mandate and contact details"><div class="tl-head"><h2 tabindex="-1">${n}. Mandate and contact details</h2></div>
<label class="tl-tick"><input type="checkbox" name="mandate" value="Yes"> I am willing to enter a paid mandate: a small sign-up fee plus a success fee.</label>
<div class="tl-grid"><div class="tl-f"><label for="b-pref">Preferred communication</label><select id="b-pref" name="pref"><option>WhatsApp</option><option>Email</option><option>Call</option></select></div>
<div class="tl-f"><label for="b-lang">Preferred language</label><input id="b-lang" name="lang" type="text" placeholder="English"></div></div>
${contact('b', true)}${privacy}</section>
<p class="tl-error" id="briefError" role="alert" hidden></p>
<div class="tl-nav"><button type="button" class="tl-back" data-back hidden>Back</button><button type="button" class="pk-btn" data-next hidden>Continue</button><button type="submit" class="pk-btn" data-send>Start my partner search</button></div>
<p class="tl-note">Free to submit. No commitment until you approve the mandate in writing. <span data-draft hidden>Your answers are saved on this device until you submit. <button type="button" data-clear>Clear them</button></span></p>
</form>
<div id="briefDone" class="tl-done" hidden><h2 tabindex="-1">Thank you, <span data-name></span>.</h2>
<p>Your brief has reached the partner-search team. A senior specialist will reply on WhatsApp or by email within four business hours.</p>
<div class="tl-nav"><button type="button" class="pk-btn" data-print>Save a copy as PDF</button><a class="tl-back" href="/tools/readiness-scorecard">Take the 5-minute Readiness Scorecard</a></div>
<div id="briefCopy" class="tl-copy"></div></div>
</div></section>`;
}

const QUESTIONS: [string, string[]][] = [
  ['C1 Coaching', ['Have you chosen your first target market on evidence rather than instinct?', 'Is a named leader giving the market time every week?', 'Do you have a 12-month budget and a clear target (orders, revenue or partners)?']],
  ['C2 Consulting', ['Do you know your landed cost and the margin each partner in the chain needs?', 'Have you checked labelling, certification and import rules for your product?', "Are your packaging and website ready for the market's language and standards?"]],
  ['C3 Connecting', ['Do you have a written profile of the ideal distributor or buyer?', 'Do you already have at least five names of potential partners?', 'Can you send samples, a price list and terms to a partner within a week?']],
  ['C4 Collaborating', ['Do you have a draft distribution or agency agreement?', 'Do you know how goods will be shipped, cleared and stored?', 'Have you decided your payment terms and after-sales support?']],
  ['C5 Co-Creating', ['Could you fund six months of market-building without export revenue?', 'Have you considered whether a partner or investor should hold equity?', 'Are your financial records and IP ownership in order for an investor?']],
];
export function scorecardMain(crumbs: string) {
  let n = 0;
  return `<header class="pk-hero tl-hero"><div class="pk-wrap">${crumbs}<h1>Global Expansion Readiness Scorecard</h1>
<p class="pk-lead">Fifteen questions, three for each of the 5Cs. Answer them in about five minutes and see your score straight away.</p></div></header>
<section class="pk-sec"><div class="pk-wrap tl-narrow"><form id="scoreForm">
${QUESTIONS.map(([c, qs]) => `<section class="tl-group" data-c="${c}"><h2>${c}</h2>${qs.map((q) => { n++; return `<fieldset class="tl-q" id="q${n}"><legend>${n}. ${esc(q)}</legend><div class="tl-opts">${[['2', 'Yes'], ['1', 'Partly'], ['0', 'Not yet']].map(([v, t]) => `<label><input type="radio" name="q${n}" value="${v}"><span>${t}</span></label>`).join('')}</div></fieldset>`; }).join('')}</section>`).join('\n')}
<p class="tl-error" id="scoreError" role="alert" hidden></p><button type="submit" class="pk-btn">See my score</button>
</form>
<section id="scoreOut" class="tl-result" hidden><h2 tabindex="-1"><span data-total></span> out of 30: <span data-reading></span></h2>
<form id="gateForm" novalidate><p>Enter your details to see your score for each C and the recommended next step.</p>${contact('s', true)}${privacy}<p class="tl-error" id="gateError" role="alert" hidden></p><button type="submit" class="pk-btn">Show my full result</button></form>
<div id="scoreFull" hidden><h3>Your score by C</h3><dl class="tl-bars"></dl><h3>Recommended next step</h3><p data-next></p><div class="tl-nav"><a class="pk-btn" data-cta href="/contact#leadForm"></a><a class="tl-back" href="https://wa.me/919999981613?text=${encodeURIComponent('Hello, I have completed the Readiness Scorecard and would like to discuss my result.')}" target="_blank" rel="noopener">Discuss it on WhatsApp</a></div></div>
<button type="button" class="tl-again" data-again>Change my answers</button></section>
</div></section>`;
}

export function toolsMain(crumbs: string, h1: string) {
  const c = (to: string, t: string, d: string, go: string) => `<article class="pk-card"><h3><a href="${to}">${t}</a></h3><p>${d}</p><a class="pk-go" href="${to}">${go} →</a></article>`;
  return `<header class="pk-hero tl-hero"><div class="pk-wrap">${crumbs}<h1>${esc(h1)}</h1><p class="pk-lead">Choose a market, check whether your business is ready for it, tell us who you need to meet there, and vet a partner before you sign.</p></div></header>
<section class="pk-sec"><div class="pk-wrap"><h2>Choose where to start</h2><div class="pk-grid">
${c('/tools/readiness-scorecard', 'Readiness Scorecard', 'Fifteen questions on the 5Cs, scored instantly, with one recommended next step.', 'Check your readiness')}
${c('/tools/export-market-selector', 'Export Market Selector', 'Rank seven markets for your product on published export figures, trade agreements, language and shipping.', 'Choose a market')}
${c('/tools/partner-search-brief', 'Partner Search Brief', 'A 15-minute brief on your product, your market and the partner you want. Free to submit.', 'Start a partner search')}
${c('/tools/partner-vetting-checklist', 'Partner Vetting Checklist', 'Forty checks before you sign with a foreign partner. Mark each one and save the result as a PDF.', 'Vet a partner')}
${c('/tools/distributor-term-sheet', 'Distributor Term Sheet', 'The 15 points to settle with a distributor before the agreement is drafted.', 'Open the term sheet')}
</div></div></section>`;
}
