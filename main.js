// Dark/Light mode toggle with localStorage persistence
// - Reads preferred theme from localStorage or system setting
// - Applies to <html data-theme>
(function () {
  const html = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const STORAGE_KEY = 'ma-theme';

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(theme === 'dark'));
    if (toggleBtn) toggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function getPreferredTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  const current = getPreferredTheme();
  applyTheme(current);

  toggleBtn?.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  });
})();

// Sticky navbar shadow and active link highlighting
(function () {
  const header = document.getElementById('navbar');
  const links = Array.from(document.querySelectorAll('.nav-link'));
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  // Add subtle shadow when scrolling
  function onScroll() {
    if (!header) return;
    header.style.boxShadow = window.scrollY > 6 ? 'var(--shadow)' : 'none';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active section highlighting using IntersectionObserver
  // Observes sections and updates .active on corresponding nav-link
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = '#' + entry.target.id;
      const link = links.find(a => a.getAttribute('href') === id);
      if (!link) return;
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0.1 });

  sections.forEach(sec => sec && sectionObserver.observe(sec));
})();

// Scroll animations using IntersectionObserver
// - Adds .in-view to .reveal elements when they enter viewport
(function () {
  const revealEls = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('in-view'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
  revealEls.forEach(el => io.observe(el));
})();

// Contact form client-side validation
// - Validates required fields and basic email format
// - Shows success/error message (no backend)
(function () {
  const form = document.getElementById('contact-form');
  const messageEl = document.getElementById('form-message');
  if (!form) return;

  function setError(input, msg) {
    input.setAttribute('aria-invalid', 'true');
    messageEl.textContent = msg;
    messageEl.style.color = '#ef4444';
  }

  function clearError(input) {
    input.removeAttribute('aria-invalid');
    messageEl.textContent = '';
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = /** @type {HTMLInputElement} */(document.getElementById('name'));
    const email = /** @type {HTMLInputElement} */(document.getElementById('email'));
    const message = /** @type {HTMLTextAreaElement} */(document.getElementById('message'));

    // Basic validations
    if (!name.value.trim()) { setError(name, 'Please enter your name.'); return; } else { clearError(name); }
    if (!email.value.trim()) { setError(email, 'Please enter your email.'); return; } else if (!isValidEmail(email.value)) { setError(email, 'Please enter a valid email address.'); return; } else { clearError(email); }
    if (!message.value.trim()) { setError(message, 'Please enter your message.'); return; } else { clearError(message); }

    // Success
    messageEl.style.color = 'green';
    messageEl.textContent = 'Thank you! Your message has been prepared locally. (No backend configured)';
    form.reset();
  });
})();
