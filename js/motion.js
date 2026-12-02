/* ============================================================
   Sitni pokreti: naslovi reč po reč, blago pomeranje slika na vrhu
   ============================================================ */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  /* Naslovi sekcija: svaka reč izlazi odozdo, jedna za drugom */
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var w = document.createElement('span'); w.className = 'mw';
            var s = document.createElement('span'); s.textContent = p;
            s.style.transitionDelay = (i++ * 55) + 'ms';
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
      });
    })(el);
    el.classList.add('is-split');
  }

  function init() {
    var heads = document.querySelectorAll('.h3-head .h3-title, .h3-demo__text .h3-title, .h3-cta h2, .h3-faq__intro .h3-title');
    Array.prototype.forEach.call(heads, function (h) {
      if (!h.closest('.reveal')) return;
      splitWords(h);
    });

    /* Slike na vrhu početne: plovna slika ide malo brže od glavne */
    var vis = document.querySelector('.h3-hero__visual');
    if (vis && window.innerWidth > 900) {
      var ticking = false;
      var update = function () {
        ticking = false;
        var y = Math.min(window.scrollY, 900);
        vis.style.setProperty('--py-main', (y * -0.04).toFixed(1) + 'px');
        vis.style.setProperty('--py-float', (y * -0.12).toFixed(1) + 'px');
      };
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
      }, { passive: true });
      update();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
