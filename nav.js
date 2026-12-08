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


/* ═══════════════════════════════════════════════
   PAGE LOADER — black screen with the logo's A turning in quarter steps
   Fades out when a page is ready, and fades back in before
   leaving for another page on the site. The home page keeps
   its own typing intro, so only the "leaving" fade runs there.
═══════════════════════════════════════════════ */
(function () {
  const HOLD = 800;   /* ms the A turns before fading out (shows a few positions) */
  const FADE = 600;   /* matches the CSS transition */
  let loader = document.getElementById('pageLoader');

  function hide() {
    if (!loader) return;
    loader.classList.add('is-hidden');
    setTimeout(() => loader.classList.add('is-gone'), FADE);
  }

  if (loader) {
    const start = performance.now();
    const ready = () => setTimeout(hide, Math.max(0, HOLD - (performance.now() - start)));
    if (document.readyState === 'complete') ready();
    else window.addEventListener('load', ready, { once: true });
    setTimeout(hide, 4000);   /* never block the page if something is slow */
  }

  /* coming back with the browser's back button: don't leave it black */
  window.addEventListener('pageshow', e => {
    if (e.persisted && loader) { loader.classList.add('is-hidden', 'is-gone'); }
  });

  /* fade to black before going to another page of the site */
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || a.target === '_blank' || a.hasAttribute('download')) return;
    if (/^(mailto:|tel:|https?:)/.test(href)) return;   /* external links open normally */

    e.preventDefault();
    if (!loader) {
      loader = document.createElement('div');
      loader.className = 'page-loader is-hidden';
      loader.innerHTML = '<span class="loader-a">A</span>';
      document.body.appendChild(loader);
      loader.getBoundingClientRect();   /* start from transparent */
    }
    loader.classList.remove('is-gone');
    requestAnimationFrame(() => loader.classList.remove('is-hidden'));
    setTimeout(() => { location.href = href; }, FADE);
  });
})();


/* ═══════════════════════════════════════════════
   PROJECT HEADER — stays put while the content slides over it,
   dimming and shrinking slightly as it gets covered.
═══════════════════════════════════════════════ */
(function () {
  const hero = document.querySelector('.project-hero');
  const body = document.querySelector('.project-body');
  if (!hero || !body || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* a header taller than the screen sticks once its bottom is in view */
  function setTop() {
    const nav = document.querySelector('nav');
    const navH = nav ? nav.offsetHeight : 80;
    hero.style.setProperty('--hero-top', Math.min(navH + 24, innerHeight - hero.offsetHeight) + 'px');
  }

  let ticking = false;
  function update() {
    ticking = false;
    const h = hero.offsetHeight;
    const covered = hero.getBoundingClientRect().bottom - body.getBoundingClientRect().top;
    const p = Math.min(Math.max(covered / h, 0), 1);
    hero.style.opacity = (1 - p * 0.85).toFixed(3);
    hero.style.transform = 'scale(' + (1 - p * 0.05).toFixed(4) + ')';
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  /* let the entrance animation finish before scroll takes over the transform */
  setTimeout(() => {
    hero.style.animation = 'none';
    setTop(); update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', () => { setTop(); update(); });
  }, 950);
  setTop();
})();


/* ── Blur behind the nav once the page is scrolled ── */
(function () {
  const nav = document.querySelector('nav');
  if (!nav) return;
  const set = () => nav.classList.toggle('nav-scrolled', scrollY > 10);
  set();
  addEventListener('scroll', set, { passive: true });
})();
