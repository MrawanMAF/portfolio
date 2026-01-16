/*
  Experimental interactions for "Lubna Alfkeeh" — no frameworks.
  Features:
  - Cinematic page-load staging
  - Scroll reveal via IntersectionObserver
  - Parallax for elements with [data-parallax]
  - Custom cursor with subtle inertia
  - Smooth anchor scrolling (respects reduced motion)
*/

(function () {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear().toString();

  // Page-load: mark ready for CSS-driven intro
  window.addEventListener('load', () => {
    document.body.classList.add('ready');
  });

  // Smooth scroll for in-page anchors
  document.addEventListener('click', (e) => {
    const a = /** @type {HTMLElement} */(e.target);
    if (!(a instanceof HTMLAnchorElement)) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#') || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 20;
    if (prefersReduced) {
      window.scrollTo(0, top);
    } else {
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, false);

  // Reveal on scroll
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -10% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-revealed'));
  }

  // Parallax on scroll for elements with [data-parallax="factor"]
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  const factors = new WeakMap();
  parallaxEls.forEach(el => {
    const f = parseFloat(el.getAttribute('data-parallax') || '0.15');
    factors.set(el, isFinite(f) ? f : 0.15);
  });
  let ticking = false;
  function onScroll() {
    if (ticking || prefersReduced) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      parallaxEls.forEach((el) => {
        const f = factors.get(el) || 0.15;
        el.style.transform = `translate3d(0, ${y * f}px, 0)`;
      });
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Custom cursor with inertia
  const cursor = document.getElementById('cursor');
  if (cursor) {
    let x = 0, y = 0, tx = 0, ty = 0;
    const lerp = (a, b, t) => a + (b - a) * t;
    function move(e) { tx = e.clientX; ty = e.clientY; }
    function raf() {
      x = lerp(x, tx, 0.2);
      y = lerp(y, ty, 0.2);
      cursor.style.transform = `translate(${x - 11}px, ${y - 11}px)`; // center ~11px radius
      requestAnimationFrame(raf);
    }
    window.addEventListener('pointermove', move, { passive: true });
    requestAnimationFrame(raf);

    // Emphasize over interactive elements
    const hoverables = 'a, button, .frame';
    document.addEventListener('mouseover', (e) => {
      if ((e.target instanceof Element) && e.target.closest(hoverables)) {
        cursor.style.transform += ' scale(1.2)';
      }
    });
    document.addEventListener('mouseout', (e) => {
      if ((e.target instanceof Element) && e.target.closest(hoverables)) {
        // reset scale by rewriting translate only
        cursor.style.transform = `translate(${x - 11}px, ${y - 11}px)`;
      }
    });
  }
})();
