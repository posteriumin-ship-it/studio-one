/* ============================================================
   Radovi — editorial website showcase
   Website-only, reusable data model with premium preview frames
   ============================================================ */
function initRadovi() {
  var isEN = document.documentElement.lang === 'en';
  var showcase = document.getElementById('radoviShowcase');
  if (!showcase) return;

  var assetBase = document.body.classList.contains('lang-en')
    ? '../../assets/work-previews/'
    : '../assets/work-previews/';

  var UI = isEN ? {
    industry: 'Business type',
    focus: 'Project focus',
    services: 'Scope',
    cta: 'View project',
    live: 'Live site',
    openProject: 'Open project ',
    previewLabel: 'Website preview'
  } : {
    industry: 'Tip biznisa',
    focus: 'Fokus projekta',
    services: 'Rađeno',
    cta: 'Otvori projekat',
    live: 'Aktivan sajt',
    openProject: 'Otvori projekat ',
    previewLabel: 'Prikaz sajta'
  };

  var PROJECTS = [
    {
      name: 'Carsystem',
      domain: 'carsystemirm.com',
      url: 'https://carsystemirm.com/',
      type: 'Sajt, katalog i B2B portal',
      type_en: 'Website, catalog and B2B portal',
      description: 'Sajt i B2B sistem za distributera auto lakova i opreme: katalog proizvoda po brendovima, mapa prodajnih mesta i portal na kom partneri vide svoje cene i šalju porudžbine.',
      description_en: 'Website and B2B system for a distributor of automotive paints and equipment: a product catalog by brand, a map of sales points and a portal where partners see their prices and place orders.',
      industry: 'Distribucija auto lakova i opreme',
      industry_en: 'Automotive paint and equipment distribution',
      focus: 'Fokus je bio na katalogu sa više brendova, pronalaženju najbliže prodavnice i portalu koji kancelariji i komercijalistima skida ručni posao.',
      focus_en: 'The focus was a multi-brand catalog, finding the nearest store, and a portal that takes manual work off the office and sales reps.',
      services: ['Katalog proizvoda', 'Mapa prodavnica', 'B2B portal', 'Cene po kupcu', 'Analitika prodaje'],
      services_en: ['Product catalog', 'Store locator', 'B2B portal', 'Per-customer pricing', 'Sales analytics'],
      preview: {
        type: 'image',
        src: 'carsystem.webp',
        ratio: '1600 / 920',
        accent: '#D7112B',
        glow: 'rgba(215, 17, 43, 0.16)',
        wash: 'rgba(215, 17, 43, 0.06)',
        line: 'rgba(215, 17, 43, 0.18)',
        chip: 'rgba(215, 17, 43, 0.08)',
        frame: '#FBECEE',
        chrome: '#FFF7F8',
        ink: '#2A0D12',
        pill: 'rgba(255, 255, 255, 0.82)',
        state: 'rgba(10, 10, 10, 0.05)',
        travel: 0.16,
        mobileTravel: 0.03
      }
    },
    {
      // B2B portal za distributere — javni demo sa izmišljenom firmom (Nova Distribucija).
      name: 'Studio One sistem',
      name_en: 'Studio One system',
      domain: 'demo.studio-one.rs',
      domain_en: 'demo-us.studio-one.rs',
      url: 'https://demo.studio-one.rs/demo',
      url_en: 'https://demo-us.studio-one.rs/demo',
      type: 'B2B portal za distributere',
      type_en: 'B2B portal for distributors',
      description: 'Sajt, katalog i B2B portal za veleprodaju: kupci vide svoje cene i lager i šalju porudžbine, a vlasnik i komercijalisti prate promet, dugovanja i zahteve na jednom mestu.',
      description_en: 'Website, catalog and B2B portal for wholesale: customers see their own prices and stock and send orders, while the owner and sales reps follow revenue, debts and requests in one place.',
      industry: 'Veleprodaja / distribucija',
      industry_en: 'Wholesale / distribution',
      focus: 'Demo je izmišljena firma sa 15 kupaca i tri meseca prometa. Uđite kao kupac, vlasnik, komercijalista ili kancelarija, bez lozinke.',
      focus_en: 'The demo is a fictional company with 15 customers and three months of sales. Enter as a customer, owner, sales rep or office, no password needed.',
      services: ['Cene po kupcu', 'Porudžbine', 'Dugovanja i limiti', 'Analitika prometa', 'Veza sa ERP-om'],
      services_en: ['Per-customer pricing', 'Ordering', 'Debts and limits', 'Sales analytics', 'ERP and Excel data'],
      cta: 'Isprobajte demo',
      cta_en: 'Try the demo',
      state: 'Demo',
      state_en: 'Demo',
      preview: {
        type: 'image',
        src: 'studio-one-sistem.webp',
        src_en: 'studio-one-system-us.webp',
        ratio: '1600 / 920',
        accent: '#2F7DF6',
        glow: 'rgba(47, 125, 246, 0.16)',
        wash: 'rgba(47, 125, 246, 0.06)',
        line: 'rgba(47, 125, 246, 0.18)',
        chip: 'rgba(47, 125, 246, 0.08)',
        frame: '#ECF2FE',
        chrome: '#F6F9FF',
        ink: '#0F1B33',
        pill: 'rgba(255, 255, 255, 0.82)',
        state: 'rgba(10, 10, 10, 0.05)',
        travel: 0.16,
        mobileTravel: 0.03
      }
    },
    {
      name: 'Posterium',
      domain: 'posteriumin.com',
      url: 'https://posteriumin.com/en',
      type: 'E-commerce sajt',
      type_en: 'E-commerce website',
      description: 'E-commerce sajt za specijalizovani brend personalizovanih auto postera, građen da proizvod deluje premium, a izbor dizajna bude jasan već na prvom prolazu.',
      description_en: 'An e-commerce site for a niche custom poster brand, built so the product feels premium and the design selection becomes clear from the first pass.',
      industry: 'Automotive art / direktna online prodaja',
      industry_en: 'Custom automotive art / DTC retail',
      focus: 'Fokus je bio na jasnijoj UX strukturi, Shopify izradi, storytelling pristupu proizvodu i čistijem konverzijskom toku.',
      focus_en: 'The focus was on a clearer UX structure, a Shopify build, stronger product storytelling, and a cleaner conversion flow.',
      services: ['UX struktura', 'Shopify izrada', 'Storytelling proizvoda', 'Konverzijski tok'],
      services_en: ['UX structure', 'Shopify build', 'Product storytelling', 'Conversion flow'],
      preview: {
        type: 'image',
        src: 'posterium.webp',
        ratio: '1600 / 920',
        accent: '#E36D49',
        glow: 'rgba(227, 109, 73, 0.18)',
        wash: 'rgba(227, 109, 73, 0.065)',
        line: 'rgba(227, 109, 73, 0.18)',
        chip: 'rgba(227, 109, 73, 0.08)',
        frame: '#F2ECE4',
        chrome: '#FBF7F2',
        ink: '#16222A',
        pill: 'rgba(255, 255, 255, 0.76)',
        state: 'rgba(10, 10, 10, 0.05)',
        travel: 0.18,
        mobileTravel: 0.04
      }
    },
    {
      name: 'Vila Marra',
      domain: 'vilamarra.com',
      url: 'https://vilamarra.com/',
      type: 'Sajt za privatnu vilu',
      type_en: 'Private villa website',
      description: 'Sajt za privatnu vilu sa bazenom pored vode, građen da prenese mir i prirodu i da gosta odvede do upita za željeni termin.',
      description_en: 'A website for a private villa with a pool by the water, built to convey calm and nature and lead guests to an inquiry for their dates.',
      industry: 'Turizam / smeštaj',
      industry_en: 'Tourism / accommodation',
      result: '<b>17 upita</b> u jednom mesecu',
      result_en: '<b>17 inquiries</b> in one month',
      focus: 'Fokus je bio na atmosferi kroz fotografiju i tipografiju, jasnom upitu za rezervaciju i admin panelu u kom vlasnik vodi upite, kalendar i termine usklađene sa Airbnb-om i Booking.com-om. Sajt je doneo 17 upita u jednom mesecu.',
      focus_en: 'The focus was atmosphere through photography and typography, a clear booking inquiry, and an admin panel where the owner manages inquiries, the calendar and dates synced with Airbnb and Booking.com. The site brought 17 inquiries in one month.',
      services: ['Vizuelni identitet sajta', 'Upit za rezervaciju', 'Admin panel i kalendar', 'Airbnb i Booking.com', 'Mobilni prikaz'],
      services_en: ['Website visual identity', 'Booking inquiry', 'Admin panel and calendar', 'Airbnb and Booking.com', 'Mobile layout'],
      preview: {
        type: 'image',
        src: 'vila-marra.webp',
        ratio: '1600 / 920',
        accent: '#8A6A4F',
        glow: 'rgba(138, 106, 79, 0.16)',
        wash: 'rgba(138, 106, 79, 0.06)',
        line: 'rgba(138, 106, 79, 0.18)',
        chip: 'rgba(138, 106, 79, 0.08)',
        frame: '#F3EDE6',
        chrome: '#FBF8F4',
        ink: '#2B2119',
        pill: 'rgba(255, 255, 255, 0.82)',
        state: 'rgba(10, 10, 10, 0.05)',
        travel: 0.16,
        mobileTravel: 0.03
      }
    },
    {
      name: 'Interplast S',
      domain: 'interplast-s.com',
      url: 'https://interplast-s.com/',
      type: 'Korporativni B2B sajt',
      type_en: 'Corporate B2B website',
      description: 'Korporativni B2B sajt za industrijsku firmu, postavljen tako da tehnički sadržaj deluje pregledno, ozbiljno i lako dostupno pravom kupcu.',
      description_en: 'A corporate B2B website for an industrial company, structured so technical content feels clear, serious, and easy to navigate for the right buyer.',
      industry: 'Industrijska plastika / proizvodnja',
      industry_en: 'Industrial plastics / manufacturing',
      focus: 'Fokus projekta bio je na jasnijoj informacionoj arhitekturi, B2B tekstovima, tačkama za upit i responzivnom interfejsu.',
      focus_en: 'The project focused on clearer information architecture, sharper B2B copy, lead capture points, and a responsive UI system.',
      services: ['Informaciona arhitektura', 'B2B tekstovi', 'Tačke za upit', 'Responzivni interfejs'],
      services_en: ['Information architecture', 'B2B copy', 'Lead capture', 'Responsive UI'],
      preview: {
        type: 'image',
        src: 'interplast.webp',
        ratio: '1600 / 920',
        accent: '#4E67E8',
        glow: 'rgba(78, 103, 232, 0.16)',
        wash: 'rgba(78, 103, 232, 0.06)',
        line: 'rgba(78, 103, 232, 0.18)',
        chip: 'rgba(78, 103, 232, 0.08)',
        frame: '#EEF2FF',
        chrome: '#F7F9FF',
        ink: '#17203A',
        pill: 'rgba(255, 255, 255, 0.82)',
        state: 'rgba(10, 10, 10, 0.05)',
        travel: 0.14,
        mobileTravel: 0.025
      }
    },
    {
      name: 'DR-METALPLUS',
      domain: 'dr-metalplus.com',
      url: 'https://dr-metalplus.com/',
      type: 'Servisni sajt',
      type_en: 'Service website',
      description: 'Servisni i prodajni sajt za mašinsku obradu, elise i tehničke zahteve, građen da odmah prenese stručnost, kapacitet i poslovno poverenje.',
      description_en: 'A service and sales website for machining, propellers, and technical requests, built to communicate expertise, capacity, and business trust from the first screen.',
      industry: 'CNC obrada / marine komponente',
      industry_en: 'CNC machining / marine components',
      focus: 'Fokus je bio na pozicioniranju usluga, jasnijoj arhitekturi ponude, tehničkom upitu i prilagođenom razvoju rešenja.',
      focus_en: 'The focus was on service positioning, a clearer service architecture, technical enquiry flow, and custom development tailored to the business.',
      services: ['Pozicioniranje', 'Arhitektura usluga', 'Tehnički upit', 'Prilagođeni razvoj'],
      services_en: ['Positioning', 'Service architecture', 'Technical enquiry flow', 'Custom development'],
      preview: {
        type: 'image',
        src: 'dr-metalplus.webp',
        ratio: '1600 / 920',
        accent: '#63B23D',
        glow: 'rgba(99, 178, 61, 0.16)',
        wash: 'rgba(99, 178, 61, 0.06)',
        line: 'rgba(99, 178, 61, 0.16)',
        chip: 'rgba(99, 178, 61, 0.075)',
        frame: '#EFF4EA',
        chrome: '#F8FBF4',
        ink: '#193117',
        pill: 'rgba(255, 255, 255, 0.8)',
        state: 'rgba(10, 10, 10, 0.05)',
        travel: 0.17,
        mobileTravel: 0.05
      }
    },
    {
      name: 'EDC Satovi',
      domain: 'edcsatovishop.com',
      url: 'https://edcsatovishop.com/',
      type: 'E-commerce sajt',
      type_en: 'E-commerce website',
      description: 'E-commerce platforma za satove, građena da pregled, katalog i izbor proizvoda deluju premium, brzo i sigurno.',
      description_en: 'An e-commerce platform for watches, built so browsing, catalogue navigation, and product choice feel premium, fast, and reliable.',
      industry: 'Satovi i aksesoari / online prodaja',
      industry_en: 'Watches & accessories / online retail',
      focus: 'Fokus projekta bio je na e-commerce UX-u, katalog sistemu, merchandising logici i mobile shopping iskustvu.',
      focus_en: 'The project focused on e-commerce UX, catalogue system logic, visual merchandising, and a stronger mobile shopping experience.',
      services: ['UX prodavnice', 'Katalog sistem', 'Merchandising logika', 'Kupovina na mobilnom'],
      services_en: ['E-commerce UX', 'Catalogue system', 'Visual merchandising', 'Mobile shopping'],
      preview: {
        type: 'image',
        src: 'edc-satovi.webp',
        ratio: '1600 / 920',
        accent: '#C8A24B',
        glow: 'rgba(200, 162, 75, 0.18)',
        wash: 'rgba(200, 162, 75, 0.07)',
        line: 'rgba(200, 162, 75, 0.18)',
        chip: 'rgba(200, 162, 75, 0.1)',
        frame: '#191713',
        chrome: '#1D1A14',
        ink: '#E8C373',
        pill: 'rgba(255, 255, 255, 0.08)',
        state: 'rgba(255, 255, 255, 0.08)',
        travel: 0.15,
        mobileTravel: 0.03
      }
    }
  ];

  // Kategorije za filter: sajt, shop, b2b
  var CATS = {
    'Carsystem': ['sajt', 'b2b'],
    'Studio One sistem': ['b2b'],
    'Posterium': ['shop'],
    'Vila Marra': ['sajt'],
    'Interplast S': ['sajt'],
    'DR-METALPLUS': ['sajt'],
    'EDC Satovi': ['shop']
  };

  var T = isEN ? {
    focus: 'What mattered',
    open: 'Open ',
    hint: 'Hover to scroll the site',
    roles: [['Customer', 'catalog with your prices'], ['Owner', 'sales and debts'], ['Sales rep', 'my customers'], ['Office', 'requests and payments']],
    enter: 'Enter as ',
    empty: 'No projects in this group yet.',
    ctaMeta: 'Your project', ctaTitle: 'The next project on this list could be yours.', ctaText: 'On a short call we see what you need, and you get a price range and timeline.', ctaBtn: 'Book a call →', ctaHref: 'contact.html'
  } : {
    focus: 'Na čemu je bio fokus',
    open: 'Otvori ',
    hint: 'Pređite mišem da skrolujete sajt',
    roles: [['kupac', 'katalog sa Vašim cenama'], ['vlasnik', 'promet i dugovanja'], ['komercijalista', 'moji kupci'], ['kancelarija', 'zahtevi i plaćanja']],
    enter: 'Uđi kao ',
    empty: 'U ovoj grupi još nema projekata.',
    ctaMeta: 'Vaš projekat', ctaTitle: 'Sledeći rad na ovoj listi može biti Vaš sajt.', ctaText: 'Na kratkom pozivu vidimo šta Vam treba i dobijate okvir cene i rok.', ctaBtn: 'Zakaži poziv →', ctaHref: 'kontakt.html'
  };

  function getLocalized(project, key) {
    var enKey = key + '_en';
    return isEN && project[enKey] ? project[enKey] : project[key];
  }

  function renderProject(project, index) {
    var preview = project.preview || {};
    var services = getLocalized(project, 'services') || [];
    var url = getLocalized(project, 'url');
    var domain = getLocalized(project, 'domain');
    var name = getLocalized(project, 'name');
    var isDemo = project.name === 'Studio One sistem';
    var wide = index < 2;
    var cls = 'w3-card reveal' + (wide ? ' w3-card--wide' : ' reveal-d' + ((index % 2) + 1)) + (isDemo ? ' w3-card--dark' : '');
    var state = (isEN ? project.state_en : project.state) || UI.live;
    var cta = (isEN ? project.cta_en : project.cta) || (T.open + domain);
    var loading = index < 2 ? 'eager' : 'lazy';

    var roles = '';
    if (isDemo) {
      roles = '<div class="w3-roles">' + T.roles.map(function(r) {
        return '<a href="' + url + '" target="_blank" rel="noopener">' + T.enter + r[0] + ' →</a>';
      }).join('') + '</div>';
    }

    return (
      '<article class="' + cls + '" data-cat="' + (CATS[project.name] || []).join(' ') + '">' +
        '<a class="w3-shot" href="' + url + '" target="_blank" rel="noopener" aria-label="' + UI.openProject + name + '" data-cursor="view">' +
          '<span class="w3-bar" aria-hidden="true"><i></i><i></i><i></i><span>' + domain + '</span><em>' + state + '</em></span>' +
          '<span class="w3-view">' +
            '<img src="' + assetBase + getLocalized(preview, 'src') + '" alt="' + name + ' — ' + UI.previewLabel.toLowerCase() + '" width="1200" loading="' + loading + '" decoding="async">' +
            '<span class="w3-view__hint" aria-hidden="true">' + T.hint + '</span>' +
          '</span>' +
        '</a>' +
        '<div class="w3-body">' +
          '<p class="w3-meta">' + getLocalized(project, 'type') + ' · ' + getLocalized(project, 'industry') + '</p>' +
          '<h3 class="w3-name">' + name + '</h3>' +
          '<p class="w3-text">' + getLocalized(project, 'description') + '</p>' +
          (project.result ? '<p class="h3-card__rez">' + getLocalized(project, 'result') + '</p>' : '') +
          (wide ? '<p class="w3-focus"><b>' + T.focus + '</b>' + getLocalized(project, 'focus') + '</p>' : '') +
          '<ul class="h3-tags">' + services.map(function(s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
          roles +
          '<div class="w3-actions">' +
            (isDemo
              ? '<a href="' + url + '" class="h3-btn h3-btn--lime" target="_blank" rel="noopener">' + cta + ' →</a>'
              : '<a href="' + url + '" class="h3-link" target="_blank" rel="noopener" data-cursor="view">' + cta + ' →</a>') +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  showcase.innerHTML = PROJECTS.map(renderProject).join('') +
    '<article class="h3-card h3-card--cta w3-cta reveal reveal-d2">' +
      '<div style="display:flex;flex-direction:column;gap:14px">' +
        '<p class="h3-card__meta">' + T.ctaMeta + '</p>' +
        '<h3>' + T.ctaTitle + '</h3>' +
        '<p>' + T.ctaText + '</p>' +
      '</div>' +
      '<a href="' + T.ctaHref + '" class="h3-btn h3-btn--lime" data-cursor="book">' + T.ctaBtn + '</a>' +
    '</article>' +
    '<p class="w3-empty" hidden>' + T.empty + '</p>';

  // Filter po vrsti posla
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var cards = Array.prototype.slice.call(showcase.querySelectorAll('.w3-card'));
  var empty = showcase.querySelector('.w3-empty');
  chips.forEach(function(chip) {
    var f = chip.getAttribute('data-filter');
    var n = f === 'all' ? cards.length : cards.filter(function(c) { return c.dataset.cat.split(' ').indexOf(f) > -1; }).length;
    var small = chip.querySelector('small');
    if (small) small.textContent = n;
    chip.addEventListener('click', function() {
      chips.forEach(function(c) { c.setAttribute('aria-pressed', String(c === chip)); });
      var shown = 0;
      cards.forEach(function(card) {
        var ok = f === 'all' || card.dataset.cat.split(' ').indexOf(f) > -1;
        card.hidden = !ok;
        if (ok) { shown++; card.classList.add('is-in'); }
      });
      if (empty) empty.hidden = shown > 0;
    });
  });
}
