"""Pravi strane bloga iz tools/blog/clanci/*.json.

Pokretanje iz korena sajta:  python3 tools/blog/build.py
Objavljuju se samo članci čiji je "date" danas ili ranije (po beogradskom vremenu).
Za proveru drugog dana:      BLOG_DANAS=2026-12-20 python3 tools/blog/build.py
Članci za kasnije se ne prave, a linkovi ka njima ostaju običan tekst dok ne izađu.
"""
import json, os, re, sys, glob, shutil, datetime
from zoneinfo import ZoneInfo

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SITE = "https://www.studio-one.rs"


def head(title, desc, url, prefix, ld, og_type="website"):
    return f"""<!doctype html>
<html lang="sr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{title}</title>
  <meta name="description" content="{desc}" />
  <link rel="canonical" href="{url}" />
  <meta property="og:title" content="{title}" />
  <meta property="og:description" content="{desc}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:type" content="{og_type}" />
  <meta property="og:image" content="{SITE}/assets/og/studio-one-sr.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Studio One — sajtovi, online prodavnice i B2B portali" />
  <meta property="og:site_name" content="Studio One" />
  <meta property="og:locale" content="sr_RS" />
  <meta name="twitter:image" content="{SITE}/assets/og/studio-one-sr.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{title}" />
  <meta name="twitter:description" content="{desc}" />

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,ital,wght@9..144,0,300;9..144,0,400;9..144,1,300;9..144,1,400&family=Inter+Tight:wght@300;400;500;600&display=swap" rel="stylesheet">
  <link rel="icon" href="{prefix}favicon.svg" type="image/svg+xml">

  <link rel="stylesheet" href="{prefix}css/tokens.css">
  <link rel="stylesheet" href="{prefix}css/base.css">
  <link rel="stylesheet" href="{prefix}css/animations.css">
  <link rel="stylesheet" href="{prefix}css/nav.css">
  <link rel="stylesheet" href="{prefix}css/misc.css">
  <link rel="stylesheet" href="{prefix}css/responsive.css">
  <link rel="stylesheet" href="{prefix}css/v3.css">
  <link rel="stylesheet" href="{prefix}css/home-v3.css">
  <link rel="stylesheet" href="{prefix}css/pages-v3.css">
  <link rel="stylesheet" href="{prefix}css/blog.css">
  <link rel="stylesheet" href="{prefix}css/paket.css">
  <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
  <script defer src="/_vercel/insights/script.js"></script>
</head>
<body class="page-usluge page-blog lang-sr">
"""


def nav(prefix, blog_href):
    p = prefix + "pages/"
    return f"""
  <!-- ── CURSOR ─────────────────────────────── -->
  <div class="c-ring" id="cRing"></div>
  <div class="c-dot"  id="cDot"></div>

  <!-- ── NAVIGATION ────────────────────────── -->
  <nav class="nav" id="nav" aria-label="Glavna navigacija">
    <a href="/" class="nav__logo" aria-label="Studio One — naslovna">
      <span class="logo-mark" aria-hidden="true">Stud<span class="logo-i">ı<span class="logo-i__dot"></span></span>o One</span><span class="logo-sr">Studio One</span>
    </a>

    <div class="nav__links">
      <a href="{p}usluge.html">Usluge</a>
      <a href="{p}sistemi.html">Sistemi</a>
      <a href="{p}audit.html">Audit</a>
      <a href="{p}radovi.html">Radovi</a>
      <a href="{p}faq.html">FAQ</a>
      <a href="{blog_href}" class="nav__link--active">Blog</a>
      <a href="{p}kontakt.html">Kontakt</a>
    </div>

    <div class="nav__lang" aria-label="Jezik">
      <span class="nav__lang-item is-active" aria-current="true">SR</span>
      <span class="nav__lang-sep" aria-hidden="true">·</span>
      <a href="{prefix}en/" class="nav__lang-item" hreflang="en">EN</a>
    </div>

    <a href="{p}kontakt.html" class="nav__cta" data-cursor="book">Zakaži poziv</a>

    <button
      class="nav__burger"
      id="navBurger"
      type="button"
      aria-label="Otvori meni"
      aria-expanded="false"
      aria-controls="navMobile">
      <span aria-hidden="true"></span>
      <span aria-hidden="true"></span>
      <span aria-hidden="true"></span>
    </button>
  </nav>

  <nav class="nav__mobile" id="navMobile" aria-label="Mobilni meni" aria-hidden="true">
    <a href="{p}usluge.html">Usluge</a>
    <a href="{p}sistemi.html">Sistemi</a>
    <a href="{p}audit.html">Audit</a>
    <a href="{p}radovi.html">Radovi</a>
    <a href="{p}faq.html">FAQ</a>
    <a href="{blog_href}">Blog</a>
    <a href="{p}kontakt.html">Kontakt</a>

    <div class="nav__mobile-lang" aria-label="Jezik">
      <span class="nav__lang-item is-active" aria-current="true">SR</span>
      <span class="nav__lang-sep" aria-hidden="true">·</span>
      <a href="{prefix}en/" class="nav__lang-item" hreflang="en">EN</a>
    </div>

    <a href="{p}kontakt.html" class="nav__mobile-cta">Zakaži poziv →</a>
  </nav>
"""


def foot(prefix, blog_href, extra_js=""):
    p = prefix + "pages/"
    return f"""
  <!-- ── FOOTER ────────────────────────────── -->
  <footer class="footer">
    <div class="footer__inner">
      <div class="footer__top">
        <div class="footer__brand">
          <div class="footer__brand-name"><span class="logo-mark" aria-hidden="true">Stud<span class="logo-i">ı<span class="logo-i__dot"></span></span>o One</span><span class="logo-sr">Studio One</span></div>
          <p class="footer__brand-desc">
            Studio za izradu, redizajn i razvoj sajtova za brendove koji žele ozbiljan online utisak i jasnu digitalnu osnovu.
          </p>
        </div>
        <div>
          <div class="footer__col-title">Usluge</div>
          <ul class="footer__links">
            <li><a href="{p}izrada-sajtova.html">Izrada sajtova</a></li>
            <li><a href="{p}online-prodavnica.html">Online prodavnica</a></li>
            <li><a href="{p}sistemi.html">Sistemi za firme</a></li>
            <li><a href="{p}b2b-portal.html">B2B portal</a></li>
            <li><a href="{p}usluge.html#redizajn">Redizajn i održavanje</a></li>
            <li><a href="{p}koliko-kosta-izrada-sajta.html">Cene izrade sajta</a></li>
            <li><a href="{p}ciscenje-hakovanog-sajta.html">Hakovan sajt</a></li>
          </ul>
        </div>
        <div>
          <div class="footer__col-title">Studio</div>
          <ul class="footer__links">
            <li><a href="{p}radovi.html">Radovi</a></li>
            <li><a href="{blog_href}">Blog</a></li>
            <li><a href="{p}faq.html">FAQ</a></li>
            <li><a href="{p}kontakt.html">Kontakt</a></li>
          </ul>
        </div>
      </div>
      <div class="footer__bottom">
        <span class="footer__bottom-copy">© Studio One 2026</span>
        <span class="footer__bottom-center">Međunarodno</span>
        <div class="footer__lang">
          <span class="footer__lang-item is-active" aria-current="true">SR</span>
          <span class="footer__lang-sep">·</span>
          <a href="{prefix}en/" class="footer__lang-item">EN</a>
        </div>
      </div>
    </div>
  </footer>

  <!-- ── SCRIPTS ───────────────────────────── -->
  <script src="{prefix}js/cursor.js" defer></script>
  <script src="{prefix}js/nav.js" defer></script>
  <script src="{prefix}js/reveal.js" defer></script>
  <script src="{prefix}js/motion.js" defer></script>
{extra_js}  <script>
    document.addEventListener('DOMContentLoaded', function() {{
      if (typeof initCursor === 'function') initCursor();
      if (typeof initNav    === 'function') initNav();
      if (typeof initReveal === 'function') initReveal();
    }});
  </script>

</body>
</html>
"""


ORG = {"@type": "Organization", "name": "Studio One", "url": SITE + "/"}


DATE = "2026-12-05"          # datum objave za članke koji nemaju svoj "date"
MESECI = ["januar", "februar", "mart", "april", "maj", "jun", "jul", "avgust",
          "septembar", "oktobar", "novembar", "decembar"]
KATEGORIJE = [  # redosled na listi bloga
    ("zastita", "Zaštita sajta"),
    ("napad", "Kad se desi napad"),
    ("ai", "Veštačka inteligencija"),
    ("seo", "Google i SEO"),
    ("poslovanje", "Poslovanje online"),
    ("sistemi", "Sistemi za firme"),
]
POTREBNO = ["slug", "kicker", "title", "h1", "seo_title", "desc", "card", "read",
            "toc", "body", "box_title", "box_text", "related"]


def ucitaj():
    arts = []
    for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__), "clanci", "*.json"))):
        arts += json.load(open(f, encoding="utf-8"))
    slugs = {a["slug"] for a in arts}
    imena = {k for _, k in KATEGORIJE}
    for a in arts:
        nedostaje = [k for k in POTREBNO if k not in a]
        assert not nedostaje, f"{a.get('slug')}: nedostaje {nedostaje}"
        assert a["kicker"] in imena, f"{a['slug']}: nepoznata kategorija {a['kicker']}"
        assert a["related"] in slugs and a["related"] != a["slug"], f"{a['slug']}: related {a['related']}"
        assert a["body"].count("{toc}") == 1, f"{a['slug']}: {{toc}} mora tačno jednom"
        ids = re.findall(r'<h2 id="([^"]+)"', a["body"])
        assert [i for i, _ in a["toc"]] == [i for i in ids if i in dict(a["toc"])], f"{a['slug']}: toc i h2 se ne poklapaju"
        for l in re.findall(r'href="\.\./([^"/]+)/"', a["body"]):
            assert l in slugs, f"{a['slug']}: link na nepostojeći članak {l}"
        a.setdefault("date", DATE)
        y, m, d = a["date"].split("-")
        a["date_label"] = f"{int(d)}. {MESECI[int(m) - 1]} {y}."
    assert len(slugs) == len(arts), "dupli slug"
    return arts


def write(path, html):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(html)


def toc_list(items, indent):
    return "\n".join(f'{indent}<li><a href="#{i}">{t}</a></li>' for i, t in items)


def poziv(a, pre):
    """Dugmad i linkovi uz članak. Članak sa poljem "sistem" vodi na stranu tog sistema,
    a svi ostali na besplatnu proveru sajta."""
    s = a.get("sistem")
    if not s:
        provera = f"{pre}pages/ciscenje-hakovanog-sajta.html#provera"
        return {"box_href": provera, "box_dugme": "Pošaljite adresu sajta →",
                "side_label": "Sadržaj i besplatna provera", "side_naslov": "Besplatna provera sajta",
                "side_tekst": "Pošaljite adresu. Javljamo Vam šta se vidi u Google-u, sa snimkom ekrana.",
                "side_href": provera, "side_dugme": "Pošaljite adresu →",
                "chips": f'<a class="p3-chip" href="{pre}pages/audit.html">Pregled sajta</a><a class="p3-chip" href="{pre}pages/usluge.html#redizajn">Redizajn i održavanje</a>'}
    strana = f"{pre}pages/{s['strana']}.html"
    return {"box_href": f"{pre}pages/kontakt.html?usluga={s['usluga']}", "box_dugme": "Pošaljite upit →",
            "side_label": "Sadržaj i sistem o kome članak govori", "side_naslov": s["ime"],
            "side_tekst": s["opis"], "side_href": strana, "side_dugme": "Pogledajte sistem →",
            "chips": f'<a class="p3-chip" href="{strana}">{s["ime"]}</a><a class="p3-chip" href="{pre}pages/sistemi.html">Svi sistemi</a>'}


def clanak(a, by_slug):
    url = f"{SITE}/blog/{a['slug']}/"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Studio One", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": SITE + "/blog/"},
            {"@type": "ListItem", "position": 3, "name": a["title"], "item": url}]},
        {"@type": "BlogPosting", "headline": a["title"], "description": a["desc"],
         "datePublished": a["date"], "dateModified": a.get("modified", a["date"]), "inLanguage": "sr",
         "mainEntityOfPage": url, "image": SITE + "/assets/og/studio-one-sr.jpg",
         "author": ORG, "publisher": ORG}]}
    rel = by_slug[a["related"]]
    pre = "../../"
    cta = poziv(a, pre)
    inline_toc = f"""<nav class="b3-toc b3-toc--inline" aria-label="Sadržaj članka">
          <p>U ovom članku</p>
          <ol>
{toc_list(a['toc'], '            ')}
          </ol>
        </nav>"""
    body = a["body"].replace("{toc}", inline_toc)
    return head(a["seo_title"], a["desc"], url, pre, ld, "article") + nav(pre, "../") + f"""
  <main>
  <section class="p3-hero">
    <div class="h3-wrap">
      <p class="h3-kicker"><a href="../">Blog</a> · {a['kicker']}</p>
      <h1>{a['h1']}</h1>
      <p class="b3-meta"><span><time datetime="{a['date']}">{a['date_label']}</time></span><span>{a['read']}</span><span>Studio One</span></p>
    </div>
  </section>
  <article class="b3-article">
    <div class="h3-wrap b3-layout">
      <div class="b3-body">
{body}
        <aside class="b3-box">
          <h2>{a['box_title']}</h2>
          <p>{a['box_text']}</p>
          <a href="{cta['box_href']}" class="h3-btn h3-btn--lime" data-cursor="book">{cta['box_dugme']}</a>
        </aside>
      </div>
      <aside class="b3-side" aria-label="{cta['side_label']}">
        <div class="b3-side__inner">
          <nav class="b3-toc b3-toc--side" aria-label="Sadržaj članka">
            <p>U ovom članku</p>
            <ol>
{toc_list(a['toc'], '              ')}
            </ol>
          </nav>
          <div class="b3-side__cta">
            <p class="b3-side__title">{cta['side_naslov']}</p>
            <p>{cta['side_tekst']}</p>
            <a href="{cta['side_href']}" class="h3-btn h3-btn--lime" data-cursor="book">{cta['side_dugme']}</a>
          </div>
        </div>
      </aside>
    </div>
  </article>
  <section class="p3-related"><div class="h3-wrap"><p class="h3-kicker">Pročitajte i</p><nav class="p3-chips" aria-label="Povezane strane"><a class="p3-chip" href="../{rel['slug']}/">{rel['title'].split(':')[0]}</a>{cta['chips']}<a class="p3-chip" href="../">Svi članci</a></nav></div></section>
  </main>
""" + foot(pre, "../", extra_js=f'  <script src="{pre}js/blog.js" defer></script>\n')


def lista(arts):
    url = SITE + "/blog/"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Studio One", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": url}]},
        {"@type": "Blog", "name": "Studio One blog", "url": url, "inLanguage": "sr", "publisher": ORG,
         "blogPost": [{"@type": "BlogPosting", "headline": a["title"], "url": f"{url}{a['slug']}/",
                       "datePublished": a["date"]} for a in arts]}]}
    grupe = [(k, ime, sorted([a for a in arts if a["kicker"] == ime], key=lambda a: a["date"], reverse=True)) for k, ime in KATEGORIJE]
    grupe = [g for g in grupe if g[2]]
    chips = "".join(f'<a class="p3-chip" href="#{k}">{ime} <small>{len(lst)}</small></a>' for k, ime, lst in grupe)
    sekcije = ""
    for k, ime, lst in grupe:
        cards = "\n".join(f"""        <li class="reveal"><a class="b3-card" href="{a['slug']}/">
          <p class="b3-card__meta"><span>{a['kicker']}</span><span>{a['read']}</span></p>
          <h3 class="b3-card__title">{a['title']}</h3>
          <p class="b3-card__text">{a['card']}</p>
          <span class="b3-card__more">Pročitajte →</span>
        </a></li>""" for a in lst)
        sekcije += f"""
  <section class="b3-list" id="{k}">
    <div class="h3-wrap">
      <h2 class="b3-list__title">{ime}</h2>
      <ul class="b3-grid">
{cards}
      </ul>
    </div>
  </section>"""
    pre = "../"
    return head("Blog: sajt, Google i bezbednost za vlasnike firmi | Studio One",
                "Saveti za vlasnike firmi: kako da zaštitite sajt, šta da radite kad Vas hakuju i kako da pratite sajt u Google-u.",
                url, pre, ld) + nav(pre, "./") + f"""
  <main>
  <section class="p3-hero">
    <div class="h3-wrap">
      <p class="h3-kicker">Blog</p>
      <h1>Sajt, Google i bezbednost, <em>bez tehničkog jezika.</em></h1>
      <p class="p3-hero__sub">Kratki vodiči za vlasnike firmi: kako da sami proverite sajt, prepoznate problem i znate šta da tražite od onoga ko ga održava.</p>
      <nav class="p3-chips" aria-label="Kategorije">{chips}</nav>
    </div>
  </section>{sekcije}
  <section class="h3-cta">
    <div class="h3-wrap reveal">
      <h2>Niste sigurni da li je Vaš sajt <em>u redu?</em></h2>
      <p>Pošaljite adresu sajta. Besplatno proveravamo da li se u Google-u vidi nešto što ne pripada Vašem sajtu.</p>
      <div class="h3-cta__actions">
        <a href="../pages/ciscenje-hakovanog-sajta.html#provera" class="h3-btn h3-btn--lime" data-cursor="book">Pošaljite adresu sajta →</a>
        <a href="../pages/audit.html" class="h3-btn h3-btn--line">Šta je pregled sajta</a>
      </div>
    </div>
  </section>
  </main>
""" + foot(pre, "./")


def mapa_sajta(arts):
    p = os.path.join(ROOT, "sitemap.xml")
    s = open(p, encoding="utf-8").read()
    s = re.sub(r"  <url>\n    <loc>https://www\.studio-one\.rs/blog/[^<]*</loc>\n    <lastmod>[^<]*</lastmod>\n  </url>\n", "", s)
    blok = f"  <url>\n    <loc>{SITE}/blog/</loc>\n    <lastmod>{max(a['date'] for a in arts)}</lastmod>\n  </url>\n"
    blok += "".join(f"  <url>\n    <loc>{SITE}/blog/{a['slug']}/</loc>\n    <lastmod>{a.get('modified', a['date'])}</lastmod>\n  </url>\n" for a in arts)
    anchor = f"  <url>\n    <loc>{SITE}/en/</loc>"
    assert anchor in s
    open(p, "w", encoding="utf-8").write(s.replace(anchor, blok + anchor, 1))


def danas():
    return os.environ.get("BLOG_DANAS") or datetime.datetime.now(ZoneInfo("Europe/Belgrade")).date().isoformat()


def samo_objavljeni(arts, dan):
    pub = [a for a in arts if a["date"] <= dan]
    pub_slugs = {a["slug"] for a in pub}

    def link(m):
        return m.group(0) if m.group(1) in pub_slugs else m.group(2)

    for a in pub:
        a["body"] = re.sub(r'<a href="\.\./([^"/]+)/">(.*?)</a>', link, a["body"])
        if a["related"] not in pub_slugs:
            iste = [b["slug"] for b in pub if b["slug"] != a["slug"] and b["kicker"] == a["kicker"]]
            ostali = [b["slug"] for b in pub if b["slug"] != a["slug"]]
            a["related"] = (iste or ostali)[0]
    return pub


if __name__ == "__main__":
    dan = danas()
    sve = ucitaj()
    arts = samo_objavljeni(sve, dan)
    by_slug = {a["slug"]: a for a in arts}
    for a in arts:
        write(f"blog/{a['slug']}/index.html", clanak(a, by_slug))
    for d in glob.glob(os.path.join(ROOT, "blog", "*", "")):
        if os.path.basename(d.rstrip("/")) not in by_slug:
            shutil.rmtree(d)
    write("blog/index.html", lista(arts))
    mapa_sajta(arts)
    sledeci = sorted(a["date"] for a in sve if a["date"] > dan)
    print(f"{dan}: objavljeno {len(arts)} od {len(sve)} članaka; sledeći {sledeci[0] if sledeci else 'nema'}")
