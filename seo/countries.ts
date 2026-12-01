// Country pages. Wording from the Content Pack (Part 6); every figure and date carries its
// source and was read on the page cited on CHECKED. Review each January.
const CHECKED = '01/12/2026';
const esc = (s: string) => s.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
type Link = [label: string, url: string];
type Fair = [name: string, dates: string, place: string, sector: string, url: string];
export type Country = {
  path: string; name: string; inName: string; h1: string; summary: string;
  snapshot: { text: string; rows: [string, string][]; source: Link }; tariff: string; tariffLink: Link;
  buyers: [string, string][]; compare: [string, string, string, string, string][];
  find: string; hubs: string; fairs: Fair[]; notes: string[]; noteLinks: Link[]; extra?: { title: string; text: string; link: Link };
  faqs: [string, string][]; handoff: string; cg: string; cgLabel: string;
};
const ROUTES = (local: string): Country['compare'] => [
  ['Importer or distributor', 'Shared with the partner', 'Low', 'Moderate', 'Partner carries stock and credit risk'],
  ['Online marketplace', 'Shared with the marketplace', 'Medium: stock, fees and advertising', 'Fast once import is arranged', 'You carry stock and returns'],
  [local, 'Highest', 'Highest', 'Slowest', 'You carry stock, credit and staff costs'],
];
export const COUNTRIES: Country[] = [
  {
    path: '/countries/usa', name: 'USA', inName: 'the USA', h1: 'Selling in the USA: finding distributors, importers and partners',
    summary: 'The United States buys through layers: importers, distributors, wholesalers and retailers, increasingly alongside online marketplaces such as Amazon and Walmart. An Indian business can enter through any of these, but the right route depends on your product, your margin and how much stock and credit risk you can carry. We find and vet the partners for each route.',
    snapshot: {
      text: 'India exported goods worth US$ 87.31 billion to the USA in FY 2025-26. The five largest categories were:',
      rows: [['Electronic goods', '24.41'], ['Engineering goods', '19.61'], ['Drugs and pharmaceuticals', '9.47'], ['Gems and jewellery', '5.08'], ['Readymade garments, all textiles', '4.83']],
      source: ['India Brand Equity Foundation, India–US trade', 'https://www.ibef.org/indian-exports/india-us-trade'],
    },
    tariff: 'US duties on Indian goods changed more than once in 2026, and trade talks between the two countries are continuing. Check the rate for your HTS code on the day you quote, and agree with your buyer who carries a change.',
    tariffLink: ['US Harmonized Tariff Schedule', 'https://hts.usitc.gov'],
    buyers: [['Importer of record or importer-distributor', 'buys in its own name, holds stock, and resells to wholesalers and retailers'], ['Regional distributor', 'covers states or a region'], ['Specialty wholesaler', 'for example food, textiles or handicrafts'], ['Retailer or chain', 'direct buying for larger volumes'], ['Online marketplace', 'Amazon, Walmart and others; requires an importing arrangement'], ['Government and institutional buyers', 'through tenders']],
    compare: ROUTES('Own subsidiary'),
    find: 'We start from your brief and search by state, category and channel. We screen for legal registration, years in business, brands carried, financial standing and references, then introduce a shortlist. First introductions usually follow within six to twelve weeks.',
    hubs: 'Sea freight from India commonly enters through Los Angeles and Long Beach on the west coast, New York and New Jersey, and Savannah on the east coast, and Houston on the Gulf, each with warehousing close by. The right one depends on where your buyers are.',
    fairs: [
      ['Texworld NYC', '19–21/01/2027', 'New York', 'Textiles and apparel sourcing', 'https://www.texworldusa.com/'],
      ['Natural Products Expo West', '03–05/03/2027', 'Anaheim', 'Natural and organic products', 'https://www.expowest.com/en/home.html'],
      ['National Restaurant Association Show', '22–25/05/2027', 'Chicago', 'Food service', 'https://www.nationalrestaurantshow.com/'],
      ['Summer Fancy Food Show', '25–27/07/2027', 'New York', 'Specialty food', 'https://www.specialtyfood.com/fancy-food-shows/summer/'],
      ['FABTECH', '13–16/09/2027', 'Chicago', 'Metal forming and fabrication', 'https://www.fabtechexpo.com/'],
    ],
    notes: ['Labelling and unit rules vary by product category, for example FDA rules for food and cosmetics and CPSC rules for consumer goods.', 'Prices are expected in US dollars.', 'Amazon Brand Registry requires a USPTO trademark application or registration, which takes months, so start early.'],
    noteLinks: [['FDA food labelling', 'https://www.fda.gov/food/food-labeling-nutrition'], ['CPSC guidance for business', 'https://www.cpsc.gov/Business--Manufacturing'], ['USPTO trademarks', 'https://www.uspto.gov/trademarks']],
    faqs: [
      ['How do I find a distributor for my product in the USA?', 'Start with a written brief covering your product, margin structure, target channel and minimum order terms. A search then screens 50 to 200 candidate distributors down to 10 to 30 prospects, and a shortlist is introduced to you. First introductions usually take six to twelve weeks, depending on the category.'],
      ['Distributor, agent or own subsidiary: which suits a first entry into the USA?', 'A distributor buys and resells your goods, so it carries stock and credit risk but earns a larger margin. An agent only secures orders for a commission. A subsidiary gives full control but needs capital and people. Most Indian exporters begin with a distributor or agent and add a subsidiary once volumes justify it.'],
      ['How do I find a US warehouse for Amazon FBA stock?', 'We match warehouses to your volumes, product type, handling needs and marketplace requirements, covering bonded, 3PL and fulfilment facilities. You receive a comparison on cost, location and service levels. Importer of Record and customs documentation are handled by Comply Globally.'],
      ['How do I localise packaging and pricing for the USA?', 'Check three things first: mandatory label content, the price points of comparable local products, and the margin expected by the distributor and retailer. Work backwards from the shelf price to your ex-works price to test viability before redesigning anything.'],
      ['Do I need a US company to sell on Amazon.com from India?', 'Not strictly, but a US entity helps with payouts, trademarks and avoiding per-shipment importer fees. On the commercial side, you need a trademark application to qualify for Amazon Brand Registry, a warehouse partner for fulfilment, and a landed-cost model that works at Amazon\'s fees.'],
    ],
    handoff: 'Need a US entity before you start selling? Our sister firm Comply Globally forms Wyoming LLCs from ₹35,000 and Delaware C-Corporations from ₹45,000, and handles annual compliance and the Indian filings that follow.',
    cg: '/expand-your-business-in-usa/', cgLabel: 'US company formation by Comply Globally',
  },
  {
    path: '/countries/uae', name: 'UAE', inName: 'the UAE', h1: 'Selling in the UAE: finding distributors, agents and partners',
    // The pack says a free-zone company cannot trade in the mainland without a local distributor. Dubai changed this in 2025.
    summary: 'The UAE is both a market and a re-export hub for the Gulf, Africa and South Asia. The route to market depends on where your entity sits and which licences it holds: many free-zone sellers reach the mainland through a local distributor or agent. We find the distributors, agents and warehouses that make your structure work.',
    snapshot: {
      text: 'India exported goods worth US$ 37.35 billion to the UAE in FY 2025-26. The five largest categories were:',
      rows: [['Gems and jewellery', '8.68'], ['Engineering goods', '7.46'], ['Petroleum products', '5.63'], ['Electronic goods', '5.29'], ['Organic and inorganic chemicals', '1.29']],
      source: ['India Brand Equity Foundation, India–UAE trade', 'https://www.ibef.org/indian-exports/india-uae-trade'],
    },
    tariff: 'The India–UAE Comprehensive Economic Partnership Agreement (CEPA) gives many Indian goods preferential access. Check your tariff line and its rule of origin before quoting a duty-free price.',
    tariffLink: ['India–UAE trade, IBEF', 'https://www.ibef.org/indian-exports/india-uae-trade'],
    buyers: [['Mainland distributors and importers', 'sell across the Emirates'], ['Free-zone trading houses', 're-export to the Gulf, Africa and South Asia'], ['Retail and hospitality groups', 'direct buying for larger volumes'], ['E-commerce platforms', 'for consumer products'], ['Government and semi-government buyers', 'through tenders']],
    compare: ROUTES('Own UAE entity'),
    extra: {
      title: 'Free zone or mainland: what changed in 2025',
      text: 'Dubai issued a resolution in March 2025 allowing free-zone establishments to work in the mainland of Dubai with the necessary licence or permit from the Department of Economy and Tourism. It applies to Dubai; other emirates set their own rules. A local distributor remains the simplest route for many exporters. Comply Globally advises on the licence.',
      link: ['Government of Dubai Media Office, 17/03/2025', 'https://www.mediaoffice.ae/en/news/2025/march/17-03/hamdan-bin-mohammed-issues-resolution'],
    },
    find: 'Brief, then a search by emirate, category and channel, screening and trade-licence verification, introductions, and meetings in Dubai or Abu Dhabi. First introductions usually follow within six to twelve weeks.',
    hubs: 'Jebel Ali Port and Free Zone and Dubai South in Dubai, and KEZAD in Abu Dhabi, offer free-zone and bonded warehousing suited to re-export. Dubai logistics and 3PL sourcing is covered under warehouse and 3PL sourcing.',
    fairs: [
      ['Intersec Global', '12–14/01/2027', 'Dubai', 'Security, safety and fire protection', 'https://www.intersecexpo.com/'],
      ['Gulfood', '15–19/03/2027', 'Dubai', 'Food and beverage', 'https://www.gulfood.com/'],
      ['ArabPlast', '24–26/03/2027', 'Dubai', 'Plastics and petrochemicals', 'https://www.arabplast.info/'],
      ['Beautyworld Dubai', '19–21/10/2027', 'Dubai', 'Beauty and personal care', 'https://beautyworld-middle-east.ae.messefrankfurt.com/dubai/en.html'],
      ['Automechanika Dubai', '09–11/11/2027', 'Dubai', 'Automotive aftermarket', 'https://automechanika-dubai.ae.messefrankfurt.com/dubai/en.html'],
    ],
    notes: ['Expect Arabic and English labelling, halal certification for relevant foods, and conformity marks for regulated goods. Confirm the standard for your product with the Ministry of Industry and Advanced Technology.', 'Business is relationship-first: allow for repeated meetings before commitment.'],
    noteLinks: [['Ministry of Industry and Advanced Technology', 'https://moiat.gov.ae/en']],
    faqs: [
      ['How do I find a distributor for my product in the UAE?', 'Start with a written brief covering your product, margin structure, target channel and minimum order terms. A search then screens 50 to 200 candidate distributors down to 10 to 30 prospects, and a shortlist is introduced to you. First introductions usually take six to twelve weeks, depending on the category.'],
      ['Distributor, agent or own company: which suits a first entry into the UAE?', 'A distributor buys and resells your goods, so it carries stock and credit risk but earns a larger margin. An agent only secures orders for a commission. Your own company gives full control but needs capital and people. Most Indian exporters begin with a distributor or agent.'],
      ['How do I find a 3PL warehouse in Dubai?', 'We match warehouses to your volumes, product type, handling needs and marketplace requirements, covering bonded, 3PL and fulfilment facilities. You receive a comparison on cost, location and service levels. Importer of Record and customs documentation are handled by Comply Globally.'],
      ['How do I localise packaging and pricing for the UAE?', 'Check three things first: mandatory label content and language, the price points of comparable local products, and the margin expected by the distributor and retailer. Work backwards from the shelf price to your ex-works price to test viability before redesigning anything.'],
      ['Can I appoint a local representative without opening a company?', 'Yes, for commercial purposes. A marketing representative or country manager can attend meetings, follow up leads and represent your brand without a local entity. Whether a statutory role is also required depends on local law, and our sister firm Comply Globally advises on that.'],
    ],
    handoff: 'Need a UAE entity first? Our sister firm Comply Globally sets up free-zone companies from ₹75,000 (RAKEZ) and advises on free-zone versus mainland structures.',
    cg: '/start-a-business-in-uae-from-india/', cgLabel: 'UAE company formation by Comply Globally',
  },
  {
    path: '/countries/uk', name: 'UK', inName: 'the UK', h1: 'Selling in the UK: finding distributors, importers and partners',
    summary: 'The United Kingdom buys through importers, distributors, wholesalers and large retail groups, with online marketplaces important for consumer goods. A trade agreement with India took effect in July 2026, which improves the position of many Indian products. We find and vet the importers, distributors and warehouses for your route.',
    snapshot: {
      text: 'India exported goods worth US$ 13.44 billion to the UK in FY 2025-26. The five largest categories were:',
      rows: [['Engineering goods', '4.74'], ['Readymade garments, all textiles', '1.50'], ['Electronic goods', '1.00'], ['Drugs and pharmaceuticals', '0.90'], ['Gems and jewellery', '0.70']],
      source: ['India Brand Equity Foundation, India–UK trade', 'https://www.ibef.org/indian-exports/india-uk-trade'],
    },
    tariff: 'The UK–India trade agreement entered into force on 15/07/2026. Goods must meet its rules of origin to claim the lower duty, so check your commodity code and origin before quoting.',
    tariffLink: ['UK–India Trade Deal, GOV.UK', 'https://www.gov.uk/government/collections/uk-india-trade-deal'],
    buyers: [['Importers and distributors', 'hold stock and supply shops, caterers and industry'], ['Specialist wholesalers', 'for example ethnic food, textiles, jewellery and giftware'], ['Retail groups', 'buy directly for larger volumes, often to their own specification'], ['Online marketplaces', 'need a UK importing arrangement and returns handling'], ['Manufacturers', 'buy components and castings to drawing'], ['Public bodies', 'through published tenders']],
    compare: ROUTES('Own UK company'),
    find: 'We start from your brief and search by region, category and channel. We screen for registration at Companies House, years in business, brands carried, financial standing and references, then introduce a shortlist. First introductions usually follow within six to twelve weeks.',
    hubs: 'Sea freight commonly enters through Felixstowe, Southampton and London Gateway. Many third-party warehouses are in the Midlands, within reach of most of the country.',
    fairs: [
      ['Source Fashion', '19–21/01/2027', 'London', 'Fashion sourcing', 'https://www.source-fashion.com/'],
      ['Spring Fair', '07–10/02/2027', 'Birmingham', 'Home, gift and fashion', 'https://www.springfair.com/'],
      ['IFE', '05–07/04/2027', 'London', 'Food and drink', 'https://www.ife.co.uk/'],
      ['Speciality & Fine Food Fair', '05–07/04/2027', 'London', 'Speciality food', 'https://www.specialityandfinefoodfairs.co.uk/'],
      ['Autumn Fair', '05–08/09/2027', 'Birmingham', 'Home and gift', 'https://www.autumnfair.com/'],
    ],
    notes: ['Labels are in English, with product-specific rules.', 'Northern Ireland follows some different goods rules from Great Britain; check both if you will sell there.', 'Prices are expected in pounds. Retailers often ask for audits and certificates before a first order.'],
    noteLinks: [['Food labelling, GOV.UK', 'https://www.gov.uk/guidance/food-labelling-giving-food-information-to-consumers'], ['Product safety, GOV.UK', 'https://www.gov.uk/guidance/product-safety-for-businesses-a-to-z-of-industry-guidance'], ['UK Trade Tariff', 'https://www.gov.uk/trade-tariff']],
    faqs: [
      ['How do I find a distributor for my product in the UK?', 'Start with a written brief covering your product, margin structure, target channel and minimum order terms. A search then screens 50 to 200 candidate distributors down to 10 to 30 prospects, and a shortlist is introduced to you. First introductions usually take six to twelve weeks, depending on the category.'],
      ['Distributor, agent or own company: which suits a first entry into the UK?', 'A distributor buys and resells your goods, so it carries stock and credit risk but earns a larger margin. An agent only secures orders for a commission. Your own company gives full control but needs capital and people. Most Indian exporters begin with a distributor or agent.'],
      ['How do I find a 3PL warehouse in the UK for Amazon FBA stock?', 'We match warehouses to your volumes, product type, handling needs and marketplace requirements, covering bonded, 3PL and fulfilment facilities. You receive a comparison on cost, location and service levels. Importer of Record and customs documentation are handled by Comply Globally.'],
      ['How do I localise packaging and pricing for the UK?', 'Check three things first: mandatory label content, the price points of comparable local products, and the margin expected by the distributor and retailer. Work backwards from the shelf price to your ex-works price to test viability before redesigning anything.'],
      ['Can I appoint a local representative without opening a company?', 'Yes, for commercial purposes. A marketing representative or country manager can attend meetings, follow up leads and represent your brand without a local entity. Whether a statutory role is also required depends on local law, and our sister firm Comply Globally advises on that.'],
    ],
    handoff: 'Need a UK company before you start selling? Comply Globally incorporates UK limited companies from ₹25,000 and manages Companies House and HMRC compliance.',
    cg: '/expand-your-business-in-the-uk/', cgLabel: 'UK company formation by Comply Globally',
  },
];

const a = ([label, url]: Link) => `<a class="pk-go" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
export const countryMain = (c: Country) => `
<section class="pk-sec"><div class="pk-wrap"><h2>Market snapshot</h2><p>${esc(c.snapshot.text)}</p>
<div class="pk-scroll"><table class="pk-table pk-fit"><thead><tr><th>Indian exports to ${esc(c.inName)}, FY 2025-26</th><th class="n">US$ billion</th></tr></thead><tbody>${c.snapshot.rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n">${v}</td></tr>`).join('')}</tbody></table></div>
<p class="pk-src">Source: ${a(c.snapshot.source)}. Read on ${CHECKED}.</p><h3 class="pk-h3">Tariff position</h3><p>${esc(c.tariff)} ${a(c.tariffLink)}</p></div></section>
<section class="pk-sec pk-alt"><div class="pk-wrap"><h2>Who buys from Indian suppliers in ${esc(c.inName)}</h2><ul class="pk-list">${c.buyers.map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(v)}</li>`).join('')}</ul>
<h3 class="pk-h3">The main routes compared</h3><div class="pk-scroll"><table class="pk-table"><thead><tr><th>Route</th><th>Control</th><th>Capital</th><th>Speed</th><th>Risk</th></tr></thead><tbody>${c.compare.map((r) => `<tr>${r.map((x, i) => (i ? `<td>${esc(x)}</td>` : `<th scope="row">${esc(x)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></div></section>
${c.extra ? `<section class="pk-sec"><div class="pk-wrap"><h2>${esc(c.extra.title)}</h2><p>${esc(c.extra.text)}</p><p class="pk-src">Source: ${a(c.extra.link)}</p></div></section>` : ''}
<section class="pk-sec"><div class="pk-wrap"><h2>How we find your partners in ${esc(c.inName)}</h2><p>${esc(c.find)}</p><p>${['<a class="pk-go" href="/find-partners/distributors">How a distributor search works</a>', '<a class="pk-go" href="/market-presence/local-representative">Appoint a local representative</a>', '<a class="pk-go" href="/market-presence/warehouse-3pl-sourcing">Warehouse and 3PL sourcing</a>'].join(' · ')}</p></div></section>
<section class="pk-sec pk-alt"><div class="pk-wrap"><h2>Warehouses, logistics and trade fairs</h2><p>${esc(c.hubs)}</p>
<div class="pk-scroll"><table class="pk-table"><thead><tr><th>Trade fair</th><th>Dates</th><th>City</th><th>Sector</th></tr></thead><tbody>${c.fairs.map(([n, d, p, s, u]) => `<tr><th scope="row"><a class="pk-go" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></th><td>${d}</td><td>${esc(p)}</td><td>${esc(s)}</td></tr>`).join('')}</tbody></table></div>
<p class="pk-src">Dates from the organisers' own sites, read on ${CHECKED}. Confirm before you book.</p></div></section>
<section class="pk-sec"><div class="pk-wrap"><h2>Localisation notes</h2><ul class="pk-list">${c.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul><p class="pk-src">${c.noteLinks.map(a).join(' · ')}</p></div></section>
<section class="pk-sec pk-alt"><div class="pk-wrap"><h2>Frequently asked questions</h2>${c.faqs.map(([q, x]) => `<div class="pk-qa"><h3>${esc(q)}</h3><p>${esc(x)}</p></div>`).join('')}</div></section>`;
