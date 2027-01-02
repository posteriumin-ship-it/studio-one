/* Pregled za prodavnicu i kreatora. Sav tekst iz baze ide kroz textContent. */
(function () {
  'use strict';
  var A = window.sokApp, koren = document.getElementById('sok-app');
  if (!A || !koren) return;
  var ME = A.uloga === 'kreator';
  var st = { tab: 'pregled', dana: 30, kreator: 0, red: 'promet', mesto: '' }, D = null, redni = 0;
  var MR = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', pinterest: 'Pinterest', snapchat: 'Snapchat', google: 'Google', drugi_sajt: 'Drugi sajt', nepoznato: 'Nepoznato', ostalo: 'Ostalo' };
  var ME_ = { bio: 'Bio', opis: 'Opis objave', story: 'Story', komentar: 'Komentar', opsti: 'Opšti link' };
  var ST = { ceka: 'Na čekanju', potvrdjeno: 'Potvrđeno', u_obracunu: 'U obračunu', isplaceno: 'Isplaćeno', odbijeno: 'Odbijeno' };

  function h(t, a) {
    var e = document.createElement(t), i;
    for (i in a || {}) {
      if (a[i] == null || a[i] === false) continue;
      if (i.slice(0, 2) === 'on') e.addEventListener(i.slice(2), a[i]);
      else if (i === 'value' || i === 'checked' || i === 'disabled') e[i] = a[i];
      else e.setAttribute(i, a[i]);
    }
    for (i = 2; i < arguments.length; i++) dodaj(e, arguments[i]);
    return e;
  }
  function dodaj(e, x) { if (Array.isArray(x)) x.forEach(function (y) { dodaj(e, y); }); else if (x != null && x !== false) e.append(x); }
  function s(t, a) { var e = document.createElementNS('http://www.w3.org/2000/svg', t), i; for (i in a) e.setAttribute(i, a[i]); for (i = 2; i < arguments.length; i++) if (arguments[i] != null) e.append(arguments[i]); return e; }
  function br(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function nov(x) { var v = D ? D.valuta : 'RSD', m = x < 0 ? '−' : ''; x = Math.abs(x); return m + (v === 'RSD' ? br(x / 100) : br(Math.floor(x / 100)) + ',' + ('0' + x % 100).slice(-2)) + '\u00a0' + v; }
  function pr(a, b) { return b ? (a / b * 100).toFixed(1).replace('.', ',') + '\u00a0%' : '–'; }
  function stopa(v) { return String(v / 100).replace('.', ',') + '\u00a0%'; }
  function dat(d) { if (!d) return '–'; var p = d.split('-'); return +p[2] + '.\u00a0' + +p[1] + '.'; }
  function mn(n, a, b, c) { var d = n % 10, e = n % 100; return br(n) + ' ' + (d === 1 && e !== 11 ? a : d >= 2 && d <= 4 && (e < 12 || e > 14) ? b : c); }
  function pomeri(d, n) { var x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }

  function api(put, telo) {
    if (A.demo) return A.demo(put, telo, st);
    return fetch(A.api + put.replace('?', A.api.indexOf('?') > 0 ? '&' : '?'), { method: telo ? 'POST' : 'GET', credentials: 'same-origin', headers: { 'X-WP-Nonce': A.nonce, 'Content-Type': 'application/json' }, body: telo ? JSON.stringify(telo) : undefined })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'Nije uspelo. Pokušajte ponovo.'); return j; }); });
  }
  function poruka(t, e) { msg.replaceChildren(t ? h('p', { class: 'sok-msg' + (e ? ' e' : ''), role: e ? 'alert' : 'status' }, t) : ''); }
  function uradi(put, telo, ok) { return api(put, telo).then(function (r) { return ucitaj().then(function () { poruka(ok); return r; }); }).catch(function (e) { poruka(e.message, true); throw e; }); }
  function ucitaj() {
    var moj = ++redni; telo.setAttribute('aria-busy', 'true');
    var q = '?od=' + pomeri(A.danas, 1 - st.dana) + '&do=' + A.danas + (st.kreator ? '&kreator=' + st.kreator : '');
    return api((ME ? 'moj' : 'pregled') + q).then(function (d) { if (moj === redni) { D = d; if (!ME && !st.kreator) st.svi = d.kreatori; crtaj(); } })
      .catch(function (e) { poruka(e.message, true); }).finally(function () { telo.removeAttribute('aria-busy'); });
  }
  function kopiraj(t, b) {
    var s0 = b.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Kopirano'; }, function () { window.prompt('Kopirajte ručno:', t); }).then(function () { setTimeout(function () { b.textContent = s0; }, 1600); });
  }
  function kopi(t, n) { return h('button', { class: 'b o', type: 'button', onclick: function (e) { kopiraj(t, e.currentTarget); } }, n || 'Kopiraj link'); }
  function sek(n, desno) { var x = h('section', { class: 'sok-sec' }, n && h('div', { class: 'sok-sh' }, h('h2', {}, n), desno)); for (var i = 2; i < arguments.length; i++) dodaj(x, arguments[i]); return x; }

  /* Brojevi */
  function kpi() {
    var z = D.zbir, p = D.pre;
    function raz(a, b) {
      if (!b) return h('dd', {}, h('small', {}, 'nema ranijih podataka'));
      var r = Math.round((a - b) / b * 100);
      return h('dd', {}, h('small', { class: r > 0 ? 'up' : r < 0 ? 'dn' : '' }, (r > 0 ? '▲ ' : r < 0 ? '▼ ' : '') + Math.abs(r) + '\u00a0%'), h('small', {}, ' od ranije'));
    }
    function k(n, v, a, b, t) { return h('div', { title: t }, h('dt', {}, n), h('dd', { class: 'v' }, v), raz(a, b)); }
    return h('dl', { class: 'sok-kpi' },
      k('Ulazi sa linkova', br(z.ulazi), z.ulazi, p.ulazi, 'Broj klikova na linkove kreatora'),
      k('Prodaje', br(z.prodaje), z.prodaje, p.prodaje, 'Prodaje kodom i linkom, bez odbijenih'),
      k('Stopa kupovine', pr(z.saLinka, z.ulazi), z.ulazi ? z.saLinka / z.ulazi : 0, p.ulazi ? p.saLinka / p.ulazi : 0, 'Prodaje vezane za klik, podeljeno brojem ulaza. Prodaje samo sa kodom se ne računaju.'),
      k('Promet', nov(z.promet), z.promet, p.promet, 'Roba posle popusta, bez dostave'),
      k('Provizija', nov(z.provizija), z.provizija, p.provizija, 'Potvrđena i na čekanju'));
  }

  /* Ulazi po danu, prodaje ispod na istoj osi vremena, objave kao tačke */
  function grafik() {
    var d = D.dani, n = d.length, ob = {}, kut = h('div', { class: 'sok-ch' }), tip;
    D.objave.forEach(function (o) { if (o.izvor === 'rucno' && o.dan) (ob[o.dan] = ob[o.dan] || []).push(o); });
    function crt() {
      var W = Math.max(280, kut.clientWidth || 700), L = 36, H = 190, B = 62, T = 22, R = 6, pre = D.preDani;
      var mx = Math.max.apply(0, d.map(function (x) { return x.ulazi; }).concat(pre, 4)), kor = Math.pow(10, Math.floor(Math.log10(mx))), ko = [1, 2, 2.5, 5, 10].map(function (q) { return q * kor / 2; }).find(function (q) { return q >= 1 && q * 4 >= mx; }) || kor * 5; ko = Math.ceil(ko); mx = ko * Math.ceil(mx / ko);
      var ms = Math.max.apply(0, d.map(function (x) { return x.prodaje; }).concat(1));
      var X = function (i) { return L + (W - L - R) * (n === 1 ? .5 : i / (n - 1)); }, Y = function (v) { return T + (H - T) * (1 - v / mx); }, osn = H + 34 + B;
      var g = s('svg', { viewBox: '0 0 ' + W + ' ' + (osn + 22), height: osn + 22, role: 'img', 'aria-label': 'Ulazi po danu i prodaje po danu. Tabela je ispod grafikona.' });
      for (var v = 0; v <= mx; v += ko) g.append(s('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: '#DDD7CC' }), s('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end' }, br(v)));
      /* Glatka kriva kroz svaku tačku; nagib je ograničen, pa linija ne prelazi stvarne vrednosti */
      var nag = function (a) {
        var k = [], m = [], i; for (i = 0; i < a.length - 1; i++) k.push(a[i + 1] - a[i]);
        for (i = 0; i < a.length; i++) { var p = k[i - 1], s2 = k[i]; m.push(i === 0 ? s2 || 0 : i === a.length - 1 ? p : p * s2 <= 0 ? 0 : 2 * p * s2 / (p + s2)); } return m;
      };
      var put = function (a) {
        var m = nag(a), dx = n > 1 ? (X(1) - X(0)) / 3 : 0;
        return a.map(function (y, i) { return i ? 'C' + [X(i - 1) + dx, Y(a[i - 1] + m[i - 1] / 3), X(i) - dx, Y(y - m[i] / 3), X(i), Y(y)].map(function (q) { return q.toFixed(1); }).join(' ') : 'M' + X(0).toFixed(1) + ' ' + Y(y).toFixed(1); }).join('');
      };
      var naKrivoj = function (a, m, f) { var i = Math.min(a.length - 2, Math.floor(f)), u = f - i; if (i < 0) return a[0]; var u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[i] + (u3 - 2 * u2 + u) * m[i] + (3 * u2 - 2 * u3) * a[i + 1] + (u3 - u2) * m[i + 1]; };
      var uz = d.map(function (x) { return x.ulazi; });
      g.append(s('path', { d: put(pre), fill: 'none', stroke: '#8A8478', 'stroke-width': 1.5 }), s('path', { d: put(uz) + 'L' + X(n - 1) + ' ' + Y(0) + 'L' + X(0) + ' ' + Y(0) + 'Z', fill: '#3E5A12', opacity: .1 }), s('path', { d: put(uz), fill: 'none', stroke: '#3E5A12', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
      d.forEach(function (x, i) { if (ob[x.dan]) g.append(s('circle', { cx: X(i), cy: 7, r: 4.5, fill: '#14150f' })); });
      g.append(s('text', { x: L, y: H + 24 }, 'Prodaje'), s('line', { x1: L, x2: W - R, y1: osn, y2: osn, stroke: '#BDB7AA' }));
      var bw = Math.min(24, Math.max(2, (W - L - R) / n - 2));
      d.forEach(function (x, i) { if (!x.prodaje) return; var vis = (B - 4) * x.prodaje / ms, lx = Math.min(W - R - bw, Math.max(L, X(i) - bw / 2)), r = Math.min(4, bw / 2, vis); g.append(s('path', { d: 'M' + lx + ' ' + osn + 'v' + -(vis - r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (vis - r) + 'z', fill: '#3E5A12' })); });
      var kol = Math.min(n, Math.max(2, Math.floor(W / 110)));
      for (var q = 0; q < kol; q++) { var ix = Math.round(q * (n - 1) / (kol - 1 || 1)); g.append(s('text', { x: X(ix), y: osn + 18, 'text-anchor': q === 0 ? 'start' : q === kol - 1 ? 'end' : 'middle' }, dat(d[ix].dan))); }
      var nz = nag(uz), lin = s('line', { x1: 0, x2: 0, y1: 0, y2: osn, stroke: '#14150f', 'stroke-opacity': .45 }), tac = s('circle', { r: 5, fill: '#3E5A12', stroke: '#fff', 'stroke-width': 2 }), mar = s('g', { visibility: 'hidden' }, lin, tac); g.append(mar);
      var tu = n - 1, cilj = tu, sad = null, lev = 0, ram = 0, pisan = -1, mirno = matchMedia('(prefers-reduced-motion: reduce)').matches;
      function pisi(i) {
        if (i === pisan) return; pisan = i;
        var x = d[i], r = function (a, b) { return h('div', {}, h('span', {}, a), h('b', {}, b)); };
        tip.replaceChildren(h('div', {}, h('b', {}, dat(x.dan))), r('Ulazi', br(x.ulazi)), r('Ranije', br(pre[i] || 0)), r('Prodaje', br(x.prodaje)), r('Promet', nov(x.promet)));
        (ob[x.dan] || []).slice(0, 3).forEach(function (o) { tip.append(h('div', {}, h('span', {}, 'Objava: ' + (ME ? '' : o.ime + ', ') + MR[o.mreza]))); });
      }
      /* Marker klizi za prstom ili mišem, a brojevi su uvek za najbliži dan */
      function korak(vr) {
        var dt = Math.min(50, vr - (korak.vr || vr - 16)); korak.vr = vr;
        var k = mirno || sad === null ? 1 : 1 - Math.exp(-dt / 45), prvi = sad === null; sad = prvi ? cilj : sad + (cilj - sad) * k; if (Math.abs(cilj - sad) < .002) sad = cilj;
        var x = X(sad), w; pisi(tu); tip.hidden = false; w = tip.offsetWidth;
        lin.setAttribute('transform', 'translate(' + x + ' 0)'); tac.setAttribute('transform', 'translate(' + x + ' ' + Y(naKrivoj(uz, nz, sad)) + ')'); mar.setAttribute('visibility', 'visible');
        var lc = Math.max(0, x + w + 16 > W ? x - w - 14 : x + 14); lev = prvi || mirno ? lc : lev + (lc - lev) * k; if (Math.abs(lc - lev) < .3) lev = lc;
        tip.style.transform = 'translateX(' + lev.toFixed(1) + 'px)';
        ram = sad !== cilj || lev !== lc ? requestAnimationFrame(korak) : 0; if (!ram) korak.vr = 0;
      }
      function pok(f) { cilj = Math.max(0, Math.min(n - 1, f)); tu = Math.round(cilj); if (!ram) ram = requestAnimationFrame(korak); }
      function skl() { cancelAnimationFrame(ram); ram = 0; korak.vr = 0; sad = null; pisan = -1; tip.hidden = true; mar.setAttribute('visibility', 'hidden'); }
      function prst(e) { var b = g.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W; pok((x - L) / (W - L - R) * (n - 1)); }
      g.setAttribute('tabindex', '0'); g.style.touchAction = 'pan-y';
      g.addEventListener('pointerdown', prst); g.addEventListener('pointermove', prst);
      g.addEventListener('pointerleave', skl); g.addEventListener('pointercancel', skl); g.addEventListener('blur', skl); g.addEventListener('focus', function () { if (g.matches(':focus-visible')) pok(tu); });
      g.addEventListener('keydown', function (e) { var k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); pok(tu + k); } });
      tip = h('div', { class: 'sok-tip' }); tip.hidden = true; kut.replaceChildren(g, tip);
    }
    var sir = 0; new ResizeObserver(function () { if (kut.clientWidth && kut.clientWidth !== sir) { sir = kut.clientWidth; crt(); } }).observe(kut);
    return sek('Ulazi i prodaje po danu', null,
      h('div', { class: 'sok-leg' }, h('span', {}, h('i'), 'Ulazi'), h('span', {}, h('i', { class: 'p' }), 'Prethodnih ' + n + ' dana'), h('span', {}, h('i', { class: 'd' }), 'Dan kad je bilo objava')), kut,
      h('details', { style: 'margin-top:10px' }, h('summary', { class: 't2', style: 'cursor:pointer' }, 'Prikaži kao tabelu'), h('div', { class: 'sok-tw', style: 'max-height:280px;overflow:auto' }, h('table', {}, h('thead', {}, h('tr', {}, ['Dan', 'Ulazi', 'Prodaje', 'Promet'].map(function (x, i) { return h('th', { class: i ? 'r' : '' }, x); }))), h('tbody', {}, d.slice().reverse().map(function (x) { return h('tr', {}, h('th', {}, dat(x.dan)), h('td', { class: 'r n' }, br(x.ulazi)), h('td', { class: 'r n' }, br(x.prodaje)), h('td', { class: 'r n' }, nov(x.promet))); }))))));
  }
  function trake(red, ime, opis, prazno, polje) {
    polje = polje || 'ulazi'; if (!red.length) return h('p', { class: 'sok-empty' }, prazno);
    var m = Math.max.apply(0, red.map(function (x) { return +x[polje]; })) || 1;
    return h('div', {}, red.map(function (x) { return h('div', { class: 'sok-bar' }, h('span', {}, ime(x)), h('div', { class: 'tr' }, h('i', { style: 'width:' + (+x[polje] / m * 100) + '%' })), h('b', { class: 'n' }, polje === 'promet' ? nov(x.promet) : br(x[polje])), opis && h('small', {}, opis(x))); }));
  }
  function odakle() {
    var z = D.zbir, kod = z.prodaje - z.saLinka, uk = D.uredjaji.reduce(function (a, x) { return a + +x.ulazi; }, 0), tel = D.uredjaji.find(function (x) { return x.id === 'telefon'; });
    return [h('div', { class: 'sok-two sok-sec' },
      sek('Odakle dolaze', null, trake(D.izvori, function (x) { return MR[x.id] || x.id; }, function (x) { return mn(x.prodaje, 'prodaja', 'prodaje', 'prodaja') + ', stopa ' + pr(x.prodaje, x.ulazi); }, 'Još nema ulaza u ovom periodu.')),
      sek('Gde stoji link', null, trake(D.mesta, function (x) { return ME_[x.id] || x.id; }, function (x) { return (x.id === 'opsti' ? '' : mn(x.objave, 'put stavljen', 'puta stavljen', 'puta stavljen') + ', ') + mn(x.prodaje, 'prodaja', 'prodaje', 'prodaja') + ', stopa ' + pr(x.prodaje, x.ulazi); }, 'Napravite poseban link za bio, opis ili story, pa se ovde vidi šta radi.'))),
    h('div', { class: 'sok-two sok-sec' },
      sek('Šta se prodaje', null, trake(D.proizvodi, function (x) { return x.id; }, function (x) { return mn(x.kom, 'komad', 'komada', 'komada'); }, 'Još nema prodaja u ovom periodu.', 'promet')),
      sek('Kupci i strane', null, h('ul', { class: 'sok-list' },
        h('li', {}, h('span', {}, 'Prodaje sa klikom na link'), h('b', {}, br(z.saLinka))), h('li', {}, h('span', {}, 'Prodaje samo sa kodom'), h('b', {}, br(kod))),
        h('li', {}, h('span', {}, 'Novi kupci'), h('b', {}, br(z.novi) + ' od ' + br(z.novi + z.stari))), h('li', {}, h('span', {}, 'Ulazi sa telefona'), h('b', {}, pr(tel ? +tel.ulazi : 0, uk))),
        D.stranice.slice(0, 3).map(function (x) { return h('li', {}, h('span', { style: 'overflow-wrap:anywhere' }, x.id === '/' ? 'Početna strana' : x.id), h('b', {}, mn(+x.ulazi, 'ulaz', 'ulaza', 'ulaza'))); }))))];
  }
  function ucestalost() {
    var p = D.nedelje.pocetak, k = D.kreatori.filter(function (x) { return x.status === 'aktivan'; });
    return sek('Koliko često objavljuju', null, h('p', { class: 't2', style: 'margin-bottom:10px' }, 'Broj prijavljenih objava po nedelji, poslednjih 12 nedelja. Objave koje kreator nije prijavio se ne vide.'),
      h('div', { class: 'sok-tw' }, h('table', { class: 'sok-heat' }, h('thead', {}, h('tr', {}, h('th', {}), p.map(function (d, i) { return h('th', { scope: 'col' }, i % 2 ? h('span', { class: 'screen-reader-text' }, '') : dat(d)); }))), h('tbody', {}, k.map(function (x) {
        var r = D.nedelje.po[x.id] || p.map(function () { return 0; });
        return h('tr', {}, h('th', { scope: 'row' }, x.ime), r.map(function (v, i) { return h('td', {}, h('i', { class: v > 3 ? 'h3' : v > 1 ? 'h2' : v ? 'h1' : '', title: 'Nedelja od ' + dat(p[i]) + ': ' + mn(v, 'objava', 'objave', 'objava') }, v || '·')); }));
      })))));
  }
  function signali() {
    return D.signali && D.signali.length ? h('ul', { class: 'sok-sig', 'aria-label': 'Šta traži pažnju' }, D.signali.slice(0, 5).map(function (x) { return h('li', {}, h('div', {}, h('b', {}, x.tekst), h('small', {}, x.sta)), x.kreator && !st.kreator ? h('button', { class: 'b o', type: 'button', onclick: function () { izaberi(x.kreator); } }, 'Pogledaj') : x.vrsta === 'sopstvena' && h('button', { class: 'b o', type: 'button', onclick: function () { idi('isplate'); } }, 'Pogledaj')); })) : null;
  }
  function izaberi(id) { st.kreator = id; st.tab = 'pregled'; glava(); ucitaj(); }
  function idi(t) { st.tab = t; poruka(''); glava(); crtaj(); }

  function tabela(kol, red, prazno) {
    if (!red.length) return h('p', { class: 'sok-empty' }, prazno);
    return h('div', { class: 'sok-tw' }, h('table', { class: 'sok-card' }, h('thead', {}, h('tr', {}, kol.map(function (k) { return h('th', { class: k.l ? '' : 'r', scope: 'col', 'aria-sort': k.red && st.red === k.red ? 'descending' : null }, k.red ? h('button', { type: 'button', onclick: function () { st.red = k.red; crtaj(); } }, k.n + (st.red === k.red ? ' ↓' : '')) : k.n); }))),
      h('tbody', {}, red.map(function (x) { return h('tr', {}, kol.map(function (k, i) { return h(i ? 'td' : 'th', { class: k.l ? '' : 'r n', 'data-l': i && k.n ? k.n : null }, k.f(x)); })); }))));
  }
  function poRedu(red) { return red.slice().sort(function (a, b) { var f = function (x) { return st.red === 'stopa' ? (x.ulazi ? (x.saLinka != null ? x.saLinka : x.prodaje) / x.ulazi : -1) : st.red === 'dan' ? x.dan || '' : x[st.red] || 0; }; var q = f(a), w = f(b); return q < w ? 1 : q > w ? -1 : 0; }); }
  function kreatori() {
    return sek('Kreatori', h('button', { class: 'b', type: 'button', onclick: noviKreator }, 'Dodaj kreatora'), tabela([
      { n: 'Kreator', l: 1, f: function (x) { return [h('button', { class: 'lk', type: 'button', onclick: function () { izaberi(x.id); } }, x.ime), h('small', {}, (x.kod || 'bez koda') + ', ' + stopa(x.vrednost) + (x.status === 'pauziran' ? ', pauziran' : ''))]; } },
      { n: 'Ulazi', red: 'ulazi', f: function (x) { return br(x.ulazi); } }, { n: 'Prodaje', red: 'prodaje', f: function (x) { return br(x.prodaje); } },
      { n: 'Stopa', red: 'stopa', f: function (x) { return pr(x.saLinka, x.ulazi); } }, { n: 'Promet', red: 'promet', f: function (x) { return nov(x.promet); } },
      { n: 'Provizija po ulazu', f: function (x) { return x.ulazi ? nov(Math.round(x.provizijaLink / x.ulazi)) : '–'; } },
      { n: 'Objave', red: 'objave', f: function (x) { return [br(x.objave), h('small', {}, x.poslednja ? 'poslednja ' + dat(x.poslednja) : 'nijedna')]; } },
      { n: 'Za isplatu', red: 'zaIsplatu', f: function (x) { return nov(x.zaIsplatu); } },
      { n: '', f: function (x) { return h('button', { class: 'b o', type: 'button', 'aria-label': 'Izmeni: ' + x.ime, onclick: function () { izmeniKreatora(x); } }, 'Izmeni'); } }
    ], poRedu(D.kreatori), 'Još nema kreatora. Dodajte prvog i odmah dobijate njegov kod i link.'));
  }
  function objave() {
    var sve = D.objave.filter(function (x) { return x.izvor !== 'predlog'; }), pred = D.objave.filter(function (x) { return x.izvor === 'predlog'; });
    var red = poRedu(sve.filter(function (x) { return !st.mesto || x.mesto === st.mesto; }));
    return [pred.length ? sek('Pronađeno na YouTube-u', null, h('ul', { class: 'sok-list' }, pred.map(function (x) { return h('li', {}, h('div', {}, h('a', { href: x.adresa, target: '_blank', rel: 'noopener noreferrer' }, 'Video od ' + dat(x.dan)), h('small', {}, (ME ? '' : x.ime + ', ') + 'link ili kod je u opisu')), h('div', { class: 'sok-act' }, [[1, 'Dodaj objavu', 'b'], [0, 'Nije to', 'b o']].map(function (b) { return h('button', { class: b[2], type: 'button', onclick: function () { uradi((ME ? 'moj/' : '') + 'objave/' + x.id + '/predlog', { prihvati: !!b[0] }, b[0] ? 'Objava je dodata.' : 'Predlog je uklonjen.').catch(function () {}); } }, b[1]); }))); }))) : null,
    sek(ME ? 'Moji linkovi i objave' : 'Objave i linkovi', h('div', { class: 'sok-filt' }, h('select', { 'aria-label': 'Mesto linka', onchange: function (e) { st.mesto = e.target.value; crtaj(); } }, h('option', { value: '' }, 'Sva mesta'), Object.keys(ME_).map(function (k) { var o = h('option', { value: k }, ME_[k]); o.selected = k === st.mesto; return o; })), h('button', { class: 'b', type: 'button', onclick: novaObjava }, ME ? 'Novi link za objavu' : 'Dodaj objavu')),
      tabela([
        { n: 'Objava', l: 1, f: function (x) { var t = x.naziv || MR[x.mreza]; return [x.adresa ? h('a', { href: x.adresa, target: '_blank', rel: 'noopener noreferrer' }, t) : h('span', {}, t), h('small', {}, (ME ? '' : x.ime + ', ') + (x.izvor === 'sistem' ? 'za sve ostalo' : MR[x.mreza] + ', ' + ME_[x.mesto].toLowerCase()))]; } },
        { n: 'Dan', red: 'dan', f: function (x) { return dat(x.dan); } }, { n: 'Ulazi', red: 'ulazi', f: function (x) { return br(x.ulazi); } }, { n: 'Prodaje', red: 'prodaje', f: function (x) { return br(x.prodaje); } },
        { n: 'Stopa', red: 'stopa', f: function (x) { return pr(x.prodaje, x.ulazi); } }, { n: 'Promet', red: 'promet', f: function (x) { return nov(x.promet); } },
        { n: '', f: function (x) { return kopi(x.link); } }
      ], red, 'Još nema objava. Napravite link za sledeću i nalepite ga u bio, opis ili story.'))];
  }
  function isplate() {
    var za = D.kreatori.filter(function (x) { return x.zaIsplatu; });
    return [sek('Da li su ove porudžbine preuzete i plaćene?', null, D.ceka.length ? h('ul', { class: 'sok-list' }, D.ceka.map(function (x) {
      return h('li', {}, h('div', {}, A.porudzbina ? h('a', { href: A.porudzbina + x.porudzbina }, 'Porudžbina ' + x.porudzbina) : 'Porudžbina ' + x.porudzbina, h('small', {}, x.ime + ', ' + x.preko + ', ' + dat(x.dan) + (x.sumnja ? ' Možda sopstvena kupovina.' : ''))), h('div', { class: 'r n' }, nov(x.osnovica), h('small', {}, 'procena ' + nov(x.iznos))),
        h('div', { class: 'sok-act' }, h('button', { class: 'b', type: 'button', onclick: function () { uradi('stavke/' + x.id + '/potvrdi', {}, 'Provizija je potvrđena.').catch(function () {}); } }, 'Plaćeno'), h('button', { class: 'b o', type: 'button', onclick: function () { odbij(x); } }, 'Odbij')));
    })) : h('p', { class: 'sok-empty' }, 'Sve je potvrđeno.')),
    sek('Za isplatu', A.csv && h('a', { class: 'b o', href: A.csv }, 'Preuzmi CSV'), za.length ? h('ul', { class: 'sok-list' }, za.map(function (x) { return h('li', {}, h('div', {}, x.ime), h('b', { class: 'n' }, nov(x.zaIsplatu)), h('button', { class: 'b', type: 'button', disabled: x.zaIsplatu <= 0, onclick: function () { uradi('isplate', { kreator: x.id }, 'Obračun je napravljen. Uplatite iznos pa ga označite kao plaćen.').catch(function () {}); } }, 'Napravi obračun')); })) : h('p', { class: 'sok-empty' }, 'Nema potvrđenih provizija za isplatu.')),
    sek('Obračuni', null, istorija(true))];
  }
  function istorija(dug) { return D.isplate.length ? h('ul', { class: 'sok-list' }, D.isplate.map(function (x) { return h('li', {}, h('div', {}, ME ? 'Isplata ' + dat(x.dan) : x.ime, h('small', {}, mn(x.broj, 'stavka', 'stavke', 'stavki') + (ME ? '' : ', ' + dat(x.dan)))), h('b', { class: 'n' }, nov(x.iznos)), x.status === 'placeno' ? h('span', { class: 'sok-ok' }, 'Plaćeno') : dug ? h('button', { class: 'b o', type: 'button', onclick: function () { uradi('isplate/' + x.id + '/placeno', {}, 'Isplata je označena kao plaćena.').catch(function () {}); } }, 'Označi kao plaćeno') : h('span', { class: 't2' }, 'Priprema se')); })) : h('p', { class: 'sok-empty' }, 'Još nema obračuna.'); }

  function povezivanje() {
    var m = h('div', {}, h('p', { class: 'sok-empty' }, 'Proveravam vezu sa sajtom…'));
    Promise.all([api('povezivanje'), api('podesavanja')]).then(function (r) {
      var P = r[1], niv = h('div'), f;
      function nr(x) { var e = h('div', { class: 'sok-niv' }, h('input', { type: 'number', min: 1, value: x.od, 'aria-label': 'Od koje prodaje' }), h('input', { type: 'number', min: 0, step: '0.01', value: x.vrednost / 100, 'aria-label': 'Procenat ili iznos' }), h('button', { class: 'b o', type: 'button', onclick: function () { e.remove(); } }, 'Ukloni')); return e; }
      P.nivoi.forEach(function (x) { niv.append(nr(x)); });
      function iz(n, v, o) { return h('select', { name: n }, o.map(function (x) { var q = h('option', { value: x[0] }, x[1]); q.selected = x[0] === v; return q; })); }
      f = h('form', { class: 'sok-form sok-set', onsubmit: function (e) {
        e.preventDefault(); var g = f.elements, t = { nacin: g.nacin.value, pdv: g.pdv.checked, kolacic: +g.kolacic.value, potvrda: g.potvrda.value, najmanje: Math.round(g.najmanje.value * 100), pristanak: g.pristanak.value, brisi: g.brisi.checked, nivoi: [].map.call(niv.children, function (x) { var i = x.querySelectorAll('input'); return { od: +i[0].value, vrednost: Math.round(i[1].value * 100) }; }) };
        if (g.youtube.value) t.youtube = g.youtube.value.trim();
        api('podesavanja', t).then(function () { poruka('Podešavanja su sačuvana. Stare prodaje ostaju po starim uslovima.'); koren.scrollIntoView({ block: 'start' }); }).catch(function (x) { poruka(x.message, true); koren.scrollIntoView({ block: 'start' }); });
      } },
        h('label', {}, 'Provizija', iz('nacin', P.nacin, [['procenat', 'Procenat od prodaje'], ['fiksno', 'Fiksan iznos po prodaji']])),
        h('label', { style: 'margin-bottom:0' }, 'Nivoi'), h('small', {}, 'Od koje prodaje važi i koliki je procenat ili iznos.'), niv, h('button', { class: 'b o', type: 'button', style: 'margin-top:8px', onclick: function () { niv.append(nr({ od: '', vrednost: 0 })); } }, 'Dodaj nivo'),
        h('label', {}, 'Kad se provizija potvrđuje', iz('potvrda', P.potvrda, [['rucno', 'Ručno, kad je paket plaćen']].concat(Object.keys(r[0].statusi).map(function (k) { return [k, 'Automatski na statusu: ' + r[0].statusi[k]]; })))),
        h('label', {}, 'Najmanja isplata', h('input', { name: 'najmanje', type: 'number', min: 0, value: P.najmanje / 100 })),
        h('label', {}, 'Koliko dana važi klik na link', h('input', { name: 'kolacic', type: 'number', min: 1, max: 365, value: P.kolacic })),
        h('label', {}, 'Kolačić za link', iz('pristanak', P.pristanak, [['obavezan', 'Samo uz pristanak posetioca'], ['bez_kolacica', 'Nikad, prodaju vezuje samo kod']])),
        h('label', {}, 'YouTube API ključ', h('small', {}, P.youtube ? 'Ključ je već upisan. Popunite samo ako ga menjate.' : 'Neobavezno.'), h('input', { name: 'youtube', type: 'password', autocomplete: 'off' })),
        h('label', { class: 'c' }, h('input', { name: 'pdv', type: 'checkbox', checked: P.pdv }), 'PDV ulazi u osnovicu'),
        h('label', { class: 'c' }, h('input', { name: 'brisi', type: 'checkbox', checked: P.brisi }), 'Obriši sve podatke kad se plugin obriše'),
        h('div', { class: 'sok-act' }, h('button', { class: 'b', type: 'submit' }, 'Sačuvaj')));
      m.replaceChildren(sek('Veza sa sajtom', null, h('ul', { class: 'sok-list' }, r[0].provere.map(function (x) { return h('li', {}, h('div', {}, h('b', {}, x.naziv), h('small', {}, x.tekst)), x.link && h('a', { href: x.link }, 'Otvori'), h('span', { class: x.ok ? 'sok-ok' : 'sok-wa' }, x.ok ? '✓ Radi' : x.id === 'youtube' ? 'Nije uključeno' : '! Treba podesiti')); }))), sek('Pravila programa', null, f));
    }).catch(function (e) { m.replaceChildren(h('p', { class: 'sok-msg e' }, e.message)); });
    return m;
  }

  /* Prozori */
  function prozor(naslov, polja, dugme, posalji) {
    var g = h('p', { role: 'alert', class: 'dn' }), b = h('button', { class: 'b', type: 'submit' }, dugme), f, d;
    f = h('form', { class: 'sok-form', onsubmit: function (e) { e.preventDefault(); b.disabled = true; g.textContent = ''; Promise.resolve(posalji(Object.fromEntries(new FormData(f)))).then(function () { d.close(); }).catch(function (x) { g.textContent = x.message; b.disabled = false; }); } }, h('h2', {}, naslov), polja, g, h('div', { class: 'sok-act' }, b, h('button', { class: 'b o', type: 'button', onclick: function () { d.close(); } }, 'Zatvori')));
    d = h('dialog', { 'aria-label': naslov, onclose: function () { d.remove(); } }, f); koren.append(d); d.showModal();
  }
  function opc(o) { return Object.keys(o).map(function (k) { return h('option', { value: k }, o[k]); }); }
  function noviKreator() {
    prozor('Dodaj kreatora', [h('label', {}, 'Ime', h('input', { name: 'ime', required: '' })), h('label', {}, 'Mejl', h('input', { name: 'email', type: 'email', required: '' })), h('label', {}, 'Kod za popust', h('small', {}, 'Postojeći WooCommerce kupon ili nov.'), h('input', { name: 'kod', autocapitalize: 'characters' })), h('label', {}, 'Popust za kupca (%), ako je kupon nov', h('input', { name: 'popust', type: 'number', min: 1, max: 100, value: 10 })), h('label', { class: 'c' }, h('input', { name: 'pozovi', type: 'checkbox', checked: true }), 'Pošalji mejl za prijavu')], 'Dodaj', function (v) { return uradi('kreatori', v, v.ime + ' je u programu. Link je na kartici Objave.'); });
  }
  function izmeniKreatora(x) {
    var q = h('select', { name: 'status' }, opc({ aktivan: 'Aktivan', pauziran: 'Pauziran', uklonjen: 'Ukloni iz programa' })); q.value = x.status;
    prozor(x.ime, [h('label', {}, 'Status', q), h('label', {}, 'Poseban procenat ili iznos', h('small', {}, 'Ostavite prazno da važe nivoi programa.'), h('input', { name: 'v', type: 'number', min: 0, step: '0.01', value: x.svoja ? x.vrednost / 100 : '' })), h('label', {}, 'YouTube kanal', h('small', {}, 'Na primer @ime ili UC…'), h('input', { name: 'youtube', value: x.youtube }))], 'Sačuvaj', function (v) { return uradi('kreatori/' + x.id, { status: v.status, youtube: v.youtube, vrednost: v.v === '' ? null : Math.round(v.v * 100) }, 'Izmene su sačuvane.'); });
  }
  function novaObjava() {
    prozor(ME ? 'Novi link za objavu' : 'Dodaj objavu', [!ME && h('label', {}, 'Kreator', h('select', { name: 'kreator' }, (st.svi || D.kreatori).map(function (k) { var o = h('option', { value: k.id }, k.ime); o.selected = k.id === st.kreator; return o; }))), h('label', {}, 'Mreža', h('select', { name: 'mreza' }, opc({ instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', ostalo: 'Ostalo' }))), h('label', {}, 'Gde ide link', h('select', { name: 'mesto' }, opc(ME_))), h('label', {}, 'Kratak naziv', h('input', { name: 'naziv', maxlength: 190, placeholder: 'Jutarnja rutina' })), h('label', {}, 'Strana na koju vodi', h('small', {}, 'Prazno vodi na početnu.'), h('input', { name: 'odrediste', placeholder: '/proizvod/serum/' })), h('label', {}, 'Adresa objave', h('small', {}, 'Ako je već objavljena.'), h('input', { name: 'adresa', type: 'url' })), h('label', {}, 'Dan objave', h('input', { name: 'objavljeno', type: 'date', value: A.danas, max: A.danas }))], 'Napravi link', function (v) { return uradi((ME ? 'moj/' : '') + 'objave', v, 'Link je napravljen. Kopirajte ga iz liste.').then(function () { st.red = 'dan'; st.tab = 'objave'; glava(); crtaj(); }); });
  }
  function odbij(x) {
    prozor('Odbij proviziju', [h('p', { class: 't2', style: 'margin-top:8px' }, 'Porudžbina ' + x.porudzbina + ', ' + x.ime + '. Kreator vidi razlog.'), h('label', {}, 'Razlog', h('select', { name: 'razlog' }, ['Paket nije preuzet', 'Porudžbina je otkazana', 'Kupovina sopstvenim kodom', 'Nije u skladu sa pravilima'].map(function (t) { return h('option', {}, t); })))], 'Odbij', function (v) { return uradi('stavke/' + x.id + '/odbij', v, 'Provizija je odbijena.'); });
  }

  /* Kreator */
  function junak() {
    var j = D.ja, sl = (j.nivoi || []).find(function (x) { return x.od > j.potvrdjenih + 1; }), tr = (j.nivoi || []).filter(function (x) { return x.od <= j.potvrdjenih + 1; }).pop(), pocetak = tr ? tr.od - 1 : 0, op = D.objave.find(function (x) { return x.izvor === 'sistem'; });
    var v = function (x) { return j.nacin === 'fiksno' ? nov(x) : stopa(x); };
    return [h('div', { class: 'sok-hero' }, h('div', {}, h('div', {}, 'Potvrđena zarada'), h('div', { class: 'big' }, nov(j.zaIsplatu + j.uObracunu)), h('small', {}, 'Na čekanju ' + nov(j.ceka) + '. Isplaćeno do sada ' + nov(j.isplaceno) + '.')),
      h('div', {}, h('div', {}, 'Vaša provizija: ', h('b', {}, v(j.vrednost))), sl ? [h('div', { class: 'sok-meter', role: 'progressbar', 'aria-valuemin': pocetak, 'aria-valuemax': sl.od - 1, 'aria-valuenow': j.potvrdjenih, 'aria-label': 'Put do sledećeg nivoa' }, h('i', { style: 'width:' + Math.max(3, (j.potvrdjenih - pocetak) / (sl.od - 1 - pocetak) * 100) + '%' })), h('small', {}, 'Još ' + mn(sl.od - 1 - j.potvrdjenih, 'potvrđena prodaja', 'potvrđene prodaje', 'potvrđenih prodaja') + ', pa je sledeća po ' + v(sl.vrednost) + '.')] : h('small', {}, 'Ukupno ' + mn(j.potvrdjenih, 'potvrđena prodaja', 'potvrđene prodaje', 'potvrđenih prodaja') + '.'))),
    h('div', { style: 'margin:10px 0 28px' }, j.kod && h('div', { class: 'sok-copy', style: 'border-top:0' }, h('div', {}, h('small', {}, 'Vaš kod'), h('b', {}, j.kod)), kopi(j.kod, 'Kopiraj kod')), op && h('div', { class: 'sok-copy' }, h('div', {}, h('small', {}, 'Opšti link'), h('b', {}, op.link)), kopi(op.link)))];
  }
  function najbolje() {
    var r = D.objave.filter(function (x) { return x.izvor === 'rucno' && x.ulazi; }).sort(function (a, b) { return b.promet - a.promet || b.ulazi - a.ulazi; }).slice(0, 5);
    return sek('Šta Vam najbolje radi', h('button', { class: 'b o', type: 'button', onclick: function () { idi('objave'); } }, 'Svi linkovi'), r.length ? h('ul', { class: 'sok-list' }, r.map(function (x) { return h('li', {}, h('div', {}, x.naziv || MR[x.mreza], h('small', {}, MR[x.mreza] + ', ' + ME_[x.mesto].toLowerCase() + ', ' + dat(x.dan))), h('div', { class: 'r n' }, h('b', {}, mn(x.prodaje, 'prodaja', 'prodaje', 'prodaja')), h('small', {}, mn(x.ulazi, 'ulaz', 'ulaza', 'ulaza')))); })) : h('p', { class: 'sok-empty' }, 'Napravite poseban link za svaku objavu, pa se ovde vidi koja najviše prodaje.'));
  }
  function zarada() {
    return [sek('Prodaje', null, D.prodaje.length ? h('ul', { class: 'sok-list' }, D.prodaje.map(function (x) { return h('li', {}, h('div', {}, dat(x.dan) + ' ' + (x.vrsta === 'ispravka' ? 'Ispravka' : x.naziv || (x.preko === 'kod' ? 'Vaš kod' : 'Vaš link')), h('small', { class: x.status === 'odbijeno' ? 'dn' : '' }, ST[x.status] + (x.razlog && x.razlog !== 'automatski' ? ': ' + x.razlog : ''))), h('b', { class: 'n' }, x.status === 'odbijeno' ? '–' : nov(x.iznos))); })) : h('p', { class: 'sok-empty' }, 'Još nema prodaja u ovom periodu.')), sek('Isplate', null, istorija(false)),
    h('p', { class: 't2 sok-sec' }, 'Osnovica je cena robe posle popusta, bez dostave, ' + (D.ja.pdv ? 'sa PDV-om' : 'bez PDV-a') + '. Najmanja isplata je ' + nov(D.ja.najmanje) + '.')];
  }

  var TAB = ME ? [['pregled', 'Pregled'], ['objave', 'Linkovi i objave'], ['zarada', 'Zarada']] : [['pregled', 'Pregled'], ['kreatori', 'Kreatori'], ['objave', 'Objave'], ['isplate', 'Isplate'], ['povezivanje', 'Povezivanje']];
  var gl = h('div', { class: 'sok-head' }), msg = h('div'), sad = h('div', { id: 'sok-p', role: 'tabpanel' }), telo = h('div', { class: 'sok-body' }, msg, sad);
  koren.classList.add('sok'); koren.append(gl, telo);
  function glava() {
    var sv = st.svi || (D && D.kreatori) || [];
    gl.replaceChildren(); dodaj(gl, [h('div', { class: 'sok-tabs', role: 'tablist', onkeydown: function (e) { var k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; var i = TAB.findIndex(function (x) { return x[0] === st.tab; }); idi(TAB[(i + k + TAB.length) % TAB.length][0]); gl.querySelector('[aria-selected=true]').focus(); } }, TAB.map(function (t) { return h('button', { type: 'button', role: 'tab', 'aria-controls': 'sok-p', 'aria-selected': String(t[0] === st.tab), tabindex: t[0] === st.tab ? 0 : -1, onclick: function () { idi(t[0]); } }, t[1]); })),
      st.tab !== 'povezivanje' && h('div', { class: 'sok-filt' }, h('select', { 'aria-label': 'Period', onchange: function (e) { st.dana = +e.target.value; ucitaj(); } }, [7, 30, 90].map(function (n) { var o = h('option', { value: n }, n + ' dana'); o.selected = n === st.dana; return o; })), !ME && h('select', { 'aria-label': 'Kreator', onchange: function (e) { st.kreator = +e.target.value; ucitaj(); } }, h('option', { value: 0 }, 'Svi kreatori'), sv.map(function (k) { var o = h('option', { value: k.id }, k.ime); o.selected = k.id === st.kreator; return o; })))]);
  }
  function crtaj() {
    if (!D) return; glava(); var x;
    if (st.tab === 'pregled') x = ME ? [junak(), kpi(), grafik(), najbolje(), odakle()] : D.kreatori.length || st.kreator ? [signali(), kpi(), grafik(), odakle(), ucestalost()] : [kreatori()];
    else x = { kreatori: kreatori, objave: objave, isplate: isplate, povezivanje: povezivanje, zarada: zarada }[st.tab]();
    sad.replaceChildren(); dodaj(sad, x);
  }
  glava(); ucitaj();
})();
