/* ── Hero video slideshow ── */
(function () {
  const videos = document.querySelectorAll('#hero-video-bg .bg-video');
  if (!videos.length) return;

  let current = 0;

  videos.forEach(v => {
    v.addEventListener('canplay',  () => { v.playbackRate = 0.5; });
    v.addEventListener('play',     () => { v.playbackRate = 0.5; });
    v.addEventListener('playing',  () => { v.playbackRate = 0.5; });
  });

  function playVideo(idx) {
    videos.forEach(v => { v.classList.remove('active'); v.pause(); });
    videos[idx].currentTime = 0;
    videos[idx].playbackRate = 0.5;
    videos[idx].play().then(() => { videos[idx].playbackRate = 0.5; }).catch(() => {});
    videos[idx].classList.add('active');
  }

  playVideo(current);
  setInterval(() => { current = (current + 1) % videos.length; playVideo(current); }, 5000);
})();

/* ── Header: transparent → solid on scroll ── */
(function () {
  const header = document.getElementById('site-header');
  if (!header) return;

  function update() {
    header.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ── Hero scroll indicator: fade out when user scrolls ── */
(function () {
  const indicator = document.querySelector('.hero-scroll');
  if (!indicator) return;

  window.addEventListener('scroll', () => {
    indicator.style.opacity = window.scrollY > 80 ? '0' : '';
  }, { passive: true });
})();

/* ── Scroll fade-in (.fade-in → .visible) ── */
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.fade-in').forEach((el, i) => {
  el.style.transitionDelay = (i % 3) * 0.12 + 's';
  fadeObserver.observe(el);
});

/* ── Per-section image slideshow ── */
document.querySelectorAll('.s-fs').forEach(section => {
  const slides = section.querySelectorAll('.fs-slide');
  if (slides.length <= 1) return;

  let current = 0;
  setInterval(() => {
    slides[current].classList.remove('active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
  }, 5000);
});

/* ── Fullscreen sections: zoom-in on enter ── */
const fsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll('.s-fs').forEach(el => fsObserver.observe(el));

/* ── Mobile nav ── */
const burger    = document.getElementById('nav-burger');
const headerNav = document.getElementById('header-nav');

if (burger && headerNav) {
  burger.addEventListener('click', () => {
    const isOpen = headerNav.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  });

  headerNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      headerNav.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ── Gallery: scroll-driven horizontal slide (lerp + per-slide blur/opacity) ── */
(function () {
  const outer     = document.querySelector('.gallery-outer');
  const track     = document.querySelector('.gallery-track');
  const fill      = document.querySelector('.gallery-progress-fill');
  const currentEl = document.querySelector('.gallery-current');
  const totalEl   = document.querySelector('.gallery-total');
  if (!outer || !track) return;

  const slides = Array.from(track.querySelectorAll('.gallery-slide'));
  const count  = slides.length;
  if (totalEl) totalEl.textContent = String(count).padStart(2, '0');

  let targetProg = 0;
  let prog       = 0;
  let slideW, gap, step, initOffset;

  function calcSizes() {
    const vw = window.innerWidth;
    slideW     = vw * 0.76;
    gap        = vw * 0.04;
    step       = slideW + gap;
    initOffset = (vw - slideW) / 2;
  }
  calcSizes();

  function setHeight() {
    outer.style.height = (count + 0.6) * window.innerHeight + 'px';
  }
  setHeight();

  window.addEventListener('resize', () => { calcSizes(); setHeight(); });

  function onScroll() {
    const rect     = outer.getBoundingClientRect();
    const scrolled = -rect.top;
    const scrollable = outer.offsetHeight - window.innerHeight;
    targetProg = Math.max(0, Math.min(1, scrolled / scrollable));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function animate() {
    prog += (targetProg - prog) * 0.08;

    track.style.transform = `translateX(${initOffset - prog * (count - 1) * step}px)`;

    const sp = prog * (count - 1);
    slides.forEach((slide, i) => {
      const dist    = Math.abs(i - sp);
      const clamped = Math.min(1, dist);
      const opacity = 1 - clamped * 0.70;
      const blur    = clamped * 24;
      const scale   = 1 - clamped * 0.30;
      slide.style.opacity   = opacity.toFixed(3);
      slide.style.filter    = blur > 0.1 ? `blur(${blur.toFixed(1)}px)` : 'none';
      slide.style.transform = `scale(${scale.toFixed(4)})`;
    });

    if (fill) fill.style.transform = `scaleX(${prog.toFixed(4)})`;
    const idx = Math.min(count - 1, Math.round(sp));
    if (currentEl) currentEl.textContent = String(idx + 1).padStart(2, '0');

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();

/* ── Voices: scroll-driven horizontal slide ── */
(function () {
  const outer = document.querySelector('.voices-outer');
  const track = document.querySelector('.voices-track');
  const fill  = document.querySelector('.voices-progress-fill');
  const currentEl = document.querySelector('.voices-current');
  const totalEl   = document.querySelector('.voices-total');
  if (!outer || !track) return;

  const cards = track.querySelectorAll('.voice-card');
  const count = cards.length;
  if (totalEl) totalEl.textContent = String(count).padStart(2, '0');

  function setHeight() {
    outer.style.height = (count + 0.5) * window.innerHeight + 'px';
  }
  setHeight();
  window.addEventListener('resize', setHeight);

  function update() {
    const rect = outer.getBoundingClientRect();
    const scrolled   = -rect.top;
    const scrollable = outer.offsetHeight - window.innerHeight;
    const progress   = Math.max(0, Math.min(1, scrolled / scrollable));
    track.style.transform = `translateX(${-progress * (count - 1) * 100}vw)`;
    if (fill) fill.style.transform = `scaleX(${progress})`;
    const idx = Math.min(count - 1, Math.round(progress * (count - 1)));
    if (currentEl) currentEl.textContent = String(idx + 1).padStart(2, '0');
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ── Language i18n ── */
let currentLang = localStorage.getItem('swore-lang') || 'ja';

function applyLang(lang) {
  document.documentElement.lang = lang === 'en' ? 'en' : 'ja';

  document.querySelectorAll('[data-en]').forEach(el => {
    if (lang === 'en') {
      if (!el.dataset.ja) el.dataset.ja = el.innerHTML;
      el.innerHTML = el.dataset.en;
    } else {
      if (el.dataset.ja) el.innerHTML = el.dataset.ja;
    }
  });

  document.querySelectorAll('option[data-en]').forEach(opt => {
    if (lang === 'en') {
      if (!opt.dataset.ja) opt.dataset.ja = opt.textContent;
      opt.textContent = opt.dataset.en;
    } else {
      if (opt.dataset.ja) opt.textContent = opt.dataset.ja;
    }
  });

  const optJa = document.getElementById('opt-ja');
  const optEn = document.getElementById('opt-en');
  if (optJa) optJa.classList.toggle('active', lang === 'ja');
  if (optEn) optEn.classList.toggle('active', lang === 'en');

  localStorage.setItem('swore-lang', lang);
  currentLang = lang;
}

const langBtn = document.getElementById('lang-toggle');
if (langBtn) {
  langBtn.addEventListener('click', () => {
    applyLang(currentLang === 'en' ? 'ja' : 'en');
  });
}

if (currentLang === 'en') applyLang('en');
