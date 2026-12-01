// Content Pack 11.7 events. Pushed to dataLayer; they reach Google Analytics only
// when the site is built with GA_MEASUREMENT_ID set (seo/build.ts). No personal data.
(function () {
  window.dataLayer = window.dataLayer || [];
  var page = location.pathname.replace(/^\/|\/$/g, '') || 'home';
  function track(event, data) {
    if (window.gtag) window.gtag('event', event, data);
    else window.dataLayer.push(Object.assign({ event: event }, data));
  }
  window.cvTrack = track;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (/^https:\/\/(www\.)?complyglobally\.com/.test(a.href)) track('handoff_click_to_cg', { page_slug: page, destination_url: a.href.split('?')[0] });
    else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(a.href)) track('whatsapp_click', { page_slug: page });
  }, true);
})();
