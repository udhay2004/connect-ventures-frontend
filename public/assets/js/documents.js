// Partner Vetting Checklist and Distributor Agreement Term Sheet (markup in
// seo/documents.ts). Entries stay in this browser; only contact details are sent.
(function () {
  var form = document.getElementById('docForm');
  if (!form) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var API = 'https://cvbackend-production-843a.up.railway.app/api/contact';
  var DOC = form.dataset.doc, KEY = form.dataset.key, checklist = !!$('.tl-tally', form);
  var fields = function () { return $$('input[name],textarea[name]', form).filter(function (e) { return !e.hasAttribute('data-cv-hp'); }); };
  var chosen = function (q) { return $('input:checked', q).value; };
  function tally() {
    if (!checklist) return null;
    var v = $$('.tl-q', form).map(chosen);
    var n = function (x) { return v.filter(function (y) { return y === x; }).length; };
    var t = { ok: n('ok'), concern: n('concern'), left: n('') };
    Object.keys(t).forEach(function (k) { $('[data-' + k + ']', form).textContent = t[k]; });
    return t;
  }
  try {
    var d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d) {
      fields().forEach(function (e) { if (!(e.name in d)) return; if (e.type === 'radio') e.checked = e.value === d[e.name]; else e.value = d[e.name]; });
      $$('.tl-q', form).forEach(function (q) { if (!$('input:checked', q)) $('input', q).checked = true; });
      $('[data-draft]', form).hidden = false;
    }
  } catch (e) { /* ignore a damaged draft */ }
  tally();
  function changed() {
    tally();
    try {
      var s = {};
      fields().forEach(function (e) { if (e.type === 'radio') { if (e.checked && e.value) s[e.name] = e.value; } else if (e.value) s[e.name] = e.value; });
      localStorage.setItem(KEY, JSON.stringify(s));
      $('[data-draft]', form).hidden = false;
    } catch (e) { /* private window: nothing saved */ }
  }
  form.addEventListener('input', changed);
  form.addEventListener('change', changed);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('[data-clear]', form).addEventListener('click', function () {
    try { localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ }
    form.reset(); tally(); $('[data-draft]', form).hidden = true;
    form.scrollIntoView({ block: 'start' });
  });

  // The printed copy is built as plain text so long answers are never cut off
  function build() {
    var c = document.getElementById('docCopy');
    c.textContent = '';
    var add = function (tag, text, cls) { var e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; c.appendChild(e); return e; };
    add('h1', DOC);
    add('p', 'Connect Ventures, www.theconnectventures.com. ' + new Date().toLocaleDateString('en-GB'));
    if (checklist) {
      var partner = form.elements.partner.value.trim(), country = form.elements.country.value.trim(), t = tally();
      if (partner || country) add('p', 'Partner: ' + [partner, country].filter(Boolean).join(', '));
      add('p', t.ok + ' of 40 verified, ' + t.concern + ' concerns, ' + t.left + ' not yet checked');
      $$('.tl-group', form).forEach(function (g) {
        add('h2', $('h2', g).textContent);
        var ul = document.createElement('ul');
        $$('.tl-q', g).forEach(function (q) {
          var v = chosen(q), li = document.createElement('li'), b = document.createElement('b');
          b.textContent = v === 'ok' ? 'Verified: ' : v === 'concern' ? 'CONCERN: ' : 'Not yet: ';
          li.appendChild(b); li.appendChild(document.createTextNode(q.dataset.label)); ul.appendChild(li);
        });
        c.appendChild(ul);
      });
      if (form.elements.notes.value.trim()) { add('h2', 'Notes'); add('p', form.elements.notes.value.trim(), 'tl-pre'); }
    } else {
      $$('.tl-term', form).forEach(function (s, i) {
        add('h2', (i + 1) + '. ' + s.dataset.title);
        var v = $('textarea', s).value.trim();
        add('p', v || 'To be agreed', v ? 'tl-pre' : 'tl-blank');
      });
      add('p', 'A commercial term sheet, not legal advice. ' + $('[data-note]').textContent);
    }
  }
  window.addEventListener('beforeprint', build);
  $('[data-print]').addEventListener('click', function () { build(); window.print(); });

  var gate = document.getElementById('docGate'), err = document.getElementById('docError'), btn = $('[type=submit]', gate);
  var fail = function (m) { err.textContent = m; err.hidden = !m; };
  gate.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    ['name', 'email', 'phone'].forEach(function (n) {
      var i = gate.elements.namedItem(n);
      var ok = i.value.trim() && (n === 'phone' ? i.value.replace(/\D/g, '').length >= 7 : i.validity.valid);
      i.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !bad) bad = i;
    });
    if (bad) { fail('Please enter your name, a valid email and a WhatsApp number.'); bad.focus(); return; }
    fail(''); btn.disabled = true; btn.textContent = 'Sending…';
    var v = function (n) { return gate.elements.namedItem(n).value.trim(); };
    fetch(API, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({
        name: v('name'), email: v('email'), phone: v('phone'), service: DOC,
        description: 'Requested the ' + DOC + ' PDF.' + (v('company') ? '\nCompany: ' + v('company') : ''),
      }, window.cvGuard(gate))),
    }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (x) { throw new Error(x.error || ''); });
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'lead_magnet_download', resource_name: DOC });
      gate.hidden = true; document.getElementById('docReady').hidden = false; $('[data-print]').focus();
    }).catch(function (x) {
      fail(x.message && x.message !== 'Failed to fetch' ? x.message : 'We could not send this. Your entries are still here: please try again, or write to partners@theconnectventures.com.');
    }).then(function () { btn.disabled = false; btn.textContent = 'Get the PDF'; });
  });
})();
