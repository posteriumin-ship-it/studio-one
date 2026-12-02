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
