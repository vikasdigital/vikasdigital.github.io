/* ==========================================================================
   Vikas Digital — Lightweight Interactive Enhancements
   Zero external dependencies · Progressive enhancement
   ========================================================================== */

(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js-enabled');

  /* ---------- Dynamic Copyright Year ---------- */
  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Theme Toggle (Light / Dark) ---------- */
  var themeToggle = document.getElementById('theme-toggle');
  var STORAGE_KEY = 'vd-theme';

  function updateThemeButtonLabel(theme) {
    if (!themeToggle) return;
    var nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    themeToggle.setAttribute('aria-label', nextLabel);
    themeToggle.setAttribute('title', nextLabel);
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    updateThemeButtonLabel(theme);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch (e) {
        // Ignore storage errors in restricted browsing contexts.
      }
    }
  }

  updateThemeButtonLabel(root.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  // Sync with OS theme changes only when user hasn't explicitly chosen a theme.
  if (window.matchMedia) {
    var mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemChange = function (e) {
      try {
        if (!localStorage.getItem(STORAGE_KEY)) {
          applyTheme(e.matches ? 'dark' : 'light', false);
        }
      } catch (err) {
        applyTheme(e.matches ? 'dark' : 'light', false);
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', onSystemChange);
    }
  }

  /* ---------- Sticky Header Surface ---------- */
  var header = document.getElementById('site-header');
  function syncHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  syncHeaderState();
  window.addEventListener('scroll', syncHeaderState, { passive: true });

  /* ---------- Mobile Navigation Drawer ---------- */
  var menuToggle = document.getElementById('menu-toggle');
  var drawer = document.getElementById('mobile-drawer');
  var backdrop = document.getElementById('drawer-backdrop');
  var drawerLinks = drawer ? drawer.querySelectorAll('a[href^="#"]') : [];

  function setDrawerOpen(open) {
    if (!menuToggle || !drawer || !backdrop) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.classList.toggle('is-open', open);
    document.body.classList.toggle('drawer-open', open);

    if (open) {
      backdrop.hidden = false;
      // Trigger opacity transition on next frame.
      requestAnimationFrame(function () {
        backdrop.classList.add('is-open');
      });
    } else {
      backdrop.classList.remove('is-open');
      setTimeout(function () {
        if (!drawer.classList.contains('is-open')) {
          backdrop.hidden = true;
        }
      }, 320);
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', function () {
      setDrawerOpen(false);
    });
  }

  drawerLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setDrawerOpen(false);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      setDrawerOpen(false);
      menuToggle.focus();
    }
  });

  /* ---------- Scroll Spy for Desktop Navigation ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav .nav-link'));
  var homeSection = document.getElementById('home');
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function clearActiveNav() {
    navLinks.forEach(function (link) {
      link.classList.remove('is-active');
    });
  }

  if (sections.length && 'IntersectionObserver' in window) {
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          if (entry.target.id === 'home') {
            clearActiveNav();
            return;
          }
          var activeId = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('href') === activeId);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    if (homeSection) {
      spyObserver.observe(homeSection);
    }
    sections.forEach(function (sec) {
      spyObserver.observe(sec);
    });
  }

  window.addEventListener(
    'scroll',
    function () {
      if (window.scrollY < 180) {
        clearActiveNav();
      }
    },
    { passive: true }
  );

  /* ---------- Project Category Filter Tabs ---------- */
  var filterTabs = document.querySelectorAll('.filter-tab');
  var projectCards = document.querySelectorAll('.project-card');

  filterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var filter = tab.getAttribute('data-filter') || 'all';

      filterTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      projectCards.forEach(function (card) {
        var category = card.getAttribute('data-category');
        var show = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  /* ---------- Reveal on Scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- Copy Email Button ---------- */
  var copyBtn = document.getElementById('copy-email-btn');
  var copyLabel = document.getElementById('copy-email-label');
  var copyStatus = document.getElementById('copy-status');
  var copyTimer = null;

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
    } catch (e) {
      // Ignore fallback failures.
    }
    document.body.removeChild(area);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || '';
      if (!email) return;

      var onSuccess = function () {
        copyBtn.classList.add('is-copied');
        if (copyLabel) copyLabel.textContent = 'Copied!';
        if (copyStatus) copyStatus.textContent = 'Email address copied to clipboard.';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          if (copyLabel) copyLabel.textContent = 'Copy Email';
          if (copyStatus) copyStatus.textContent = '';
        }, 2400);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(onSuccess).catch(function () {
          fallbackCopy(email);
          onSuccess();
        });
      } else {
        fallbackCopy(email);
        onSuccess();
      }
    });
  }
})();
