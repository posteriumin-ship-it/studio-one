/* ============================================================
   ANALYTICS — shared bootstrap
   ------------------------------------------------------------
   We keep analytics prep here because nav.js is the one script
   already loaded on every page of the site.

   Launch setup: Google Analytics 4 via gtag.js
   - shared loader for all pages
   - basic CTA / lead tracking included
   - inert until the real GA4 Measurement ID is inserted
   - no user-facing behavior changes

   To enable later, replace REPLACE_WITH_GA4_MEASUREMENT_ID with
   your real GA4 Measurement ID (example format: G-XXXXXXXXXX).
   ============================================================ */
(function initAnalyticsBootstrap() {
  var config = {
    provider: 'ga4',
    measurementId: 'G-93HKYCGNWW',
    scriptSrc: 'https://www.googletagmanager.com/gtag/js'
  };

  window.StudioOneAnalytics = window.StudioOneAnalytics || {};
  window.StudioOneAnalytics.track = function trackAnalyticsEvent(eventName, params) {
    if (!eventName || typeof window.gtag !== 'function') return;
    window.gtag('event', eventName, params || {});
  };

  var host = window.location.hostname;
  var isLocalhost = host === 'localhost' || host === '127.0.0.1' || host === '';
  var hasPlaceholderId = !config.measurementId || /REPLACE_WITH_/i.test(config.measurementId);

  if (config.provider !== 'ga4') return;
  if (isLocalhost || hasPlaceholderId || !config.scriptSrc) return;
  if (document.querySelector('script[data-studio-one-analytics="ga4"]')) return;

  /* Analytics se učitava tek posle pristanka. Izbor se pamti u localStorage. */
  var KEY = 'so-analytics-consent';
  var loaded = false;
  var isEN = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;

  function readChoice() { try { return window.localStorage.getItem(KEY); } catch (e) { return null; } }
  function saveChoice(v) { try { window.localStorage.setItem(KEY, v); } catch (e) {} }

  function loadAnalytics() {
    window['ga-disable-' + config.measurementId] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', config.measurementId);
    var script = document.createElement('script');
    script.async = true;
    script.src = config.scriptSrc + '?id=' + encodeURIComponent(config.measurementId);
    script.setAttribute('data-studio-one-analytics', 'ga4');
    document.head.appendChild(script);
  }

  function stopAnalytics() {
    window['ga-disable-' + config.measurementId] = true;
    document.cookie.split(';').forEach(function(c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      var end = '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = name + end;
      document.cookie = name + end + '; domain=.' + host.replace(/^www\./, '');
    });
  }

  function showBanner() {
    if (document.getElementById('cookieBar')) return;
    var bar = document.createElement('div');
    bar.className = 'cookie-bar';
    bar.id = 'cookieBar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', isEN ? 'Cookies' : 'Kolačići');
    bar.innerHTML =
      '<p>' + (isEN
        ? 'May we use Google Analytics cookies to see which pages help visitors? '
        : 'Da li smemo da koristimo Google Analytics kolačiće, da vidimo koje stranice pomažu posetiocima? ') +
      '<a href="/pages/privatnost.html">' + (isEN ? 'Privacy (in Serbian)' : 'Privatnost') + '</a></p>' +
      '<div class="cookie-bar__btns">' +
      '<button type="button" data-consent="no">' + (isEN ? 'Decline' : 'Odbijam') + '</button>' +
      '<button type="button" data-consent="yes">' + (isEN ? 'Accept' : 'Prihvatam') + '</button></div>';
    bar.addEventListener('click', function(e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-consent');
      if (!v) return;
      saveChoice(v);
      if (v === 'yes') loadAnalytics(); else stopAnalytics();
      bar.remove();
    });
    document.body.appendChild(bar);
  }

  if (readChoice() === 'yes') loadAnalytics();

  document.addEventListener('DOMContentLoaded', function() {
    if (!readChoice()) showBanner();
    document.querySelectorAll('[data-cookie-settings]').forEach(function(b) {
      b.hidden = false;
      b.addEventListener('click', showBanner);
    });
  });
})();

var CTA_TRACKING_SELECTOR = [
  'a.nav__cta',
  'a.nav__mobile-cta',
  'a.btn-primary',
  'a.btn-primary-light',
  'a.btn-accent',
  'a.btn-outline-light',
  'a.pkg-help',
  'a.pkg-d__cta'
].join(', ');

var hasBoundCtaTracking = false;

function getTrackedCtaText(link) {
  return (link.textContent || '').replace(/\s+/g, ' ').trim();
}

function getTrackedCtaContext(link) {
  var container = link.closest('[id], section, header, footer, nav, main');
  if (!container) return 'page';
  if (container.id) return container.id;
  if (typeof container.className === 'string' && container.className.trim()) {
    return container.className.trim().split(/\s+/)[0];
  }
  return container.tagName.toLowerCase();
}

/* ============================================================
   NAV  —  scroll state + mobile menu + anchor scroll
   ------------------------------------------------------------
   Responsibilities
     1. Toggle `.is-scrolled` on the fixed nav after short scroll.
     2. Drive the mobile menu: open / close, scroll-lock, ARIA,
        ESC-to-close, close-on-viewport-upgrade, tap-away on links.
     3. Smooth-scroll in-page anchor links, offsetting for the
        current nav height so the target isn't hidden behind it.

   All DOM writes go through a single `setMenuOpen()` so state
   can never drift between .is-open / aria / body-lock / inert.
   ============================================================ */
function initNav() {
  var nav    = document.getElementById('nav');
  var burger = document.getElementById('navBurger');
  var mobile = document.getElementById('navMobile');
  if (!nav) return;

  if (!hasBoundCtaTracking) {
    document.addEventListener('click', function(e) {
      var target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      var link = target.closest(CTA_TRACKING_SELECTOR);
      var href = link && link.getAttribute('href');
      if (!link || !href) return;
      if (link.closest('form')) return;
      if (href.indexOf('mailto:') === 0) return;

      window.StudioOneAnalytics.track('cta_click', {
        cta_text: getTrackedCtaText(link),
        cta_href: href,
        cta_context: getTrackedCtaContext(link),
        page_path: window.location.pathname,
        transport_type: 'beacon'
      });
    });

    hasBoundCtaTracking = true;
  }

  /* ── Scrolled class (rAF-throttled) ───────────────────── */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      nav.classList.toggle('is-scrolled', window.scrollY > 48);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // apply correct state on load (refresh mid-page)

  /* ── Mobile menu ──────────────────────────────────────── */
  if (burger && mobile) {
    var desktopMQ = window.matchMedia('(min-width: 1024px)');

    function setMenuOpen(open) {
      mobile.classList.toggle('is-open', open);
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
      mobile.setAttribute('aria-hidden', open ? 'false' : 'true');
      // `inert` removes closed-menu links from focus order and AT.
      if (open) { mobile.removeAttribute('inert'); }
      else      { mobile.setAttribute('inert', ''); }
      document.body.style.overflow = open ? 'hidden' : '';
    }

    // Initialise closed state (keeps markup + runtime in sync)
    setMenuOpen(false);

    burger.addEventListener('click', function () {
      setMenuOpen(!mobile.classList.contains('is-open'));
    });

    // Close when any menu link is tapped
    mobile.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenuOpen(false); });
    });

    // Close on ESC while open
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobile.classList.contains('is-open')) {
        setMenuOpen(false);
        burger.focus();
      }
    });

    // Close if viewport crosses into desktop while the menu is open
    function onMQChange(e) {
      if (e.matches && mobile.classList.contains('is-open')) setMenuOpen(false);
    }
    if (desktopMQ.addEventListener) desktopMQ.addEventListener('change', onMQChange);
    else if (desktopMQ.addListener)  desktopMQ.addListener(onMQChange); // Safari <14
  }

  /* ── Smooth anchor scroll ─────────────────────────────── */
  /*
     Offset = current nav height + small breathing room, so the
     target heading doesn't collide with the fixed bar. Nav height
     changes between desktop (64) and mobile (56) — we read the
     live value instead of hardcoding.
  */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      var offset = (nav.offsetHeight || 64) + 16;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });
}

/* ── Izvor upita sa oglasa ────────────────────────────────
   Link iz oglasa nosi ?izvor=google-... Oznaka se prenosi kroz
   adresu do forme i stiže u mejlu uz upit, a do demo portala
   ide kao ?f=, jer tako demo beleži odakle je poseta. Ništa se ne pamti u
   pregledaču, a Google-ov identifikator klika se ne šalje dalje. */
(function () {
  var params;
  try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
  var izvor = params.get('izvor') || '';
  if (!/^[a-z0-9-]{1,40}$/.test(izvor)) izvor = params.has('gclid') ? 'google-oglas' : '';
  if (!izvor) return;

  var form = document.getElementById('kontaktForm');
  if (form && !form.querySelector('[name="izvor"]')) {
    var polje = document.createElement('input');
    polje.type = 'hidden';
    polje.name = 'izvor';
    polje.value = izvor;
    form.appendChild(polje);
  }

  function oznaci(e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.getAttribute('href').charAt(0) === '#') return;
    var url;
    try { url = new URL(a.href); } catch (err) { return; }
    if (/^demo(-us)?\.studio-one\.rs$/.test(url.hostname)) {
      url.searchParams.set('f', izvor);
      a.href = url.href;
      return;
    }
    if (url.origin !== window.location.origin || url.searchParams.has('izvor')) return;
    url.searchParams.set('izvor', izvor);
    a.href = url.href;
  }
  document.addEventListener('click', oznaci, true);
  document.addEventListener('auxclick', oznaci, true);
})();
