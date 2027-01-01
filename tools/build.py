"""Builds the article pages, article lists, home-page article blocks and sitemap.xml.

Edit tools/content/design-N.txt, then run:  python tools/build.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://taraneh2abd.github.io/dr-mousavi-demo/"
DATE_ISO, DATE_FA = "2027-01-01", "۱۱ دی ۱۴۰۵"
NAME = "دکتر سحر موسوی شوشتری"

DESIGNS = {
    "1": {"list_title": "مقالات پوست، مو و زیبایی", "heading": "راهنماهای کامل درمان‌ها",
          "list_desc": "راهنماهای کامل فیلر، بایواستیمولیتور، ویرچو، هایفو، سلول بنیادی و لیزر CO2."},
    "2": {"list_title": "مقایسه‌ی روش‌های زیبایی", "heading": "کدام روش؟ مقایسه‌ها",
          "list_desc": "مقایسه‌ی فیلر و بایواستیمولیتور، ویرچو و هایفو، لیزر CO2 و ویرچو، PRP و سلول بنیادی."},
    "3": {"list_title": "مراقبت بعد از درمان", "heading": "مراقبت و پیگیری",
          "list_desc": "مراقبت بعد از فیلر، ویرچو، هایفو و لیزر CO2 و راهنمای ریزش مو."},
}

SOURCES = {
    "fda-filler": ("FDA: Dermal Fillers (Soft Tissue Fillers)", "https://www.fda.gov/medical-devices/aesthetic-cosmetic-devices/dermal-fillers-soft-tissue-fillers"),
    "plla-review": ("PubMed: Efficacy and Safety of Poly-L-Lactic Acid in Facial Aesthetics, systematic review", "https://pubmed.ncbi.nlm.nih.gov/39339028/"),
    "caha-review": ("PubMed: Calcium hydroxylapatite, a review on safety and complications", "https://pubmed.ncbi.nlm.nih.gov/28247924/"),
    "rf-safety": ("ASLMS و ASDS: بیانیه درباره‌ی اطلاعیه‌ی ایمنی FDA درباره‌ی RF Microneedling", "https://www.aslms.org/about-aslms/media-center/news/2025/12/08/fda-safety-communication-on-rf-microneedling"),
    "hifu-review": ("PubMed: Microfocused Ultrasound for Facial Skin Tightening, systematic review (2023)", "https://pubmed.ncbi.nlm.nih.gov/36674277/"),
    "hifu-review2": ("PubMed: HIFU in Skin Tightening and Body Contouring, systematic review (2025)", "https://pubmed.ncbi.nlm.nih.gov/40184185/"),
    "fda-regen": ("FDA: Consumer Alert on Stem Cells and Exosomes", "https://www.fda.gov/vaccines-blood-biologics/consumers-biologics/consumer-alert-regenerative-medicine-products-including-stem-cells-and-exosomes"),
    "stem-review": ("PubMed: Stem cells and related products in androgenetic alopecia, systematic review (2026)", "https://pubmed.ncbi.nlm.nih.gov/41987228/"),
    "exo-review": ("PubMed: Exosomes and Hair Regeneration, systematic review (2025)", "https://pubmed.ncbi.nlm.nih.gov/40955427/"),
    "aad-hair": ("American Academy of Dermatology: Hair loss, diagnosis and treatment", "https://www.aad.org/public/diseases/hair-loss/treatment/diagnosis-treat"),
    "aad-scar": ("American Academy of Dermatology: laser treatment for scars", "https://www.aad.org/public/cosmetic/scars-stretch-marks/laser-treatment-scar"),
}

esc = lambda s: html.escape(s, quote=True)
plain = lambda s: s.replace("**", "")


def inline(s):
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", esc(s))


def parse(design):
    text = (ROOT / f"tools/content/design-{design}.txt").read_text(encoding="utf-8")
    out = []
    for block in re.split(r"^=== ", text, flags=re.M)[1:]:
        head, body = block.split("\n\n", 1)
        lines = head.split("\n")
        a = {"slug": lines[0].strip(), "design": design}
        for line in lines[1:]:
            k, v = line.split(": ", 1)
            a[k] = v.strip()
        main, *faq = re.split(r"^\? ", body, flags=re.M)
        a["body"] = main.strip()
        a["faq"] = [(q.split("\n", 1)[0].strip(), " ".join(q.split("\n")[1:]).strip()) for q in faq]
        out.append(a)
    return out


def render(body):
    out, toc, lines, i = [], [], body.split("\n"), 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
        elif line.startswith("## ") or line.startswith("### "):
            level, title = (2, line[3:]) if line.startswith("## ") else (3, line[4:])
            anchor = f"s{len(toc) + 1}"
            if level == 2:
                toc.append((anchor, title))
                out.append(f'<h2 id="{anchor}">{inline(title)}</h2>')
            else:
                out.append(f"<h3>{inline(title)}</h3>")
            i += 1
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            th = "".join(f'<th scope="col">{inline(c)}</th>' for c in rows[0])
            tr = "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in rows[1:])
            out.append(f'<div class="table"><table><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>')
        elif line.startswith("- ") or re.match(r"\d+\. ", line):
            tag, pat = ("ul", r"- ") if line.startswith("- ") else ("ol", r"\d+\. ")
            items = []
            while i < len(lines) and re.match(pat, lines[i]):
                items.append(f"<li>{inline(re.sub('^' + pat, '', lines[i]))}</li>")
                i += 1
            out.append(f"<{tag}>{''.join(items)}</{tag}>")
        elif line.startswith("> "):
            out.append(f'<p class="warn">{inline(line[2:])}</p>')
            i += 1
        else:
            out.append(f"<p>{inline(line)}</p>")
            i += 1
    return "\n".join(out), toc


def url(a):
    return f"{BASE}design-{a['design']}/articles/{a['slug']}.html"


def jsonld(data):
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace("<", "\\u003c") + "</script>"


def crumbs(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}


def page(design, title, desc, canonical, body, ld, og_type="article"):
    return f"""<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="{og_type}">
<meta property="og:locale" content="fa_IR">
<meta property="og:site_name" content="{NAME}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{BASE}assets/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="../../assets/fonts/vazirmatn.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../../assets/common.css">
<link rel="stylesheet" href="../../assets/article.css">
<script src="../../assets/js/article-theme.js" data-design="{design}"></script>
<script src="../../assets/js/analytics.js" defer></script>
{jsonld({"@context": "https://schema.org", "@graph": ld})}
</head>
<body class="d{design}">
<header class="a-top"><div class="a-wrap">
<a class="a-brand" href="../">{NAME}</a>
<nav aria-label="اصلی"><a href="../">خانه</a><a href="./">مقالات</a><a href="../#contact">تماس و نوبت</a></nav>
</div></header>
<main class="a-wrap">
{body}
</main>
<footer class="a-foot"><div class="a-wrap">
<p><a href="../">{NAME}</a> — پوست، مو و زیبایی · تهران، زعفرانیه، مقدس اردبیلی، پلاک ۱۵۸، ساختمان مهر، واحد ۵۲۷ · <a href="tel:02122039155">۰۲۱-۲۲۰۳۹۱۵۵</a></p>
<p><a href="../../design-1/articles/">راهنماهای درمان</a> · <a href="../../design-2/articles/">مقایسه‌ی روش‌ها</a> · <a href="../../design-3/articles/">مراقبت بعد از درمان</a></p>
</div></footer>
</body>
</html>
"""


def card(a, prefix):
    return f'<a class="a-card" href="{prefix}{a["slug"]}.html"><b>{esc(a["h1"])}</b><span>{esc(a["desc"])}</span></a>'


def main():
    arts = {d: parse(d) for d in DESIGNS}
    index = {f"{a['design']}/{a['slug']}": a for group in arts.values() for a in group}
    urls = [BASE + "design-1/"]

    for d, group in arts.items():
        folder = ROOT / f"design-{d}/articles"
        folder.mkdir(exist_ok=True)
        cfg = DESIGNS[d]
        list_url = f"{BASE}design-{d}/articles/"
        for a in group:
            body, toc = render(a["body"])
            related = [index[k.strip()] for k in a["related"].split(",")]
            rel = "".join(card(r, "" if r["design"] == d else f"../../design-{r['design']}/articles/") for r in related)
            faq = "".join(f'<details class="qa" open><summary><h3>{esc(q)}</h3></summary><p>{inline(x)}</p></details>' for q, x in a["faq"])
            src = "".join(f'<li><a href="{SOURCES[k.strip()][1]}" rel="noopener" target="_blank" dir="auto">{esc(SOURCES[k.strip()][0])}</a></li>' for k in a["sources"].split(","))
            toc_html = "".join(f'<li><a href="#{i}">{esc(t)}</a></li>' for i, t in toc) + '<li><a href="#faq">پرسش‌های متداول</a></li>'
            words = len(plain(a["body"] + " ".join(q + x for q, x in a["faq"])).split())
            mins = str(max(2, round(words / 200))).translate(str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹"))
            content = f"""<nav class="crumbs" aria-label="مسیر"><a href="../">{NAME}</a> › <a href="./">{cfg['list_title']}</a> › <span>{esc(a['short'])}</span></nav>
<article>
<h1>{esc(a['h1'])}</h1>
<p class="meta">انتشار: <time datetime="{DATE_ISO}">{DATE_FA}</time> · زمان مطالعه: {mins} دقیقه</p>
<p class="review">این مقاله برای آگاهی عمومی است، هنوز به تأیید پزشک نرسیده و جایگزین معاینه و مشاوره‌ی حضوری نیست. نتیجه‌ی درمان‌ها در افراد مختلف یکسان نیست.</p>
<nav class="toc" aria-label="فهرست مطالب"><b>آنچه می‌خوانید</b><ol>{toc_html}</ol></nav>
{body}
<section class="faq" id="faq"><h2>پرسش‌های متداول درباره‌ی {esc(a['short'])}</h2>{faq}</section>
<aside class="cta"><b>درباره‌ی وضعیت خودتان سؤال دارید؟</b><p>برای مشاوره‌ی حضوری با مطب {NAME} تماس بگیرید.</p><a href="tel:02122039155">۰۲۱-۲۲۰۳۹۱۵۵</a></aside>
<section class="sources"><h2>منابع</h2><ul>{src}</ul></section>
</article>
<section class="related"><h2>مطالب مرتبط</h2><div class="a-grid">{rel}</div></section>"""
            ld = [
                {"@type": "MedicalWebPage", "@id": url(a) + "#page", "url": url(a), "name": a["title"], "headline": a["h1"],
                 "description": a["desc"], "inLanguage": "fa-IR", "datePublished": DATE_ISO, "dateModified": DATE_ISO,
                 "keywords": a["keyword"], "image": BASE + "assets/img/og.jpg",
                 "publisher": {"@type": "Organization", "name": "مطب " + NAME, "url": BASE + "design-1/"},
                 "citation": [SOURCES[k.strip()][1] for k in a["sources"].split(",")]},
                crumbs([(NAME, BASE + "design-1/"), (cfg["list_title"], list_url), (a["short"], url(a))]),
                {"@type": "FAQPage", "mainEntity": [
                    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": plain(x)}} for q, x in a["faq"]]},
            ]
            (folder / f"{a['slug']}.html").write_text(page(d, a["title"], a["desc"], url(a), content, ld), encoding="utf-8")
            urls.append(url(a))

        others = "".join(f'<li><a href="../../design-{o}/articles/">{DESIGNS[o]["list_title"]}</a></li>' for o in DESIGNS if o != d)
        content = f"""<nav class="crumbs" aria-label="مسیر"><a href="../">{NAME}</a> › <span>{cfg['list_title']}</span></nav>
<h1>{cfg['list_title']}</h1>
<p>{cfg['list_desc']}</p>
<div class="a-grid">{''.join(card(a, '') for a in group)}</div>
<h2>بیشتر بخوانید</h2><ul>{others}</ul>"""
        ld = [{"@type": "CollectionPage", "url": list_url, "name": cfg["list_title"], "inLanguage": "fa-IR"},
              crumbs([(NAME, BASE + "design-1/"), (cfg["list_title"], list_url)])]
        (folder / "index.html").write_text(
            page(d, f"{cfg['list_title']} | {NAME}", cfg["list_desc"], list_url, content, ld, "website"), encoding="utf-8")
        urls.append(list_url)

        # article block on the home page, between the markers
        home = ROOT / f"design-{d}/index.html"
        cards = "".join(card(a, "articles/") for a in group)
        block = (f'<!-- articles:start -->\n<section class="home-articles" id="articles">\n<h2>{cfg["heading"]}</h2>\n'
                 f'<div class="a-grid">{cards}</div>\n<p class="all"><a href="articles/">همه‌ی مقالات ←</a></p>\n</section>\n<!-- articles:end -->')
        text = home.read_text(encoding="utf-8")
        text, n = re.subn(r"<!-- articles:start -->.*?<!-- articles:end -->", lambda m: block, text, flags=re.S)
        assert n == 1, f"markers missing in {home}"
        home.write_text(text, encoding="utf-8")

    items = "".join(f"<url><loc>{u}</loc><lastmod>{DATE_ISO}</lastmod></url>\n" for u in urls)
    (ROOT / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{items}</urlset>\n', encoding="utf-8")
    print(len(urls), "URLs in sitemap;", len(index), "articles")


if __name__ == "__main__":
    main()
