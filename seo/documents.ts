// Partner Vetting Checklist and Distributor Agreement Term Sheet (Content Pack 10.4 and 10.5).
// Behaviour is in public/assets/js/documents.js. What visitors enter stays on their device;
// only their contact details are sent, when they ask for the PDF.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const GROUPS: [string, string[]][] = [
  ['Identity and legal', ['Registration number verified in the official registry', 'Legal name matches trading name', 'Registered address verified', 'Directors and beneficial owners identified', 'Sanctions and watch-list screening']],
  ['Track record', ['Years trading', 'Brands and products carried', 'References from two current suppliers', 'Reasons earlier suppliers left', 'Evidence of sales in your category']],
  ['Financial standing', ['Latest financial statements', 'Credit report', 'Payment history with suppliers', 'Bank reference', 'Litigation and insolvency search']],
  ['Capability', ['Storage and warehouse capacity', 'Sales team size', 'Geographic coverage', 'Customer list in your category', 'After-sales ability']],
  ['Compliance', ['Licences needed to import and sell', 'Ability to handle product registration', 'Ethics and anti-bribery policy', 'Data protection', 'Certifications held']],
  ['Commercial fit', ['Territory proposed', 'Minimum purchase commitment', 'Margin expectation', 'Marketing plan', 'Competing lines carried']],
  ['Contract terms', ['Exclusivity and review period', 'Termination rights', 'Trademark registered in your name', 'Governing law and dispute resolution', 'Payment terms and security (letter of credit or advance)']],
  ['Relationship', ['Visit to premises', 'Video meeting with the decision-maker', 'Communication and cultural fit', 'Single point of contact', 'Trial order completed']],
];
// Headings are from the Content Pack; the prompts under them are working questions, not clauses
const TERMS: [string, string][] = [
  ['Parties and products', 'Who is contracting, and which products are covered?'],
  ['Territory', 'Which countries or regions? Are online sales into the territory included?'],
  ['Exclusivity and its conditions', 'Is it exclusive, and what must the distributor do to keep it?'],
  ['Term and renewal', 'How long does it run, and how is it renewed?'],
  ['Minimum purchase volumes', 'What is bought each quarter or year?'],
  ['Pricing and price changes', 'Which price list, currency and Incoterm? How much notice of a change?'],
  ['Payment terms and security', 'When is payment due, and is it secured by a letter of credit or advance?'],
  ['Marketing commitments', 'Who spends what, and who approves local materials?'],
  ['Intellectual property and trademarks', 'Who owns the marks, and how may they be used?'],
  ['Reporting and inventory visibility', 'What sales and stock figures are shared, and how often?'],
  ['Confidentiality', 'What is confidential, and for how long?'],
  ['Non-competition', 'Which competing lines may the distributor carry, if any?'],
  ['Termination and stock buy-back', 'How can each side end it, and what happens to unsold stock?'],
  ['Governing law and arbitration seat', 'Which law applies, and where are disputes heard?'],
  ['Review and performance triggers', 'When is performance reviewed, and what follows if targets are missed?'],
];

const gate = (what: string) => `<section class="tl-gate"><h2>Save it as a PDF</h2>
<form id="docGate" novalidate><p>Enter your details and your ${what} will open ready to save or print.</p><div class="tl-grid">
<div class="tl-f"><label for="d-name">Name *</label><input id="d-name" name="name" type="text" required autocomplete="name"></div>
<div class="tl-f"><label for="d-email">Email *</label><input id="d-email" name="email" type="email" required autocomplete="email"></div>
<div class="tl-f"><label for="d-phone">WhatsApp number, with country code *</label><input id="d-phone" name="phone" type="tel" required autocomplete="tel" placeholder="+91"></div>
<div class="tl-f"><label for="d-company">Company</label><input id="d-company" name="company" type="text" autocomplete="organization"></div></div>
<p class="tl-note">Your details are used only to respond to your enquiry and are never sold. What you enter in the ${what} is not sent to us.</p>
<p class="tl-error" id="docError" role="alert" hidden></p><button type="submit" class="pk-btn">Get the PDF</button></form>
<div id="docReady" hidden><p>Your ${what} is ready. Choose “Save as PDF” in the window that opens.</p><div class="tl-nav"><button type="button" class="pk-btn" data-print>Open it to save or print</button><a class="tl-back" href="/tools/partner-search-brief">Start a partner search</a></div></div></section>`;
const tail = '<p class="tl-note" data-draft hidden>Your entries are saved on this device only. <button type="button" data-clear>Clear them</button></p>';
const hero = (crumbs: string, h1: string, lead: string) => `<header class="pk-hero tl-hero"><div class="pk-wrap">${crumbs}<h1>${h1}</h1><p class="pk-lead">${lead}</p></div></header>`;

export function checklistMain(crumbs: string) {
  let n = 0;
  return `${hero(crumbs, 'Partner Vetting Checklist: 40 checks before you sign', 'Forty checks on identity, track record, finances, capability, compliance, commercial fit, contract terms and relationship. Mark each one as you go.')}
<section class="pk-sec"><div class="pk-wrap tl-narrow"><form id="docForm" data-doc="Partner Vetting Checklist" data-key="cv-vetting">
<div class="tl-grid"><div class="tl-f"><label for="k-partner">Partner being vetted</label><input id="k-partner" name="partner" type="text" autocomplete="off"></div><div class="tl-f"><label for="k-country">Country</label><input id="k-country" name="country" type="text" autocomplete="off"></div></div>
<p class="tl-tally" aria-live="polite"><b data-ok>0</b> of 40 verified, <b data-concern>0</b> concerns, <b data-left>40</b> not yet checked</p>
${GROUPS.map(([g, checks], i) => `<section class="tl-group" data-title="${g}"><h2>${'ABCDEFGH'[i]}. ${g}</h2>${checks.map((c) => { n++; return `<fieldset class="tl-q" data-label="${esc(c)}"><legend>${esc(c)}</legend><div class="tl-opts">${[['', 'Not yet'], ['ok', 'Verified'], ['concern', 'Concern']].map(([v, t]) => `<label><input type="radio" name="c${n}" value="${v}"${v ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset>`; }).join('')}</section>`).join('\n')}
<div class="tl-f tl-wide"><label for="k-notes">Notes</label><textarea id="k-notes" name="notes" rows="4"></textarea></div>
${tail}</form>${gate('checklist')}</div></section><div id="docCopy" class="tl-copy tl-print"></div>`;
}

export const TERM_NOTE = 'Have the final agreement reviewed by a lawyer qualified in the relevant jurisdiction; Comply Globally can coordinate this.';
export function termSheetMain(crumbs: string) {
  return `${hero(crumbs, 'Distributor Agreement Term Sheet', 'The 15 points to settle with a distributor before anyone drafts the agreement. Fill in what you have agreed and save it as a PDF.')}
<section class="pk-sec"><div class="pk-wrap tl-narrow"><p class="tl-legal"><strong>A commercial term sheet, not legal advice.</strong> <span data-note>${TERM_NOTE}</span></p>
<form id="docForm" data-doc="Distributor Agreement Term Sheet" data-key="cv-termsheet">
${TERMS.map(([t, q], i) => `<section class="tl-term" data-title="${esc(t)}"><h2><label for="t${i + 1}">${i + 1}. ${esc(t)}</label></h2><p id="t${i + 1}q">${esc(q)}</p><div class="tl-f"><textarea id="t${i + 1}" name="t${i + 1}" rows="3" aria-describedby="t${i + 1}q"></textarea></div></section>`).join('\n')}
${tail}</form>${gate('term sheet')}</div></section><div id="docCopy" class="tl-copy tl-print"></div>`;
}
