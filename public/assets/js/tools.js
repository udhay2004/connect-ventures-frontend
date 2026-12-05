// Partner Search Brief and Readiness Scorecard (markup in seo/tools.ts).
// Both post to /api/contact, so each result arrives in the CRM as an enquiry.
(function () {
  var API = 'https://cvbackend-production-843a.up.railway.app/api/contact';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function track(event, data) {
    if (window.cvTrack) window.cvTrack(event, Object.assign({ source_page: document.referrer ? document.referrer.split('?')[0] : 'direct' }, data));
  }
  function showError(el, msg) { el.textContent = msg; el.hidden = !msg; }
  function reveal(el) { el.hidden = false; var h = $('h2', el); if (h) h.focus(); el.scrollIntoView({ block: 'start' }); }
  // Returns the first invalid contact field, marking each
  function badContact(form) {
    var first = null;
    $$('[name=name],[name=email],[name=phone]', form).forEach(function (i) {
      var digits = i.value.replace(/\D/g, '').length;
      var ok = i.value.trim() && (i.name === 'phone' ? digits >= 7 : i.validity.valid);
      i.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !first) first = i;
    });
    return first;
  }
  function send(form, body) {
    var v = function (n) { return form.elements[n] ? form.elements[n].value.trim() : ''; };
    return fetch(API, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ name: v('name'), email: v('email'), phone: v('phone') }, body, window.cvGuard(form))),
    }).then(function (r) {
      if (r.ok) return;
      return r.json().catch(function () { return {}; }).then(function (e) { throw new Error(e.error || ''); });
    });
  }
  var FAIL = 'We could not send this. Your answers are still here: please try again, or write to partners@theconnectventures.com.';
  function busy(btn, on) {
    if (on) { btn.dataset.t = btn.textContent; btn.textContent = 'Sending…'; } else btn.textContent = btn.dataset.t;
    btn.disabled = on;
  }

  // ---------- Partner Search Brief ----------
  var brief = $('#briefForm');
  if (brief) {
    var KEY = 'cv-partner-brief', at = 0;
    var steps = $$('.tl-step', brief), next = $('[data-next]', brief), back = $('[data-back]', brief), go = $('[data-send]', brief), err = $('#briefError');
    var fields = function () { return $$('input[name],select[name],textarea[name]', brief).filter(function (e) { return !e.hasAttribute('data-cv-hp'); }); };
    var save = function () {
      try {
        var d = {};
        fields().forEach(function (e) { if (e.type === 'checkbox') { if (e.checked) (d[e.name] = d[e.name] || []).push(e.value); } else if (e.value) d[e.name] = e.value; });
        d._na = $$('[data-na]', brief).map(function (c) { return c.checked; });
        localStorage.setItem(KEY, JSON.stringify(d));
        $('[data-draft]', brief).hidden = false;
      } catch (e) { /* private window: no draft */ }
    };
    var na = function (c) { $$('[data-fields] input,[data-fields] select,[data-fields] textarea', c.closest('.tl-step')).forEach(function (e) { e.disabled = c.checked; }); };
    var show = function (i, focus) {
      at = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      var last = i === steps.length - 1;
      back.hidden = i === 0; next.hidden = last; go.hidden = !last;
      $('.tl-bar i', brief).style.width = ((i + 1) / steps.length * 100) + '%';
      $('#briefStep').textContent = 'Section ' + (i + 1) + ' of ' + steps.length + ': ' + steps[i].dataset.title;
      showError(err, '');
      if (focus) { $('h2', steps[i]).focus({ preventScroll: true }); brief.scrollIntoView({ block: 'start' }); }
    };
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d) {
        fields().forEach(function (e) { if (e.type === 'checkbox') e.checked = (d[e.name] || []).indexOf(e.value) >= 0; else if (d[e.name]) e.value = d[e.name]; });
        $$('[data-na]', brief).forEach(function (c, i) { c.checked = !!(d._na || [])[i]; });
        $('[data-draft]', brief).hidden = false;
      }
    } catch (e) { /* ignore a damaged draft */ }
    var q = new URLSearchParams(location.search), m = q.get('market'), t = q.get('type');
    if (m) {
      var want = { 'United States': 'USA', 'United Kingdom': 'UK', 'United Arab Emirates': 'UAE' }[m] || m;
      var sel = brief.elements.market;
      var hit = Array.prototype.find.call(sel.options, function (o) { return o.value === want || o.value.indexOf(want + ' ') === 0; });
      sel.value = hit ? hit.value : 'Other or several';
      if (!hit && !brief.elements.markets.value) brief.elements.markets.value = m;
    }
    if (t) $$('[name=ptype]', brief).forEach(function (c) { if (c.value.toLowerCase() === t.toLowerCase()) c.checked = true; });
    $$('[data-na]', brief).forEach(function (c) { na(c); c.addEventListener('change', function () { na(c); }); });
    brief.addEventListener('input', save); brief.addEventListener('change', save);
    next.addEventListener('click', function () { show(at + 1, true); });
    back.addEventListener('click', function () { show(at - 1, true); });
    // Enter in a text box moves on instead of sending a half-finished brief
    brief.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && at < steps.length - 1) { e.preventDefault(); show(at + 1, true); }
    });
    $('[data-clear]', brief).addEventListener('click', function () {
      try { localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ }
      brief.reset(); $$('[data-na]', brief).forEach(na); $('[data-draft]', brief).hidden = true; show(0, true);
    });
    $('.tl-progress', brief).hidden = false;
    show(0);

    var answers = function () {
      return steps.map(function (s) {
        var naBox = $('[data-na]', s), rows = [];
        if (naBox && naBox.checked) return { t: s.dataset.title, rows: [['', 'Not applicable']] };
        $$('.tl-f,.tl-checks,.tl-tick', s).forEach(function (f) {
          if (f.classList.contains('tl-checks')) {
            var c = $$('input:checked', f).map(function (i) { return i.value; }).join(', ');
            if (c) rows.push([$('legend', f).textContent, c]);
          } else if (f.classList.contains('tl-tick')) rows.push(['Willing to enter a paid mandate', $('input', f).checked ? 'Yes' : 'Not ticked']);
          else {
            var e = $('input,select,textarea', f);
            if (e.value.trim()) rows.push([$('label', f).textContent.replace(' *', ''), e.value.trim()]);
          }
        });
        return { t: s.dataset.title, rows: rows };
      });
    };
    brief.addEventListener('submit', function (e) {
      e.preventDefault();
      if (at < steps.length - 1) { show(at + 1, true); return; }
      var bad = badContact(brief);
      if (bad) { showError(err, 'Please enter your name, a valid email and a WhatsApp number.'); bad.focus(); return; }
      var a = answers(), el = brief.elements;
      var ptype = $$('[name=ptype]:checked', brief).filter(function (i) { return !i.disabled; }).map(function (i) { return i.value; }).join(', ');
      var market = el.market.disabled ? '' : el.market.value;
      var text = a.filter(function (s) { return s.rows.length; }).map(function (s) {
        return s.t.toUpperCase() + '\n' + s.rows.map(function (r) { return r[0] ? r[0] + ': ' + r[1] : r[1]; }).join('\n');
      }).join('\n\n');
      showError(err, ''); busy(go, true);
      send(brief, { targetMarket: market, service: 'Partner Search Brief', description: text }).then(function () {
        try { localStorage.removeItem(KEY); } catch (x) { /* nothing saved */ }
        track('lead_partner_brief', { country: market, partner_type: ptype });
        var done = $('#briefDone'), copy = $('#briefCopy');
        $('[data-name]', done).textContent = el.name.value.trim();
        a.forEach(function (s) {
          if (!s.rows.length) return;
          var h = document.createElement('h3'); h.textContent = s.t; copy.appendChild(h);
          var dl = document.createElement('dl');
          s.rows.forEach(function (r) {
            if (r[0]) { var dt = document.createElement('dt'); dt.textContent = r[0]; dl.appendChild(dt); }
            var dd = document.createElement('dd'); dd.textContent = r[1]; dl.appendChild(dd);
          });
          copy.appendChild(dl);
        });
        brief.hidden = true; reveal(done);
      }).catch(function (x) { showError(err, x.message && x.message !== 'Failed to fetch' ? x.message : FAIL); }).then(function () { busy(go, false); });
    });
    $('[data-print]').addEventListener('click', function () { window.print(); });
  }

  // ---------- Readiness Scorecard ----------
  // Weighted score per question (Yes 1, Partly 0.5, Not yet 0, times its weight), a percentage
  // overall and per C, then strengths, gaps, cross-answer insights, a 90-day plan and help.
  var score = $('#scoreForm');
  if (score) {
    var SD = JSON.parse($('#scoreData').textContent);
    var out = $('#scoreOut'), gate = $('#gateForm'), full = $('#scoreFull'), result = null, sent = false;
    var BANDS = [
      { min: 85, name: 'Ready to scale', next: 'You are ready to grow beyond a first partner: representation, a local warehouse, deals and funding are the next levers.', cta: 'See deals and capital', to: '/deals-capital' },
      { min: 70, name: 'Ready to search', next: 'Your groundwork is in place. A partner search, with a short consulting check on pricing and channel, will turn it into introductions.', cta: 'Start a partner search', to: '/tools/partner-search-brief' },
      { min: 40, name: 'Building readiness', next: 'Close the priority gaps above over the next 90 days, starting with strategy and pricing, then start the partner search.', cta: 'See how a market entry strategy works', to: '/go-to-market/market-entry-strategy' },
      { min: 0, name: 'Foundation stage', next: 'Start with C1 and C2: a market entry strategy and a coaching session with Dr. Anil Gupta, so that money spent abroad is spent on the right market.', cta: 'See how a market entry strategy works', to: '/go-to-market/market-entry-strategy' },
    ];
    var pct = function (got, max) { return max ? Math.round(got / max * 100) : 0; };
    var status = function (p) { return p >= 75 ? 'Strong' : p >= 50 ? 'On track' : 'Needs guidance'; };
    var cName = function (c) { return c.replace(/^C\d /, ''); };
    var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

    var analyse = function () {
      var a = [], qs = [], k = 0;
      SD.forEach(function (g) {
        g.qs.forEach(function (q) { k++; var v = Number($('[name=q' + k + ']:checked', score).value); a[k] = v; qs.push({ n: k, c: g.c, q: q, v: v, got: q.w * v / 2 }); });
      });
      var by = SD.map(function (g) {
        var mine = qs.filter(function (x) { return x.c === g.c; });
        var got = mine.reduce(function (s, x) { return s + x.got; }, 0), max = mine.reduce(function (s, x) { return s + x.q.w; }, 0);
        return { c: g.c, p: pct(got, max) };
      });
      var got = qs.reduce(function (s, x) { return s + x.got; }, 0), max = qs.reduce(function (s, x) { return s + x.q.w; }, 0), p = pct(got, max);
      var sorted = by.slice().sort(function (x, y) { return y.p - x.p; });
      var good = qs.filter(function (x) { return x.v === 2; }).sort(function (x, y) { return y.q.w - x.q.w; });
      var gaps = qs.filter(function (x) { return x.v < 2; }).sort(function (x, y) { return y.q.w * (2 - y.v) - x.q.w * (2 - x.v) || x.n - y.n; });
      var C = {}; by.forEach(function (b) { C[b.c.slice(0, 2)] = b.p; });
      var ins = [];
      if (a[3] < 2 && a[2] < 2) ins.push('Your budget and your market owner are not both in place. Missing either is the most common reason a market entry stalls, so settle these two first.');
      if (a[1] < 2 && (a[8] === 2 || a[7] === 2)) ins.push('You are lining up partners before the market is chosen on evidence. Confirm the market first, or months may go into partners in the wrong country.');
      if (a[4] < 2 && a[9] === 2) ins.push('You can send prices quickly but do not yet know your full landed cost. Check the price chain before quoting, or the first order may lose money.');
      if (a[5] < 2) ins.push('Import rules are not fully checked. A shipment held at customs can cost more than the order, so check them before samples go.');
      if (a[10] < 2 && (a[7] === 2 || a[8] === 2)) ins.push('Partner talks may start before your terms are set. Fill in the Distributor Term Sheet first, so exclusivity and targets are not given away in the first meeting.');
      if (a[13] < 2 && a[3] === 2) ins.push('You have a budget but not six months of runway. Phase the plan so that spending follows the first orders.');
      if (C.C1 >= 70 && C.C2 >= 70 && C.C3 < 60) ins.push('Your strategy and pricing work is done; the bottleneck is introductions. This is where a partner search pays off fastest.');
      if (C.C3 >= 70 && C.C4 < 50) ins.push('You can find partners, but signing and serving them is not ready yet. Agreements, logistics and payment terms decide whether a first order becomes a second.');
      if (p >= 85) ins.push('Few businesses score this high. The opportunity now is speed: more markets, local representation and funding.');
      return { a: a, by: by, p: p, best: sorted[0], worst: sorted[sorted.length - 1], good: good, gaps: gaps, ins: ins, band: BANDS.find(function (b) { return p >= b.min; }) };
    };

    score.addEventListener('submit', function (e) {
      e.preventDefault();
      var empty = $$('.tl-q', score).filter(function (f) { return !$('input:checked', f); });
      $$('.tl-q', score).forEach(function (f) { f.classList.toggle('tl-miss', empty.indexOf(f) >= 0); });
      if (empty.length) {
        showError($('#scoreError'), empty.length === 1 ? 'One question is unanswered.' : empty.length + ' questions are unanswered.');
        $('input', empty[0]).focus(); empty[0].scrollIntoView({ block: 'center' }); return;
      }
      showError($('#scoreError'), '');
      result = analyse();
      $('[data-pct]', out).textContent = result.p + '%';
      $('[data-pcttext]', out).textContent = result.p + '%';
      $('[data-reading]', out).textContent = result.band.name;
      $('.sc-g-fg', out).style.strokeDasharray = result.p + ' 100';
      $('[data-summary]', out).textContent = result.best.p === result.worst.p
        ? 'Your readiness is even across the 5Cs, at ' + result.best.p + '% in each.'
        : 'Your strongest area is ' + cName(result.best.c) + ' at ' + result.best.p + '%. Your biggest gap is ' + cName(result.worst.c) + ' at ' + result.worst.p + '%' + (result.gaps.length ? ', and ' + result.gaps.length + ' of 15 points need attention.' : '.');
      if (sent) fill();
      score.hidden = true; reveal(out);
      track('tool_complete', { tool_name: 'readiness_scorecard', score: result.p });
    });

    var fill = function () {
      var r = result, bars = $('[data-bars]', full); bars.textContent = '';
      r.by.forEach(function (b) {
        var dt = el('dt', null, b.c), dd = el('dd'), bar = el('span'), i = el('i'), st = el('em', 'sc-st sc-' + status(b.p).replace(/ /g, '-').toLowerCase(), status(b.p));
        i.style.width = Math.max(b.p, 2) + '%'; bar.appendChild(i); dd.append(bar, el('b', null, b.p + '%'), st); bars.append(dt, dd);
      });
      var ul = $('[data-insights]', full); ul.textContent = '';
      r.ins.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      $('[data-insightbox]', full).hidden = !r.ins.length;
      var good = $('[data-good]', full); good.textContent = '';
      if (r.good.length) r.good.slice(0, 5).forEach(function (x) { var li = el('li'); li.append(el('b', null, x.q.t + '. '), document.createTextNode(x.q.good)); good.appendChild(li); });
      else good.appendChild(el('li', null, 'No area is fully in place yet, which is normal before a first market entry. The plan below starts with the essentials.'));
      var gaps = $('[data-gaps]', full); gaps.textContent = '';
      if (r.gaps.length) r.gaps.slice(0, 6).forEach(function (x) {
        var li = el('li'); li.append(el('b', null, x.q.t), el('span', 'sc-tagw', x.v === 1 ? 'Partly in place' : 'Not yet started'), el('span', 'sc-tagw sc-c', x.c), el('p', null, x.q.gap)); gaps.appendChild(li);
      });
      else gaps.appendChild(el('li', null, 'Nothing major. Keep the plan, the budget and the partner pipeline under monthly review.'));
      var plan = $('[data-plan]', full); plan.textContent = '';
      var steps = r.gaps.slice(0, 3), when = ['Days 1 to 30', 'Days 31 to 60', 'Days 61 to 90'];
      if (!steps.length) steps = [{ q: { t: 'Add a second market', gap: 'Use what worked in the first market to shortlist the next one.' } }, { q: { t: 'Strengthen local presence', gap: 'A representative or a local warehouse shortens response and delivery times.' } }, { q: { t: 'Fund growth', gap: 'Consider co-investment or debt funding to grow faster than cash flow allows.' } }];
      steps.forEach(function (x, i) { var li = el('li'); li.append(el('span', 'sc-when', when[i]), el('b', null, x.q.t), el('p', null, x.q.gap)); plan.appendChild(li); });
      var help = $('[data-help]', full); help.textContent = '';
      var seen = {}, offers = [];
      r.gaps.forEach(function (x) { var h = x.q.help; if (!seen[h[1]]) { seen[h[1]] = { h: h, for: [] }; offers.push(seen[h[1]]); } seen[h[1]].for.push(x.q.t.toLowerCase()); });
      if (!offers.length) offers.push({ h: ['Deals and capital', '/deals-capital'], for: ['growth beyond a first market'] });
      offers.slice(0, 4).forEach(function (o) {
        var a = el('a', 'sc-offer'); a.href = o.h[1]; if (/^https?:/.test(o.h[1])) { a.target = '_blank'; a.rel = 'noopener'; }
        a.append(el('b', null, o.h[0] + ' →'), el('span', null, 'For your ' + o.for.slice(0, 3).join(', ') + '.')); help.appendChild(a);
      });
      $('[data-next]', full).textContent = r.band.next;
      var c = $('[data-cta]', full); c.textContent = r.band.cta; c.href = r.band.to;
    };

    gate.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = badContact(gate), ge = $('#gateError'), btn = $('[type=submit]', gate);
      if (bad) { showError(ge, 'Please enter your name, a valid email and a WhatsApp number.'); bad.focus(); return; }
      showError(ge, ''); busy(btn, true);
      var company = gate.elements.company.value.trim(), r = result;
      var lines = ['Readiness: ' + r.p + '% (' + r.band.name + ')', ''].concat(r.by.map(function (b) { return b.c + ': ' + b.p + '% (' + status(b.p) + ')'; }));
      if (r.gaps.length) lines = lines.concat(['', 'Priority gaps:'], r.gaps.slice(0, 6).map(function (x, i) { return (i + 1) + '. ' + x.q.t + ' (' + (x.v === 1 ? 'partly' : 'not yet') + ')'; }));
      if (r.ins.length) lines = lines.concat(['', 'Insights:'], r.ins.map(function (t) { return '- ' + t; }));
      if (company) lines.push('', 'Company: ' + company);
      send(gate, { service: 'Readiness Scorecard', description: lines.join('\n') }).then(function () {
        sent = true; track('lead_magnet_download', { resource_name: 'readiness_scorecard' });
        fill(); gate.hidden = true; full.hidden = false;
      }).catch(function (x) { showError(ge, x.message && x.message !== 'Failed to fetch' ? x.message : FAIL); }).then(function () { busy(btn, false); });
    });
    $('[data-again]', out).addEventListener('click', function () { out.hidden = true; score.hidden = false; score.scrollIntoView({ block: 'start' }); });
    $('[data-print]', full).addEventListener('click', function () { window.print(); });
  }

  // ---------- Export Market Selector ----------
  var sel = $('#selForm');
  if (sel) {
    var D = JSON.parse($('#selData').textContent), selOut = $('#selOut');
    var SHIPS = ['short', 'medium', 'long'];
    sel.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = sel.elements.cat.value, se = $('#selError');
      if (!c) { showError(se, 'Please choose your product category.'); sel.elements.cat.focus(); return; }
      showError(se, '');
      var pri = $$('[name=pri]:checked', sel).map(function (i) { return i.value; });
      var has = function (k) { return pri.indexOf(k) > -1; };
      var maxCat = Math.max.apply(null, D.markets.map(function (m) { return m.top[c] || 0; }));
      var maxTot = Math.max.apply(null, D.markets.map(function (m) { return m.total; }));
      var ranked = D.markets.map(function (m) {
        var s = 0, why = [], v = m.top[c] || 0;
        if (maxCat) s += 40 * v / maxCat;
        if (v) why.push(D.cat[c] + ' is one of India’s five largest exports here: US$ ' + v.toFixed(2) + ' billion in FY 2025-26.');
        else if (maxCat) why.push(D.cat[c] + ' is not among India’s five largest exports here, so demand needs checking.');
        if (has('size')) s += 15 * Math.sqrt(m.total / maxTot);
        why.push('India exported US$ ' + m.total.toFixed(2) + ' billion of goods here in FY 2025-26.');
        if (has('deal') && m.deal) s += 15;
        why.push(m.dealText);
        if (has('english') && m.english) s += 15;
        if (has('ship')) s += [15, 8, 0][m.ship];
        why.push((m.english ? 'English is the business language' : 'Business is mainly in German') + '; shipping from India is ' + SHIPS[m.ship] + '.');
        return { m: m, s: s, why: why };
      }).sort(function (a, b) { return b.s - a.s; });
      var top = ranked[0].s || 1;
      $('[data-note]', selOut).textContent = maxCat ? 'Ranked for ' + D.cat[c].toLowerCase() + (pri.length ? ', with your priorities.' : '. Tick priorities to refine the ranking.')
        : 'Published figures do not separate your category for these markets, so the ranking uses your priorities only.' + (pri.length ? '' : ' Tick at least one priority to rank them.');
      var list = $('.sel-list', selOut); list.innerHTML = '';
      ranked.forEach(function (r) {
        var li = document.createElement('li'), h = document.createElement('h3'), bar = document.createElement('div'), ul = document.createElement('ul');
        h.textContent = r.m.name;
        bar.className = 'sel-bar'; bar.innerHTML = '<i></i>'; bar.firstChild.style.width = Math.round(r.s / top * 100) + '%';
        r.why.forEach(function (w) { var x = document.createElement('li'); x.textContent = w; ul.appendChild(x); });
        var a = document.createElement('a'); a.className = 'pk-go';
        a.href = r.m.page || '/tools/partner-search-brief?market=' + encodeURIComponent(r.m.name);
        a.textContent = r.m.page ? 'Read the ' + r.m.name + ' guide →' : 'Start a partner search in ' + r.m.name + ' →';
        li.append(h, bar, ul, a); list.appendChild(li);
      });
      $('[data-brief]', selOut).href = '/tools/partner-search-brief?market=' + encodeURIComponent(ranked[0].m.name);
      track('tool_export_market_selector', { category: D.cat[c], top_market: ranked[0].m.name });
      reveal(selOut);
    });
  }
})();
