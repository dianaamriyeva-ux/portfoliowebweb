/* ═══════════════════════════════════════════════
   NAVIGATION — clean URLs + contact link
   Loaded on every page, after main.js / project.js.

   Pages are linked without ".html" (about, project-ergoscan…);
   GitHub Pages serves the matching .html file for those.
   "home" and "works" are not real files: home.html and works.html
   just redirect to the home page, and this script keeps the address
   bar showing /home or /works.
═══════════════════════════════════════════════ */
(function () {
  const isHome = !!document.getElementById('works');

  /* change the visible URL without reloading (ignored on file:// previews) */
  function showUrl(path) {
    try { history.replaceState(null, '', path); } catch (e) {}
  }

  /* images above the target can load mid-scroll and push it down,
     so after the scroll settles, re-aim until it lands (max 3 tries) */
  function smoothTo(el, tries = 3) {
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    let timer;
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        window.removeEventListener('scroll', settle);
        const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        const off = el.getBoundingClientRect().top - margin;
        const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
        if (Math.abs(off) > 4 && !atBottom && tries > 1) smoothTo(el, tries - 1);
      }, 150);
    };
    window.addEventListener('scroll', settle);
  }

  /* ── tidy the address bar on load ── */
  const file = location.pathname.split('/').pop();
  if (isHome && location.hash === '#works') {
    /* jump to the section first, then drop the #works from the URL */
    const jump = () => {
      const top = document.getElementById('works').getBoundingClientRect().top + scrollY;
      window.scrollTo({ top, behavior: 'instant' });
      showUrl('works');
    };
    if (document.readyState === 'complete') jump();
    else window.addEventListener('load', jump, { once: true });
  } else if (isHome) {
    showUrl('home');
  } else if (file.endsWith('.html')) {
    showUrl(file.slice(0, -5) + location.hash);   /* about.html → about */
  }

  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href');

    /* in-page links (#contact, #beta…): scroll there, keep the URL clean */
    if (href && href.startsWith('#') && href.length > 1) {
      const target = document.getElementById(href.slice(1));
      if (target) { e.preventDefault(); smoothTo(target); }
      return;
    }

    /* already on the home page: scroll instead of reloading it */
    if (isHome && href === 'works') {
      e.preventDefault();
      smoothTo(document.getElementById('works'));
      showUrl('works');
    } else if (isHome && href === 'home') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showUrl('home');
    }
  });
})();
