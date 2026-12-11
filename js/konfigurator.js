/* ============================================================
   KONFIGURATOR CENE — B2B portal
   Računa okvirnu procenu (raspon) i upisuje izbor u formu upita.
   Ovo je predlog cene, ne ponuda.
   ============================================================ */
(function () {
  var root = document.getElementById('kf');
  if (!root) return;

  var BASE = { n: 'Osnova: portal za kupce', p: 2490, m: 120 };
  var GROUPS = [
    { g: 'Za Vaše kupce', items: [
      { id: 'kfak', n: 'Kupac vidi svoje fakture i dug', d: 'Bez poziva „koliko dugujem” i „pošaljite mi fakturu”.', p: 300, m: 5 },
      { id: 'upit', n: 'Upiti za cenu i robu na upit', d: 'Kupac pita kroz portal, odgovor ostaje zapisan.', p: 200, m: 0 }
    ]},
    { g: 'Prodaja i cene', items: [
      { id: 'rab', n: 'Cene i rabati po kupcu', d: 'Svaki kupac vidi svoju cenu. Rabati se mogu izvesti iz postojećih faktura.', p: 700, m: 10, on: 1 },
      { id: 'odo', n: 'Odobravanje promena cena', d: 'Komercijalista predlaže, vlasnik odobrava, sve ostaje u istoriji.', p: 300, m: 0 },
      { id: 'vpc', n: 'Priprema VP cenovnika', d: 'Novi cenovnik se sprema i proverava pre nego što važi.', p: 400, m: 0 },
      { id: 'pre', n: 'Podsetnici, preporuke i lista „Za razgovor”', d: 'Kupac dobija mejl kada prođe njegovo uobičajeno vreme za poručivanje artikla. Komercijalista vidi ko je prestao da uzima robu.', p: 500, m: 10 },
      { id: 'uime', n: 'Komercijalista poručuje u ime kupca', d: 'Porudžbina sa terena ide pravo u kancelariju.', p: 300, m: 0 }
    ]},
    { g: 'Naplata', items: [
      { id: 'dug', n: 'Dugovanja i dug po starosti', d: 'Ko duguje, koliko i koliko kasni, po kupcu i po fakturi.', p: 600, m: 10, on: 1 },
      { id: 'stop', n: 'Stop lista', d: 'Ko ne dobija robu bez dogovora, vidljivo i kancelariji i magacinu.', p: 300, m: 0, on: 1 },
      { id: 'pla', n: 'Plaćanja i naplata po komercijalisti', d: 'Ko je uplatio poslednjih dana i koliko je naplaćeno po mesecu.', p: 300, m: 0 },
      { id: 'lim', n: 'Kreditni limiti', d: 'Predlog limita po kupcu iz prometa i plaćanja, odobrava vlasnik.', p: 300, m: 0 }
    ]},
    { g: 'Magacin i otprema', items: [
      { id: 'lag', n: 'Lager i lager lista', d: 'Stanje zaliha za kancelariju i „ima / nema” za kupce.', p: 600, m: 10 },
      { id: 'nab', n: 'Nabavka i roba u dolasku', d: 'Šta treba poručiti od dobavljača i šta je na putu.', p: 500, m: 5 },
      { id: 'mag', n: 'Magacioner: priprema po fakturi', d: 'Magacin vidi fakture i porudžbine bez cena i sprema robu po stavkama.', p: 500, m: 5 },
      { id: 'adr', n: 'Adresnice i kurirska služba', d: 'Za fakturu se odmah pravi adresnica za brzu poštu (npr. BEX).', p: 600, m: 10 },
      { id: 'pov', n: 'Povrati robe', d: 'Evidencija vraćene robe po kupcu i fakturi.', p: 300, m: 0 }
    ]},
    { g: 'Povezivanje i sajt', items: [
      { id: 'fak', n: 'Automatski uvoz faktura iz Vašeg programa', d: 'Fakture se svaki dan same prenose u portal, bez prekucavanja.', p: 900, m: 20, on: 1 },
      { id: 'sajt', n: 'Javni sajt sa katalogom', d: 'Sajt firme sa katalogom proizvoda i mapom prodajnih mesta.', p: 1200, m: 10 }
    ]},
    { g: 'Analitika i uvođenje', items: [
      { id: 'ana', n: 'Analitika i mesečni izveštaj', d: 'Promet po kupcu, proizvodu, komercijalisti i godini.', p: 600, m: 10 },
      { id: 'izv', n: 'Izveštaji za Excel', d: 'Izvoz spiskova i prometa kad god zatreba.', p: 300, m: 0 },
      { id: 'obu', n: 'Uvođenje i obuka u firmi', d: 'Podešavanje i obuka kancelarije, komercijalista i magacina na licu mesta.', p: 300, m: 0, on: 1 }
    ]}
  ];
  var MODS = [];
  GROUPS.forEach(function (g) { g.items.forEach(function (x) { MODS.push(x); }); });

  var FACTORS = {
    kupci:  { label: 'Poslovnih kupaca', opts: [['do 50', 0, 0], ['50–200', 300, 20], ['200–500', 700, 40], ['preko 500', 1200, 80]] },
    korisnici: { label: 'Korisnika u firmi', opts: [['do 3', 0, 0], ['4–10', 200, 10], ['više od 10', 500, 30]] },
    program: { label: 'Poslovni program', opts: [['BizniSoft', 0, 0], ['Pantheon, Minimax, Wings ili drugi', 500, 10], ['samo Excel', 0, 0], ['ne znam', 300, 0]] },
    istorija: { label: 'Istorija faktura', opts: [['ne treba', 0, 0], ['do 2 godine', 800, 0], ['više od 2 godine', 1400, 0]] }
  };

  var state = { kupci: 1, korisnici: 0, program: 0, istorija: 1, mods: {} };
  MODS.forEach(function (x) { if (x.on) state.mods[x.id] = 1; });

  var fmt = function (v) { return Math.round(v).toLocaleString('sr-RS') + ' €'; };
  var round = function (v) { return Math.round(v / 50) * 50; };
  var $ = function (id) { return document.getElementById(id); };

  /* ── Crtanje izbora ───────────────────────── */
  Object.keys(FACTORS).forEach(function (key) {
    var box = $('kf-' + key);
    box.innerHTML = FACTORS[key].opts.map(function (o, i) {
      return '<label class="kf__opt"><input type="radio" name="kf_' + key + '" value="' + i + '"' + (state[key] === i ? ' checked' : '') + '><span>' + o[0] + '</span></label>';
    }).join('');
    box.addEventListener('change', function (e) { state[key] = Number(e.target.value); render(); });
  });

  $('kf-mods').innerHTML =
    '<div class="kf__mod kf__mod--base"><input type="checkbox" checked disabled aria-label="' + BASE.n + '"><span><b>' + BASE.n + '</b><small>Nalozi kupaca, katalog, korpa, slanje porudžbine, prijem u kancelariji, uloge, prijava u dva koraka i rezervne kopije.</small></span><span class="kf__price">od ' + fmt(BASE.p) + '<em>+' + BASE.m + ' €/mes</em></span></div>' +
    GROUPS.map(function (g) {
      return '<p class="kf__group">' + g.g + '</p>' + g.items.map(function (x) {
        return '<label class="kf__mod" id="kf-m-' + x.id + '"><input type="checkbox" data-id="' + x.id + '"><span><b>' + x.n + '</b><small>' + x.d + '</small></span><span class="kf__price">' + fmt(x.p) + '<em>' + (x.m ? '+' + x.m + ' €/mes' : 'bez mesečnog dodatka') + '</em></span></label>';
      }).join('');
    }).join('');
  $('kf-mods').addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-id');
    if (!id) return;
    if (e.target.checked) state.mods[id] = 1; else delete state.mods[id];
    render();
  });

  /* ── Račun ────────────────────────────────── */
  function calc() {
    var p = BASE.p, m = BASE.m, picked = [];
    MODS.forEach(function (x) { if (state.mods[x.id]) { p += x.p; m += x.m; picked.push(x.n); } });
    var facts = [];
    Object.keys(FACTORS).forEach(function (k) {
      var o = FACTORS[k].opts[state[k]];
      p += o[1]; m += o[2];
      facts.push(FACTORS[k].label + ': ' + o[0]);
    });
    return { lo: round(p * 0.9), hi: round(p * 1.15), m: m, picked: picked, facts: facts };
  }

  function render() {
    MODS.forEach(function (x) {
      var on = !!state.mods[x.id];
      document.querySelector('[data-id="' + x.id + '"]').checked = on;
      $('kf-m-' + x.id).classList.toggle('is-on', on);
    });
    var r = calc();
    $('kf-range').textContent = fmt(r.lo) + ' – ' + fmt(r.hi);
    $('kf-mini-range').textContent = fmt(r.lo) + ' – ' + fmt(r.hi);
    $('kf-month').textContent = 'od ' + fmt(r.m);
    $('kf-pay1').textContent = fmt(r.lo * 0.4) + ' – ' + fmt(r.hi * 0.4);
    var summary = 'Okvirna procena: ' + fmt(r.lo) + ' – ' + fmt(r.hi) + ' + od ' + fmt(r.m) + ' mesečno\n' +
      r.facts.join('\n') + '\nModuli: ' + [BASE.n].concat(r.picked).join('; ');
    $('kf-summary').value = summary;
    $('kf-picked').textContent = [BASE.n].concat(r.picked).join(' · ') + ' — ' + r.facts.join(' · ');
  }

  /* mini traka na telefonu se skriva kad je pravi zbir ili forma na ekranu */
  if ('IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      $('kf-mini').classList.toggle('is-hidden', !!(seen['kf-sum'] || seen['upit']));
    });
    io.observe($('kf-sum')); io.observe($('upit'));
  }

  render();
})();
