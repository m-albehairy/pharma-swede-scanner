"""Arabic versions of the product texts.

Every sentence is reduced to a template before translation: numbers become {0}, {1}... and product brand names
become {P}. data/arabic.json maps English templates to Arabic ones. The numbers are always copied from the English
text by code, so a translation cannot change a dose. A product only gets Arabic text for a section when
every sentence in that section is translated; otherwise the page shows the English.
"""
import html, json, re
from pathlib import Path

NUMBER = re.compile(r"\d+(?:[.,]\d+)*(?:\s*[-–]\s*\d+(?:\.\d+)?)?\s?%?")
SPLIT = re.compile(r"(</?(?:p|li|ul|ol)>|<br>|<strong>|</strong>)")


def brands(products):
    """Brand names, longest first: the product name without its dosage form."""
    form = r"\s*(?:Injectable|Oral|Powder|Suspension|Premix|Emulsion|Bolus|W\.?S\.?P\.?|solution|\d[\d.]*\s*%|L\.A)\b.*$"
    names = set()
    for p in products:
        brand = re.sub(form, "", p["name"], flags=re.I).strip(" -–")
        names |= {brand, brand.split(" ")[0]}
    names = {n for n in names if len(n) > 3 and n.lower() not in {"albendazole", "tilmicosin", "levamisole"}}
    alt = "|".join(re.escape(n).replace(r"\-", r"\s*[-–]\s*").replace(r"\ ", r"[\s-]*") for n in sorted(names, key=len, reverse=True))
    return re.compile(rf"(?<![A-Za-z])(?:{alt})(?![A-Za-z])", re.I)


def template(text, brand):
    """English text -> (template, list of product names, list of numbers)."""
    text = re.sub(r"\s+", " ", html.unescape(text)).strip()
    names, numbers = [], []
    text = brand.sub(lambda m: names.append(m[0]) or "{P}", text)
    text = NUMBER.sub(lambda m: numbers.append(m[0].strip()) or "{%d}%s" % (len(numbers) - 1, " " if m[0].endswith(" ") else ""), text)
    return text, names, numbers


def key(t):
    """Same sentence apart from capitals, spacing and closing punctuation -> same key."""
    t = re.sub(r"\s*([:/&().,])\s*", r"\1", t.replace("{P}", "\x00")).lower().replace("\x00", "{P}").replace("–", "-")
    return re.sub(r"\s+", " ", t).strip(" .:;,-*•")


def pieces(body):
    return [s for s in SPLIT.split(body) if s]


def units(products):
    brand, found = brands(products), {}
    for p in products:
        for section, body in p["info"].items():
            for s in pieces(body):
                if not SPLIT.fullmatch(s) and re.search(r"[A-Za-z]", s):
                    t = template(s, brand)[0]
                    if re.search(r"[A-Za-z]", t.replace("{P}", "")):
                        found.setdefault(key(t), t.strip(" .:;,-–*•"))
    return found  # key -> readable English template


FORMS = [("Injectable solution", "محلول للحقن"), ("Oral solution", "محلول عن طريق الفم"), ("Oral suspension", "معلق عن طريق الفم"),
         ("Suspension", "معلق"), ("Emulsion", "مستحلب"), ("Powder", "مسحوق"), ("WSP", "مسحوق قابل للذوبان في الماء"),
         ("W.S.P", "مسحوق قابل للذوبان في الماء"), ("Premix", "بريمكس"), ("Bolus", "بلعة")]
# Arabic nouns after a number: 3 to 10 take the plural, 11 and above the singular with tanween.
COUNTED = {"يوم": ("أيام", "يومًا"), "ساعة": ("ساعات", "ساعة"), "أسبوع": ("أسابيع", "أسبوعًا"), "شهر": ("أشهر", "شهرًا"),
           "مرة": ("مرات", "مرة"), "دقيقة": ("دقائق", "دقيقة")}


def count_nouns(text):
    def fix(m):
        last = float(re.split(r"[-–]", m[2])[-1].replace(",", ".").strip())
        few, many = COUNTED[m[4]]
        return m[1] + m[2] + m[3] + (few if 3 <= last <= 10 else many if last > 10 else m[4])
    return re.sub(r"(^|[^\d.])([\d.,]+(?:\s*[-–]\s*[\d.]+)?)((?:</bdi>)? )(" + "|".join(COUNTED) + r")(?![\u0600-\u06ff])", fix, text)


def isolate(number):
    """Keep ranges and percentages in their written order inside right-to-left text."""
    return number if number.isdigit() else f'<bdi dir="ltr">{number}</bdi>'


def fill(arabic, names, numbers):
    def grouped(m):  # "2 000 000" is one number
        ids = [int(i) for i in re.findall(r"\d", m[0])]
        if all(len(numbers[i]) == 3 for i in ids[1:]):
            return isolate(" ".join(numbers[i] for i in ids))
        return " ".join(isolate(numbers[i]) for i in ids)
    text = html.escape(arabic, quote=False)
    text = re.sub(r"([A-Za-z]+)\{(\d)\}(\+?)", lambda m: f'<bdi dir="ltr">{m[1]}{numbers[int(m[2])]}{m[3]}</bdi>', text)
    text = re.sub(r"\{\d\}(?: \{\d\})+", grouped, text)
    text = re.sub(r"\{(\d)\}", lambda m: isolate(numbers[int(m[1])]), text)
    left = iter(names)
    text = text.replace("{P}", "\0")
    text = re.sub("\0", lambda m: f"<bdi>{html.escape(next(left))}</bdi>", text)
    return count_nouns(text)


class Arabic:
    def __init__(self, products, path):
        data = json.loads(Path(path).read_text("utf-8"))
        self.names, self.texts, self.brand = data["names"], data["texts"], brands(products)
        self.missing = set()

    def phrase(self, source):
        """One piece of text between tags, or None if it has no translation."""
        t, names, numbers = template(source, self.brand)
        if not t:
            return source
        lead = re.match(r"[ .:;,\-–*•]*", t)[0]
        trail = re.search(r"[ .:;,\-–*•]*$", t[len(lead):])[0]
        core = t[len(lead):len(t) - len(trail)]
        if re.search(r"[A-Za-z]", core.replace("{P}", "")):
            arabic = self.texts.get(key(t))
            if arabic is None or sorted(re.findall(r"\{\d\}", arabic)) != sorted(re.findall(r"\{\d\}", t)):
                self.missing.add(t)
                return None
        else:
            arabic = core
        pad = (" " if source[:1].isspace() else ""), (" " if source[-1:].isspace() else "")
        return pad[0] + fill(lead.replace(",", "،") + arabic + trail.replace(",", "،").replace(";", ":"), names, numbers) + pad[1]

    def section(self, body):
        out = [s if SPLIT.fullmatch(s) else self.phrase(s) for s in pieces(body)]
        return None if None in out else count_nouns(re.sub(r" +", " ", "".join(out)).strip())

    def label(self, text):
        t, _, _ = template(text, self.brand)
        return self.texts.get(key(t), "") if text else ""

    def name(self, name):
        for brand in sorted(self.names, key=len, reverse=True):
            if name.lower().startswith(brand.lower()):
                rest = name[len(brand):].lower()
                form = next((a for e, a in FORMS if e.lower() in rest), "")
                return " ".join(x for x in (self.names[brand], form) if x)
        return ""
