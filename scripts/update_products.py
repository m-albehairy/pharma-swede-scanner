#!/usr/bin/env python3
"""Rebuild data/products.js and assets/products/ from the public Pharma Swede catalogue.

Run from anywhere:  python3 scripts/update_products.py [saved-feed.json]
Needs Pillow (pip install pillow). GTINs come from data/gtins.json: {"<13-digit GTIN>": <product id>}.
"""
import html, io, json, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from PIL import Image
from arabic import Arabic

ROOT = Path(__file__).resolve().parent.parent
FEED = "https://pharmaswede.com/wp-json/wc/store/v1/products?per_page=100&page=%d"
SPECIES = ["Cattle", "Calves", "Sheep", "Lambs", "Goats", "Kids", "Camels", "Horses", "Foals",
           "Chickens", "Turkeys", "Rabbits", "Dogs", "Cats"]
FORMS = ["Injectable Solution", "Oral Solution", "Suspension", "Emulsion", "Powder", "Premix", "Bolus"]
SECTIONS = [("composition", r"composition"), ("indication", r"indications?"), ("dose", r"(?:dose|dosage)"),
            ("contra", r"contra-?\s?indications?(?: & warnings)?"), ("side", r"side effects?"),
            ("warnings", r"warnings?"), ("withdrawal", r"withdrawal(?: periods?| time)?"), ("storage", r"storage")]


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                return r.read()
        except OSError:
            if attempt == 2:
                raise


class Clean(HTMLParser):
    """Keep only simple text tags, with no attributes."""
    KEEP = {"p", "ul", "ol", "li", "strong", "br"}

    def __init__(self):
        super().__init__()
        self.out = []

    def handle_starttag(self, tag, attrs):
        tag = {"b": "strong", "h3": "h3"}.get(tag, tag)
        if tag in self.KEEP or tag == "h3":
            self.out.append(f"<{tag}>")

    def handle_endtag(self, tag):
        tag = {"b": "strong"}.get(tag, tag)
        if (tag in self.KEEP or tag == "h3") and tag != "br":
            self.out.append(f"</{tag}>")

    def handle_data(self, data):
        self.out.append(html.escape(re.sub(r"[\s\xa0\ufeff]+", " ", data), quote=False))


def sections(source):
    c = Clean()
    c.feed(source)
    text = "".join(c.out)
    found = []
    for key, name in SECTIONS:
        # Normally a heading is an <h3> or a <strong> that opens a paragraph. Two irregular pages run headings
        # together inside one bold block, so only fall back to a looser match when no proper heading exists.
        name = name.replace("&", "&amp;")
        m = (re.search(rf"(?:<h3>\s*(?:<strong>)?|<p>\s*<strong>)\s*{name}\s*:", text, re.I)
             or re.search(rf"(?:<br>|</p>|(?<=[a-z0-9] ))\s*{name}\s*:", text, re.I))
        if m:
            found.append((m.start(), m.end(), key))
    found.sort()
    result = {}
    for i, (_, end, key) in enumerate(found):
        body = text[end:found[i + 1][0] if i + 1 < len(found) else len(text)]
        result[key] = tidy(body)
    return result


def tidy(body):
    """Balance tags cut by slicing and drop empty elements."""
    out, stack = [], []
    for tok in re.findall(r"<[^>]+>|[^<]+", body.replace("<h3>", "<p>").replace("</h3>", "</p>")):
        if tok == "<br>" or not tok.startswith("<"):
            out.append(tok)
        elif tok.startswith("</"):
            tag = tok[2:-1]
            if tag in stack:
                while stack:
                    t = stack.pop()
                    out.append(f"</{t}>")
                    if t == tag:
                        break
        else:
            stack.append(tok[1:-1])
            out.append(tok)
    out += [f"</{t}>" for t in reversed(stack)]
    s = "".join(out)
    prev = None
    while prev != s:
        prev = s
        s = re.sub(r"<(p|strong|li|ul|ol)>(?:\s|<br>)*</\1>", "", s)
    return re.sub(r"\s+", " ", s).strip()


def figures(withdrawal):
    """Withdrawal times as [label, number, unit], only if every line is plainly "label: number unit".

    Anything else (routes, age groups, "not for dairy animals") returns [] and the page shows the full text.
    """
    out = []
    for line in re.split(r"</?(?:p|li|ul|ol)>|<br>", withdrawal):
        line = html.unescape(re.sub(r"<[^>]+>", "", line)).strip()
        if not line:
            continue
        m = re.fullmatch(r"(?:([^:]{1,32}?)\s*:\s*)?(?:(\d+)\s*(day|hour)s?|(zero)\s+(day|hour)s?)\s*\.?", line, re.I)
        if not m:
            return []
        out.append([re.sub(r"\s+", " ", m[1] or ""), int(m[2] or 0), (m[3] or m[5]).lower()])
    # A line without a label is only clear when it stands alone.
    return out if len(out) == 1 or all(label for label, _, _ in out) else []


def picture(product):
    out = ROOT / "assets/products" / f"{product['id']}.webp"
    if not product["images"]:
        return False
    if not out.exists():
        im = Image.open(io.BytesIO(fetch(product["images"][0]["src"]))).convert("RGBA")
        bg = Image.new("RGBA", im.size, "white")
        bg.alpha_composite(im)
        bg = bg.convert("RGB")
        bg.thumbnail((480, 480))
        bg.save(out, "WEBP", quality=78)
    return True


def main():
    # Optional argument: a saved copy of the feed, to rebuild without downloading it again.
    feed, page = (json.loads(Path(sys.argv[1]).read_text()) if len(sys.argv) > 1 else []), 1
    while not feed or page > 1:
        batch = json.loads(fetch(FEED % page))
        feed += batch
        if len(batch) < 100:
            break
        page += 1
    gtins = {}
    for gtin, pid in json.loads((ROOT / "data/gtins.json").read_text()).items():
        gtins.setdefault(pid, []).append(gtin)
    (ROOT / "assets/products").mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(5) as pool:
        has_image = list(pool.map(picture, feed))

    products = []
    for p, img in zip(feed, has_image):
        cats = [html.unescape(c["name"]).strip("\ufeff ") for c in p["categories"]]
        name = re.sub(r"\s+", " ", html.unescape(p["name"])).strip()
        info = sections(p["description"])
        for key in ("composition", "dose", "indication"):
            if not info.get(key):
                print(f"warning: {name}: no {key} section", file=sys.stderr)
        products.append({
            "id": p["id"], "name": name, "gtins": gtins.pop(p["id"], []), "url": p["permalink"], "image": img,
            "species": [s for s in SPECIES if s in cats],
            "form": next((f for f in FORMS if f in cats), next((f for f in FORMS if f.lower() in name.lower()), "")),
            "wait": figures(info.get("withdrawal", "")),
            "types": [c for c in cats if c not in SPECIES and c not in FORMS], "info": info})
    if gtins:
        sys.exit(f"gtins.json points to unknown product ids: {list(gtins)}")
    arabic = Arabic(products, ROOT / "data/arabic.json")
    for p in products:
        p["nameAr"] = arabic.name(p["name"])
        p["infoAr"] = {k: a for k, v in p["info"].items() if (a := arabic.section(v))}
        p["wait"] = [[label, n, unit, arabic.label(label)] for label, n, unit in p["wait"]]
        if not p["nameAr"]:
            print(f"warning: no Arabic name for {p['name']}", file=sys.stderr)
    for t in sorted(arabic.missing):
        print(f"warning: no Arabic for: {t}", file=sys.stderr)
    products.sort(key=lambda p: p["name"].lower())
    (ROOT / "data/products.js").write_text(
        "window.PRODUCTS = " + json.dumps(products, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf-8")
    print(f"{len(products)} products, {sum(len(p['gtins']) for p in products)} GTINs")


if __name__ == "__main__":
    main()
