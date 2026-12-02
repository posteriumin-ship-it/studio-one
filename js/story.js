/* ============================================================
   B2B priča na skrol — slika desno prati korak koji je na sredini ekrana
   ============================================================ */
(function () {
  function init() {
    var root = document.querySelector('.h3-story');
    if (!root) return;
    var steps = Array.prototype.slice.call(root.querySelectorAll('.h3-story__step'));
    var shots = Array.prototype.slice.call(root.querySelectorAll('.h3-story__shot'));
    var count = root.querySelector('.h3-story__count b');
    var bar = root.querySelector('.h3-story__bar i');
    var url = root.querySelector('.h3-story__url');
    var current = -1;

    function activate(i) {
      if (i === current) return;
      current = i;
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      shots.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      if (count) count.textContent = String(i + 1).padStart(2, '0');
      if (bar) bar.style.transform = 'scaleX(' + ((i + 1) / steps.length) + ')';
      if (url && steps[i].dataset.url) url.textContent = steps[i].dataset.url;
    }
    activate(0);

    /* Ekran priče stoji tačno na sredini visine, kolika god da je slika i uvećanje */
    var stage = root.querySelector('.h3-story__stage');
    function center() {
      if (!stage || getComputedStyle(stage).display === 'none') return;
      var z = stage.offsetHeight ? stage.getBoundingClientRect().height / stage.offsetHeight : 1;
      var navH = 72;
      var vh = window.innerHeight / z;
      var top = Math.max(navH, (vh - stage.offsetHeight) / 2 + navH / 2);
      stage.style.setProperty('--stage-top', Math.round(top) + 'px');
    }
    center();
    window.addEventListener('resize', center);
    window.addEventListener('load', center);

    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) activate(steps.indexOf(e.target));
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    steps.forEach(function (s) { io.observe(s); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ── Snimak portala: pušta se samo kad je na ekranu, natpis prati trenutak ── */
(function () {
  function init() {
    var v = document.querySelector('.h3-vid video');
    if (!v) return;
    var cap = document.querySelector('.h3-vid__cap');
    var caps = [];
    try { caps = JSON.parse(v.dataset.caps || '[]'); } catch (e) {}
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var last = -1;
    v.addEventListener('timeupdate', function () {
      var i = 0;
      for (var k = 0; k < caps.length; k++) if (v.currentTime >= caps[k][0]) i = k;
      if (i === last || !cap) return;
      last = i;
      cap.classList.remove('is-in');
      void cap.offsetWidth;
      cap.innerHTML = '<b>' + caps[i][1] + '</b>' + caps[i][2];
      cap.classList.add('is-in');
    });
    if (reduce) { v.controls = true; return; }
    if (!('IntersectionObserver' in window)) { v.preload = 'auto'; v.play().catch(function () {}); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { if (v.preload !== 'auto') v.preload = 'auto'; v.play().catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 }).observe(v);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
