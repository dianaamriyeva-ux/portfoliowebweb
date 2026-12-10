/* ═══════════════════════════════════════════════
   PROJECT PAGES — shared JS
   (no ASCII canvas, no loader on these pages)
═══════════════════════════════════════════════ */

/* ── Mobile menu ── */
(function () {
  const menu    = document.getElementById('mobileMenu');
  const openBtn = document.getElementById('hamburger');
  const closeBtn = document.getElementById('closeMenu');
  if (!menu) return;
  openBtn.addEventListener('click',  () => menu.classList.add('open'));
  closeBtn.addEventListener('click', () => menu.classList.remove('open'));
  menu.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => menu.classList.remove('open'))
  );
})();


/* ── Scroll reveal ── */
(function () {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();


/* ── Video placeholder (other project pages) ──
   If the iframe src still contains YOUR_VIDEO_ID, show the
   placeholder div instead of a broken embed.               */
(function () {
  const iframe      = document.querySelector('iframe#previewVideo');
  const placeholder = document.getElementById('videoPlaceholder');
  if (!iframe || !placeholder) return;

  if (iframe.src.includes('YOUR_VIDEO_ID')) {
    iframe.style.display = 'none';
    placeholder.style.display = 'flex';
  } else {
    placeholder.style.display = 'none';
  }
})();


/* ── Inline looping video ──
   <video data-youtube="…"> plays the local file. If that file is missing
   or can't load, swap in the YouTube embed so the page never shows a
   blank box.                                                          */
(function () {
  const video = document.querySelector('video#previewVideo[data-youtube]');
  if (!video) return;

  function useYouTube() {
    const iframe = document.createElement('iframe');
    iframe.src = video.dataset.youtube;
    iframe.title = 'ErgoScan preview';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.setAttribute('allowfullscreen', '');
    video.replaceWith(iframe);
  }

  video.addEventListener('error', useYouTube, { once: true });
  if (video.error) useYouTube();

  /* some browsers block autoplay until the video is in view */
  const play = () => { const p = video.play(); if (p) p.catch(() => {}); };
  new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? play() : video.pause());
  }, { threshold: 0.25 }).observe(video);
})();


/* ── Looping mockup videos ──
   Play each muted autoplay video when it scrolls into view and pause it
   when it leaves, so it always starts even if the browser held autoplay. */
(function () {
  const vids = document.querySelectorAll('video[autoplay]:not(#previewVideo)');
  if (!vids.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { const p = e.target.play(); if (p) p.catch(() => {}); }
      else e.target.pause();
    });
  }, { threshold: 0.25 });
  vids.forEach(v => { v.muted = true; io.observe(v); });
})();



/* ── Live website embed (project 2) ──
   Check the site can be reached, then load it in the frame. The screenshot
   stays visible until the page has loaded, and remains if it never does.
   On wide screens the site renders at desktop width (1440px) and is scaled
   down to fit; on phones it shows its own mobile layout.               */
(function () {
  const wrap = document.getElementById('emilSite');
  if (!wrap) return;
  const frame = wrap.querySelector('iframe.site-live');
  const view  = wrap.querySelector('.site-viewport');
  const url   = frame.dataset.src;
  const DESKTOP = 1440;

  function fit() {
    const w = view.clientWidth, h = view.clientHeight;
    const scale = w >= 700 ? w / DESKTOP : 1;
    frame.style.width  = (w / scale) + 'px';
    frame.style.height = (h / scale) + 'px';
    frame.style.transform = 'scale(' + scale + ')';
  }

  let done = false;
  const giveUp = setTimeout(() => { done = true; frame.remove(); }, 12000);

  fetch(url, { mode: 'no-cors', cache: 'no-store' })
    .then(() => {
      if (done) return;
      frame.addEventListener('load', () => {
        if (done) return;
        clearTimeout(giveUp);
        wrap.classList.add('is-live');
        fit();
      }, { once: true });
      frame.loading = 'eager';
      frame.src = url;
    })
    .catch(() => { clearTimeout(giveUp); done = true; frame.remove(); });

  new ResizeObserver(() => { if (wrap.classList.contains('is-live')) fit(); }).observe(view);
})();



/* ── Case-study progress bar (ErgoScan) ──
   Highlights the section you're reading, fills the line up to it, and
   shows only between The Problem and the end of Feedback.            */
(function () {
  const bar = document.querySelector('.case-progress');
  if (!bar) return;
  const links = [...bar.querySelectorAll('a')];
  const secs  = links.map(a => document.getElementById(a.getAttribute('href').slice(1)));
  const ol = bar.querySelector('ol');
  let ticking = false;

  function update() {
    ticking = false;
    const line = innerHeight * 0.4;                 /* reading line */
    const first = secs[0].getBoundingClientRect();
    const last  = secs[secs.length - 1].getBoundingClientRect();
    const zone = document.querySelector('.progress-zone');
    const zEnd = zone ? zone.getBoundingClientRect().bottom : last.bottom;
    bar.classList.toggle('is-on', first.top < innerHeight * 0.6 && zEnd > innerHeight * 0.3);

    let cur = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) cur = i; });
    links.forEach((a, i) => {
      a.parentElement.classList.toggle('is-current', i === cur);
      a.parentElement.classList.toggle('is-done', i < cur);
    });
    /* fill to the current dot, plus how far into that section you are */
    const r = secs[cur].getBoundingClientRect();
    const frac = Math.min(Math.max((line - r.top) / r.height, 0), 1);
    const dots = links.map(a => a.querySelector('.pg-dot'));
    const top0 = dots[0].getBoundingClientRect().top;
    const yCur = dots[cur].getBoundingClientRect().top - top0;
    const yNext = cur < dots.length - 1 ? dots[cur + 1].getBoundingClientRect().top - top0 : yCur;
    ol.style.setProperty('--pg-fill', (yCur + (yNext - yCur) * frac) + 'px');
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();



/* ── Scrolling screen row: fade the side that has more to see ── */
(function () {
  const row = document.querySelector('.progress-zone .screen-row--6');
  if (!row) return;
  function set() {
    const max = row.scrollWidth - row.clientWidth;
    row.classList.toggle('fade-l', max > 2 && row.scrollLeft > 2);
    row.classList.toggle('fade-r', max > 2 && row.scrollLeft < max - 2);
  }
  row.addEventListener('scroll', set, { passive: true });
  addEventListener('resize', set);
  addEventListener('load', set);
  set();
})();
