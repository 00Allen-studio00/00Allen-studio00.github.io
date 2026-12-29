/* =========================================================
   Allen Studio — assets/js/main.js
   - KO / EN language toggle (English default; KO only via ?lang=ko or the KO button, persisted in localStorage)
   - Scroll reveal animations
   - Sticky header state
   - Copy email address
   ========================================================= */
(function () {
  'use strict';

  var STORAGE_KEY = 'allen-studio-lang';
  var currentLang = 'en';
  var DEFAULT_LANG = 'en';

  /* ---------- Language ---------- */
  function readStoredLang() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      if (v === 'ko' || v === 'en') return v;
    } catch (e) {
      /* ignore (private mode / file:// restrictions) */
    }
    return null;
  }

  function storeLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* ignore */
    }
  }

  function applyLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'ko';
    var key = currentLang;

    document.documentElement.lang = currentLang;

    // Text nodes: <title>, <meta content>, and ordinary elements
    var nodes = document.querySelectorAll('[data-ko][data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var val = el.getAttribute('data-' + key);
      if (val === null) continue;
      if (el.tagName === 'META') {
        el.setAttribute('content', val);
      } else {
        el.textContent = val;
      }
    }

    // Attribute translations
    var attrs = [
      ['alt', 'ko-alt', 'en-alt'],
      ['aria-label', 'ko-aria', 'en-aria'],
      ['title', 'ko-title', 'en-title']
    ];
    for (var a = 0; a < attrs.length; a++) {
      var list = document.querySelectorAll('[data-ko-' + attrs[a][1].split('-')[1] + ']');
      for (var j = 0; j < list.length; j++) {
        var node = list[j];
        var v = node.getAttribute('data-' + key + '-' + attrs[a][1].split('-')[1]);
        if (v !== null) node.setAttribute(attrs[a][0], v);
      }
    }

    // Language-specific image sources
    var imgs = document.querySelectorAll('img[data-src-ko][data-src-en]');
    for (var k = 0; k < imgs.length; k++) {
      var src = imgs[k].getAttribute('data-src-' + key);
      if (src) imgs[k].setAttribute('src', src);
    }

    // Toggle buttons state
    var btns = document.querySelectorAll('.lang-switch button[data-lang]');
    for (var b = 0; b < btns.length; b++) {
      btns[b].setAttribute('aria-pressed', btns[b].getAttribute('data-lang') === currentLang ? 'true' : 'false');
    }
  }

  function initLang() {
    var btns = document.querySelectorAll('.lang-switch button[data-lang]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var lang = this.getAttribute('data-lang');
        applyLang(lang);
        storeLang(lang);
      });
    }

    // Optional ?lang=en|ko override (useful for sharing links). Default is English (en).
    var query = '';
    try {
      query = new URLSearchParams(window.location.search).get('lang') || '';
    } catch (e) {
      query = '';
    }
    var initial = query === 'en' || query === 'ko' ? query : readStoredLang() || DEFAULT_LANG;
    applyLang(initial);
  }

  /* ---------- Copy email ---------- */
  function initCopy() {
    var btn = document.getElementById('copyEmail');
    var note = document.getElementById('copyNote');
    if (!btn) return;
    var timer = null;

    function feedback(ok) {
      var msgKey = currentLang === 'en' ? (ok ? 'en-msg' : 'en-fail') : ok ? 'ko-msg' : 'ko-fail';
      if (note) note.textContent = note.getAttribute('data-' + msgKey) || '';
      var label = btn.getAttribute('data-' + currentLang + (ok ? '-copied' : ''));
      if (ok) {
        var original = btn.getAttribute('data-' + currentLang) || btn.textContent;
        btn.textContent = btn.getAttribute('data-' + currentLang + '-copied') || '✓';
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.textContent = btn.getAttribute('data-' + currentLang) || original;
        }, 1800);
      }
    }

    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-email') || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () { feedback(true); },
          function () { fallbackCopy(email, feedback); }
        );
      } else {
        fallbackCopy(email, feedback);
      }
    });
  }

  function fallbackCopy(text, cb) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      cb(!!ok);
    } catch (e) {
      cb(false);
    }
  }

  /* ---------- Header scrolled state ---------- */
  function initHeader() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    function onScroll() {
      if (window.scrollY > 8) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('is-in');
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );

    for (var j = 0; j < items.length; j++) io.observe(items[j]);
  }

  function init() {
    initLang();
    initCopy();
    initHeader();
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
