"""Pravi engleski blog (en/blog/) iz tools/blog/en/*.md.

Pokretanje iz korena sajta:  python3 tools/blog/build_en.py
Zaglavlje, meni i footer uzima iz en/pages/b2b-portal.html, pa se menjaju na jednom mestu.
Srpski blog pravi build.py; ova skripta ga ne dira.
"""
import datetime, glob, html, json, math, os, re, shutil

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SITE = "https://www.studio-one.rs"
ORG = {"@type": "Organization", "name": "Studio One", "url": SITE + "/en/"}
DEMO = "https://demo-us.studio-one.rs/demo?f=blog"
POLJA = ["title", "h1", "seo_title", "desc", "category", "card", "related", "date", "order",
         "box_title", "box_text", "box_url", "box_button"]


def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'"([^"]*)"', "“\\1”", s).replace("'", "’")
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>', s)
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)


def attr(s):
    return html.escape(s, quote=True)


def tabela(redovi):
    r = [[c.strip() for c in x.strip().strip("|").split("|")] for x in redovi]
    zag, telo = r[0], r[2:]
    th = "".join(f'<th scope="col">{inline(c)}</th>' for c in zag)
    tr = "".join("<tr>" + f'<th scope="row">{inline(x[0])}</th>' +
                 "".join(f'<td data-label="{attr(z)}">{inline(c)}</td>' for z, c in zip(zag[1:], x[1:])) + "</tr>"
                 for x in telo)
    return f'<table class="b3-table"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>'


def telo_clanka(md):
    out, toc, prvi = [], [], True
    for b in re.split(r"\n\s*\n", md.strip()):
        red = b.split("\n")
        if b.startswith("## "):
            t = b[3:].strip()
            i = re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
            if not toc:
                out.append("{toc}")
            toc.append((i, inline(t)))
            out.append(f'<h2 id="{i}">{inline(t)}</h2>')
        elif b.startswith("|"):
            out.append(tabela(red))
        elif b.startswith("- "):
            out.append("<ul>" + "".join(f"<li>{inline(x[2:])}</li>" for x in red) + "</ul>")
        elif re.match(r"\d+\. ", b):
            out.append("<ol>" + "".join(f"<li>{inline(re.sub(r'^[0-9]+[.] ', '', x))}</li>" for x in red) + "</ol>")
        else:
            out.append(f'<p{" class=" + chr(34) + "b3-lead" + chr(34) if prvi else ""}>{inline(b)}</p>')
            prvi = False
    assert len({i for i, _ in toc}) == len(toc), "dupli naslov u članku"
    return "\n        ".join(out), toc


def ucitaj():
    arts = []
    for f in glob.glob(os.path.join(os.path.dirname(__file__), "en", "*.md")):
        _, fm, md = open(f, encoding="utf-8").read().split("---\n", 2)
        a = dict(x.split(": ", 1) for x in fm.strip().split("\n"))
        nedostaje = [k for k in POLJA if k not in a]
        assert not nedostaje, f"{f}: nedostaje {nedostaje}"
        a["slug"] = os.path.basename(f)[:-3]
        a["body"], a["toc"] = telo_clanka(md)
        a["read"] = f"{max(2, math.ceil(len(md.split()) / 220))} min read"
        d = datetime.date.fromisoformat(a["date"])
        a["date_label"] = f"{d:%B} {d.day}, {d.year}"
        arts.append(a)
    arts.sort(key=lambda a: int(a["order"]))
    slugs = {a["slug"] for a in arts}
    for a in arts:
        assert a["related"] in slugs - {a["slug"]}, f"{a['slug']}: related"
    return arts


def okvir():
    """Glava, meni i footer engleske strane, sa adresama od korena sajta."""
    s = open(os.path.join(ROOT, "en/pages/b2b-portal.html"), encoding="utf-8").read()
    s = s.replace("../../pages/b2b-portal.html", "/blog/")
    s = s.replace('href="../blog/"', 'href="/en/blog/"').replace("../../", "/")
    s = re.sub(r'href="(?!https?:|/|#|mailto:)([^"]+)"', r'href="/en/pages/\1"', s)
    s = s.replace(' class="nav__link--active"', "")
    s = s.replace('<a href="/en/blog/">Blog</a>', '<a href="/en/blog/" class="nav__link--active">Blog</a>', 1)
    i, j = s.index("<main>"), s.index("</main>")
    return s[:i], s[j + len("</main>"):]


def strana(title, desc, url, ld, main, og="website", clanak=False):
    gore, dole = okvir()
    t, d = attr(title), attr(desc)
    gore = re.sub(r"<title>.*?</title>", lambda m: f"<title>{t}</title>", gore)
    for k in ('name="description"', 'property="og:description"', 'name="twitter:description"'):
        gore = re.sub(rf'<meta {k} content="[^"]*"', lambda m: f'<meta {k} content="{d}"', gore)
    for k in ('property="og:title"', 'name="twitter:title"'):
        gore = re.sub(rf'<meta {k} content="[^"]*"', lambda m: f'<meta {k} content="{t}"', gore)
    gore = re.sub(r'  <link rel="alternate" hreflang[^>]*>\n', "", gore)
    gore = re.sub(r'<link rel="canonical" href="[^"]*"', f'<link rel="canonical" href="{url}"', gore)
    gore = re.sub(r'<meta property="og:url" content="[^"]*"', f'<meta property="og:url" content="{url}"', gore)
    gore = re.sub(r'<meta property="og:type" content="[^"]*"', f'<meta property="og:type" content="{og}"', gore)
    gore = re.sub(r'<script type="application/ld\+json">.*?</script>',
                  lambda m: f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>', gore, flags=re.S)
    gore = gore.replace('css/pages-v3.css">', 'css/pages-v3.css">\n  <link rel="stylesheet" href="/css/blog.css">')
    gore = re.sub(r'<body class="([^"]*)"', r'<body class="\1 page-blog"', gore)
    if clanak:
        dole = dole.replace("\n</body>", '  <script src="/js/blog.js" defer></script>\n\n</body>')
    return gore + "<main>" + main + "\n  </main>" + dole


def mrvice(*stavke):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": n, "name": i, "item": u} for n, (i, u) in enumerate(stavke, 1)]}


def spoljni(url):
    return "" if url.startswith("/") else ' target="_blank" rel="noopener"'


def clanak(a, po_slugu):
    url = f"{SITE}/en/blog/{a['slug']}/"
    ld = {"@context": "https://schema.org", "@graph": [
        mrvice(("Studio One", SITE + "/en/"), ("Blog", SITE + "/en/blog/"), (a["title"], url)),
        {"@type": "BlogPosting", "headline": a["title"], "description": a["desc"], "datePublished": a["date"],
         "dateModified": a.get("modified", a["date"]), "inLanguage": "en", "mainEntityOfPage": url,
         "image": SITE + "/assets/og/studio-one-en.jpg", "author": ORG, "publisher": ORG}]}
    lista_toc = "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in a["toc"])
    inline_toc = f'<nav class="b3-toc b3-toc--inline" aria-label="Contents"><p>In this article</p><ol>{lista_toc}</ol></nav>'
    rel = po_slugu[a["related"]]
    # Desna kolona sa demoom se na telefonu ne vidi, pa okvir na kraju dobija i link ka demou.
    demo_telefon = "" if a["box_url"] == DEMO else (
        f'\n          <a href="{DEMO}" target="_blank" rel="noopener" class="h3-btn h3-btn--line b3-box__demo">Try the demo</a>')
    main = f"""
  <section class="p3-hero">
    <div class="h3-wrap">
      <p class="h3-kicker"><a href="/en/blog/">Blog</a> · {a['category']}</p>
      <h1>{a['h1']}</h1>
      <p class="b3-meta"><span><time datetime="{a['date']}">{a['date_label']}</time></span><span>{a['read']}</span><span>Studio One</span></p>
    </div>
  </section>
  <article class="b3-article">
    <div class="h3-wrap b3-layout">
      <div class="b3-body">
        {a['body'].replace('{toc}', inline_toc)}
        <aside class="b3-box">
          <h2>{inline(a['box_title'])}</h2>
          <p>{inline(a['box_text'])}</p>
          <a href="{a['box_url']}"{spoljni(a['box_url'])} class="h3-btn h3-btn--lime">{a['box_button']}</a>{demo_telefon}
        </aside>
      </div>
      <aside class="b3-side" aria-label="Contents and demo">
        <div class="b3-side__inner">
          <nav class="b3-toc b3-toc--side" aria-label="Contents"><p>In this article</p><ol>{lista_toc}</ol></nav>
          <div class="b3-side__cta">
            <p class="b3-side__title">See a portal in use</p>
            <p>Open the demo as a customer or as the owner. No password, made-up data.</p>
            <a href="{DEMO}" target="_blank" rel="noopener" class="h3-btn h3-btn--lime">Try the demo →</a>
          </div>
        </div>
      </aside>
    </div>
  </article>
  <section class="p3-related"><div class="h3-wrap"><p class="h3-kicker">Read next</p><nav class="p3-chips" aria-label="Related pages"><a class="p3-chip" href="/en/blog/{rel['slug']}/">{inline(rel['title'])}</a><a class="p3-chip" href="/en/pages/b2b-portal.html">B2B portal</a><a class="p3-chip" href="/en/blog/">All articles</a></nav></div></section>"""
    return strana(a["seo_title"], a["desc"], url, ld, main, "article", True)


def lista(arts):
    url = SITE + "/en/blog/"
    ld = {"@context": "https://schema.org", "@graph": [
        mrvice(("Studio One", SITE + "/en/"), ("Blog", url)),
        {"@type": "Blog", "name": "Studio One blog", "url": url, "inLanguage": "en", "publisher": ORG,
         "blogPost": [{"@type": "BlogPosting", "headline": a["title"], "url": f"{url}{a['slug']}/",
                       "datePublished": a["date"]} for a in arts]}]}
    cards = "\n".join(f"""        <li class="reveal"><a class="b3-card" href="/en/blog/{a['slug']}/">
          <p class="b3-card__meta"><span>{a['category']}</span><span>{a['read']}</span></p>
          <h2 class="b3-card__title">{inline(a['title'])}</h2>
          <p class="b3-card__text">{inline(a['card'])}</p>
          <span class="b3-card__more">Read →</span>
        </a></li>""" for a in arts)
    main = f"""
  <section class="p3-hero">
    <div class="h3-wrap">
      <p class="h3-kicker">Blog</p>
      <h1>B2B ordering for distributors, <em>in plain English.</em></h1>
      <p class="p3-hero__sub">What a portal costs, how it works next to QuickBooks, and how to start without stopping the business.</p>
    </div>
  </section>
  <section class="b3-list">
    <div class="h3-wrap">
      <ul class="b3-grid">
{cards}
      </ul>
    </div>
  </section>
  <section class="h3-cta">
    <div class="h3-wrap reveal">
      <h2>Tell us <em>how you take orders today.</em></h2>
      <p>A few sentences are enough. We write back with whether a portal makes sense for you and what it would cost.</p>
      <div class="h3-cta__actions">
        <a href="/en/pages/contact.html?paket=signature" class="h3-btn h3-btn--lime" data-cursor="send">Write to us →</a>
        <a href="{DEMO}" target="_blank" rel="noopener" class="h3-btn h3-btn--line">Try the demo</a>
      </div>
    </div>
  </section>"""
    return strana("Blog: B2B ordering for distributors | Studio One",
                  "Plain guides for distributors: what a B2B ordering portal costs, how it works with QuickBooks, and how to launch one with a few customers first.",
                  url, ld, main)


def pisi(put, s):
    p = os.path.join(ROOT, put)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(s)


def mapa_sajta(arts):
    p = os.path.join(ROOT, "sitemap.xml")
    s = open(p, encoding="utf-8").read()
    s = re.sub(r"  <url>\n    <loc>https://www\.studio-one\.rs/en/blog/[^<]*</loc>\n    <lastmod>[^<]*</lastmod>\n  </url>\n", "", s)
    adrese = [("", max(a.get("modified", a["date"]) for a in arts))] + [(a["slug"] + "/", a.get("modified", a["date"])) for a in arts]
    blok = "".join(f"  <url>\n    <loc>{SITE}/en/blog/{u}</loc>\n    <lastmod>{d}</lastmod>\n  </url>\n" for u, d in adrese)
    assert "</urlset>" in s
    open(p, "w", encoding="utf-8").write(s.replace("</urlset>", blok + "</urlset>", 1))


if __name__ == "__main__":
    arts = ucitaj()
    po_slugu = {a["slug"]: a for a in arts}
    shutil.rmtree(os.path.join(ROOT, "en", "blog"), ignore_errors=True)
    for a in arts:
        pisi(f"en/blog/{a['slug']}/index.html", clanak(a, po_slugu))
    pisi("en/blog/index.html", lista(arts))
    mapa_sajta(arts)
    print(f"en/blog: {len(arts)} članka")
