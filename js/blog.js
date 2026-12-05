/* ============================================================
   BLOG — kopiranje pretraga klikom i označavanje dela u sadržaju
   ============================================================ */
(function () {
  'use strict';

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  function initCopy() {
    var codes = document.querySelectorAll('.b3-body code');
    codes.forEach(function (code) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'b3-copy';
      btn.setAttribute('aria-label', 'Kopiraj: ' + code.textContent);
      btn.setAttribute('data-cursor', 'open');
      code.parentNode.insertBefore(btn, code);
      btn.appendChild(code);

      var timer;
      btn.addEventListener('click', function () {
        copyText(code.textContent).then(function () {
          btn.classList.add('is-copied');
          clearTimeout(timer);
          timer = setTimeout(function () { btn.classList.remove('is-copied'); }, 1600);
        }, function () {
          var range = document.createRange();
          range.selectNodeContents(code);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        });
      });
    });
  }

  function initTocSpy() {
    var links = document.querySelectorAll('.b3-toc--side a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-active'); });
        var a = map[e.target.id];
        if (a) a.classList.add('is-active');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCopy();
    initTocSpy();
  });
})();
