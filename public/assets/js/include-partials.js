async function includePartial(selector, url) {
  const el = document.querySelector(selector);
  if (!el || el.children.length) return;
  try {
    const res = await fetch(url);
    el.innerHTML = await res.text();
  } catch (err) {
    console.error('Failed to load partial:', url, err);
  }
}

const hamburgerOpenSVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
const hamburgerCloseSVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></svg>';

document.addEventListener('DOMContentLoaded', async () => {
  // The build writes the header and footer into each page (seo/build.ts); fetch only if it did not
  await includePartial('#site-header', '/partials/header.html');
  await includePartial('#site-footer', '/partials/footer.html');

  // Mark the current section's nav link active
  const here = window.location.pathname.replace(/\.html$/, '');
  document.querySelectorAll('.site-nav .nav-link[href^="/"]').forEach(link => {
    const to = link.getAttribute('href');
    if (here === to || here.startsWith(to + '/')) link.classList.add('active');
  });

  // Hamburger open/close + icon swap
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      hamburger.innerHTML = navLinks.classList.contains('open') ? hamburgerCloseSVG : hamburgerOpenSVG;
    });
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.innerHTML = hamburgerOpenSVG;
      });
    });
  }

  // Scroll-to-top button
  const scrollBtn = document.getElementById('scrollTopBtn');
  if (scrollBtn) {
    window.addEventListener('scroll', () => {
      scrollBtn.classList.toggle('visible', window.scrollY > 400);
    });
    scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
});
