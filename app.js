const $ = (id) => document.getElementById(id);
const PRODUCTS = window.PRODUCTS || [];

/* Data. Replace the body of findByGtin with a fetch() to your API when it is ready; it may stay async. */
async function findByGtin(gtin) {
  return PRODUCTS.find((p) => p.gtins.includes(gtin)) || null;
}

/* Text */
const TEXT = {
  en: {
    sampleNote: "Example only, not a real product",
    sample: "Example of the code block printed on the carton. The square code is highlighted.",
    waitHelp: "Time to wait after the last dose",
    other: "العربية", pageTitle: "Pack scanner | Pharma Swede", title: "Scan the square code on the pack",
    scan: "Scan the pack", starting: "Opening camera…", stop: "Stop", light: "Light",
    aim: "Hold the code inside the frame, about 10 to 15 cm away.",
    slow: "Still looking. Try more light, tilt the pack to avoid glare, or take a photo instead.",
    denied: "The camera is blocked. Allow it in your browser settings, or take a photo instead.",
    noCamera: "Live scanning can't run here. Take a photo of the code instead.",
    readerFailed: "The code reader didn't load. Check your connection, or type the number below.",
    otherCode: "That code isn't a product code. Scan the square one next to the GTIN.",
    photo: "Take or choose a photo", reading: "Reading the photo…",
    photoFailed: "No code found in that photo. Move closer, keep it sharp, and try again.",
    searchLabel: "Or type the GTIN or product name", find: "Find",
    empty: "Type the number printed after “GTIN”, or a product name.",
    badNumber: "That number isn't a valid GTIN. Check it against the pack.",
    noMatch: "No product matches that. Check the spelling, or try the active ingredient.",
    back: "Back to scan", again: "Scan another pack",
    unknownTitle: "This product isn't in the list yet",
    unknownText: "The code was read correctly, but this GTIN hasn't been linked to a product. Search by name to see its details.",
    searchName: "Search by name",
    expired: "Expired", expiresOn: "Expires", soon: (n) => (n === 0 ? "Expires today" : n === 1 ? "Expires tomorrow" : `Expires in ${n} days`),
    notExpired: "Not expired", expiry: "Expiry date", made: "Made on", packed: "Packed on", bestBefore: "Best before",
    batch: "Batch", serial: "Serial", gtin: "GTIN",
    composition: "Composition", dose: "Dose", withdrawal: "Withdrawal time", contra: "Do not use when",
    warnings: "Warnings", side: "Side effects", indication: "Used for", storage: "Storage",
    source: "See it on pharmaswede.com",
    disclaimer: "This page reads what is printed on the pack. It does not prove that a pack is genuine. Always follow the leaflet and your veterinarian.",
  },
  ar: {
    sampleNote: "مثال توضيحي فقط، وليس منتجًا حقيقيًا",
    sample: "مثال للبيانات المطبوعة على العبوة مع تمييز الكود المربع.",
    waitHelp: "المدة الواجب انتظارها بعد آخر جرعة",
    other: "English", pageTitle: "قارئ العبوات | فارما سويد", title: "امسح الكود المربع الموجود على العبوة",
    scan: "امسح العبوة", starting: "جارٍ فتح الكاميرا…", stop: "إيقاف", light: "الإضاءة",
    aim: "ضع الكود داخل الإطار على مسافة 10 إلى 15 سم تقريبًا.",
    slow: "ما زال البحث جاريًا. زد الإضاءة، أو أمِل العبوة لتجنب اللمعان، أو التقط صورة.",
    denied: "الكاميرا غير مسموح بها. اسمح بها من إعدادات المتصفح، أو التقط صورة.",
    noCamera: "المسح المباشر غير متاح هنا. التقط صورة للكود بدلًا من ذلك.",
    readerFailed: "لم يتم تحميل قارئ الأكواد. تحقق من الاتصال، أو اكتب الرقم بالأسفل.",
    otherCode: "هذا ليس كود منتج. امسح الكود المربع المجاور لكلمة GTIN.",
    photo: "التقط صورة أو اختر صورة", reading: "جارٍ قراءة الصورة…",
    photoFailed: "لم نجد كودًا في الصورة. اقترب أكثر وتأكد من وضوحها ثم حاول مجددًا.",
    searchLabel: "أو اكتب رقم GTIN أو اسم المنتج", find: "بحث",
    empty: "اكتب الرقم المطبوع بعد كلمة GTIN أو اسم المنتج.",
    badNumber: "رقم GTIN غير صحيح. راجعه على العبوة.",
    noMatch: "لا يوجد منتج مطابق. راجع الكتابة، أو جرّب اسم المادة الفعالة.",
    back: "رجوع إلى المسح", again: "امسح عبوة أخرى",
    unknownTitle: "هذا المنتج غير مضاف بعد",
    unknownText: "تمت قراءة الكود بنجاح، لكن رقم GTIN غير مرتبط بمنتج حتى الآن. ابحث بالاسم لعرض التفاصيل.",
    searchName: "ابحث بالاسم",
    expired: "منتهي الصلاحية", expiresOn: "ينتهي في", soon: (n) => (n === 0 ? "تنتهي الصلاحية اليوم" : n === 1 ? "تنتهي الصلاحية غدًا" : `الأيام المتبقية على انتهاء الصلاحية: ${n}`),
    notExpired: "ساري الصلاحية", expiry: "تاريخ الانتهاء", made: "تاريخ الإنتاج", packed: "تاريخ التعبئة", bestBefore: "يفضل قبل",
    batch: "رقم التشغيلة", serial: "الرقم التسلسلي", gtin: "GTIN",
    composition: "التركيب", dose: "الجرعة", withdrawal: "فترة السحب", contra: "موانع الاستعمال",
    warnings: "تحذيرات", side: "الآثار الجانبية", indication: "دواعي الاستعمال", storage: "التخزين",
    translated: "ترجمة غير رسمية للنص الإنجليزي المنشور من الشركة. عند أي اختلاف، النشرة المرفقة هي المرجع.",
    showEnglish: "عرض النص الإنجليزي", showArabic: "عرض الترجمة العربية",
    source: "عرض المنتج على pharmaswede.com",
    disclaimer: "تعرض هذه الصفحة البيانات المطبوعة على العبوة ولا تثبت أن العبوة أصلية. اتبع دائمًا النشرة الداخلية وتعليمات الطبيب البيطري.",
  },
};
const ARABIC = {
  "Cattle": "أبقار", "Calves": "عجول", "Sheep": "أغنام", "Lambs": "حملان", "Goats": "ماعز", "Kids": "جداء", "Camels": "جمال",
  "Horses": "خيول", "Foals": "أمهار", "Chickens": "دجاج", "Turkeys": "رومي", "Rabbits": "أرانب", "Dogs": "كلاب", "Cats": "قطط",
  "Injectable Solution": "محلول للحقن", "Oral Solution": "محلول عن طريق الفم", "Suspension": "معلق", "Emulsion": "مستحلب",
  "Powder": "مسحوق", "Premix": "بريمكس", "Bolus": "بلعة",
  "Antibiotics": "مضاد حيوي", "Anthelmintic": "طارد للديدان", "Anti-Coccidial": "مضاد للكوكسيديا", "Anti-Inflammatory": "مضاد للالتهابات",
  "Mucolytic": "مذيب للبلغم", "Metabolic Stimulant": "منشط للتمثيل الغذائي", "Anti-Diarrheal": "مضاد للإسهال", "Vitamins & Minerals": "فيتامينات ومعادن",
  "Anti-Bloat": "مضاد للنفاخ", "Anti-Histamine": "مضاد للهيستامين", "Anti-Blood Parasite": "مضاد لطفيليات الدم", "Digestive": "للجهاز الهضمي",
};
const ANIMAL_ICON = {
  Cattle: "cow", Calves: "cow", Sheep: "sheep", Lambs: "sheep", Goats: "goat", Kids: "goat", Camels: "camel", Horses: "horse",
  Foals: "horse", Chickens: "chicken", Turkeys: "turkey", Rabbits: "rabbit", Dogs: "dog", Cats: "cat",
};
// Contraindications sit above the longer texts because they are what must not be missed.
const SECTIONS = ["dose", "withdrawal", "contra", "warnings", "composition", "indication", "side", "storage"];
const OPEN = new Set(["dose", "withdrawal", "contra"]);

const store = { get: () => { try { return localStorage.getItem("pharma-language"); } catch { return null; } },
                set: (v) => { try { localStorage.setItem("pharma-language", v); } catch { /* private mode */ } } };
let lang = store.get() || ((navigator.language || "").startsWith("ar") ? "ar" : "en");
if (!TEXT[lang]) lang = "en";
const t = (key) => TEXT[lang][key];
const term = (word) => (lang === "ar" && ARABIC[word]) || word;
const list = (words) => words.map(term).join(lang === "ar" ? "، " : ", ");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const day = (d) => new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(d);

let hintKey = "";
let errorKey = "";
const setHint = (key) => { hintKey = key; $("hint").textContent = key ? t(key) : ""; };
const setError = (key) => { errorKey = key; $("error").textContent = key ? t(key) : ""; };

function setLanguage(next) {
  lang = next;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t("pageTitle");
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
  $("lang").textContent = t("other");
  $("lang").lang = lang === "ar" ? "en" : "ar";
  setHint(hintKey);
  setError(errorKey);
}
$("lang").addEventListener("click", () => {
  setLanguage(lang === "ar" ? "en" : "ar");
  store.set(lang);
  if (location.hash.length > 1) route(false); else if ($("matches").children.length) showMatches();
});

/* Pages: #c=<code> for a scanned pack, #p=<id> for a product. The phone's Back button returns to the scanner. */
const openCode = (raw) => { location.hash = "c=" + encodeURIComponent(raw); };
let routeId = 0;

async function route(moveFocus = true) {
  const id = ++routeId;
  const [, kind, value] = location.hash.match(/^#([cp])=(.+)$/) || [];
  let pack = null;
  let product = null;
  if (kind === "p") product = PRODUCTS.find((p) => String(p.id) === value);
  if (kind === "c") {
    try { pack = GS1.parseCode(decodeURIComponent(value)); } catch { /* damaged link */ }
    if (pack) product = await findByGtin(pack.gtin);
    if (id !== routeId) return;
  }
  const show = Boolean(pack || product);
  if (show) stopCamera();
  $("home").hidden = show;
  $("result").hidden = !show;
  if (!show) { $("result").replaceChildren(); return; }
  setHint("");
  $("result").innerHTML = resultHtml(product, pack);
  if (moveFocus) { scrollTo(0, 0); $("result").focus({ preventScroll: true }); }
}
addEventListener("hashchange", () => route());

const image = (p, size) => (p.image ? `<img src="assets/products/${p.id}.webp" width="${size}" height="${size}" alt=""${size < 100 ? ' loading="lazy"' : ""}>` : "");

const productName = (p) => (lang === "ar" && p.nameAr ? esc(p.nameAr) : `<bdi lang="en">${esc(p.name)}</bdi>`);
let originalText = false; // Arabic page showing the company's English text

function packHtml(pack) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let verdict = "";
  if (pack.expiry) {
    const left = Math.round((pack.expiry - today) / 864e5);
    const [state, words] = left < 0 ? ["expired", t("expired")] : left <= 90 ? ["soon", t("soon")(left)] : ["ok", t("notExpired")];
    verdict = `<p class="verdict ${state}">${words}</p>`;
  }
  const rows = ["expiry", "bestBefore", "made", "packed", "batch", "serial", "gtin"].filter((k) => pack[k])
    .map((k) => `<dt>${t(k)}</dt><dd>${pack[k] instanceof Date ? day(pack[k]) : `<bdi>${esc(pack[k])}</bdi>`}</dd>`);
  return `<section class="pack">${verdict}<dl>${rows.join("")}</dl></section>`;
}

function animalsHtml(p) {
  if (!p.species.length) return "";
  // The icon paths come from assets/animals.js, a fixed file.
  return `<ul class="animals">${p.species.map((s) =>
    `<li><svg viewBox="0 0 32 32" aria-hidden="true">${ANIMALS[ANIMAL_ICON[s]]}</svg>${term(s)}</li>`).join("")}</ul>`;
}

function waitHtml(p) {
  const amount = (n, unit) => new Intl.NumberFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { style: "unit", unit, unitDisplay: "long" }).format(n);
  const label = (en, ar) => (lang === "ar" && ar) || en.charAt(0).toUpperCase() + en.slice(1);
  return `<section class="wait"><h2>${t("withdrawal")}</h2><p class="note">${t("waitHelp")}</p><ul>${p.wait.map(([name, n, unit, ar]) =>
    `<li>${name ? `<bdi>${esc(label(name, ar))}</bdi>` : ""}<strong>${amount(n, unit)}</strong></li>`).join("")}</ul></section>`;
}

function resultHtml(p, pack) {
  const back = `<a class="back" href="#">${t("back")}</a>`;
  const again = `<button type="button" class="again" data-again>${t("again")}</button>`;
  if (!p) {
    return `${back}<h1>${t("unknownTitle")}</h1>${packHtml(pack)}<p>${t("unknownText")}</p>
      <a class="source" href="#" data-search>${t("searchName")}</a>${again}`;
  }
  // p.info is HTML cleaned by scripts/update_products.py (plain text tags only, no attributes).
  const arabic = lang === "ar" && !originalText;
  const info = SECTIONS.filter((k) => p.info[k] && !(k === "withdrawal" && p.wait.length)).map((k) =>
    `<details${OPEN.has(k) ? " open" : ""}><summary>${t(k)}</summary>${arabic && p.infoAr[k]
      ? `<div class="text">${p.infoAr[k]}</div>` : `<div class="text" lang="en" dir="ltr">${p.info[k]}</div>`}</details>`);
  return `${back}
    <div class="product">${image(p, 116)}<div>
      <h1>${productName(p)}</h1>${lang === "ar" && p.nameAr ? `<p><bdi lang="en">${esc(p.name)}</bdi></p>` : ""}
      <p>${list(p.types)}</p></div></div>
    ${animalsHtml(p)}
    ${pack ? packHtml(pack) : ""}
    ${p.wait.length ? waitHtml(p) : ""}
    ${lang === "ar" ? `<p class="note">${t("translated")}
      <button type="button" class="link" data-original>${t(originalText ? "showArabic" : "showEnglish")}</button></p>` : ""}
    <section class="info">${info.join("")}</section>
    <a class="source" href="${esc(p.url)}">${t("source")}</a>${again}`;
}

$("result").addEventListener("click", (e) => {
  if (e.target.closest("[data-again]")) { location.hash = ""; $("home").hidden = false; startCamera(); }
  if (e.target.closest("[data-original]")) {
    originalText = !originalText;
    route(false).then(() => $("result").querySelector("[data-original]")?.focus({ preventScroll: true }));
  }
  if (e.target.closest("[data-search]")) { $("home").hidden = false; $("q").value = ""; $("q").focus(); }
});

/* Search */
const plain = (s) => s.toLowerCase().replace(/<[^>]+>/g, " ")
  .replace(/[\u064b-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي") // spelling variants
  .replace(/[^a-z0-9%.\u0621-\u064a]+/g, " ").trim();
const index = PRODUCTS.map((p) => ({ p, name: plain(p.name + " " + p.nameAr), all: plain([p.name, p.nameAr, p.info.composition, p.infoAr.composition].join(" ")) }));
const isNumber = (s) => /^[\d٠-٩\s-]+$/.test(s);

function matches(query) {
  const words = plain(query).split(" ").filter(Boolean);
  if (!words.length) return [];
  return index.filter((e) => words.every((w) => e.all.includes(w)))
    .sort((a, b) => b.name.includes(words[0]) - a.name.includes(words[0])).map((e) => e.p);
}
function showMatches() {
  const query = $("q").value.trim();
  const found = query.length < 2 || isNumber(query) ? [] : matches(query);
  $("matches").innerHTML = found.map((p) =>
    `<li><a href="#p=${p.id}">${image(p, 56)}<span>${productName(p)}<small>${list(p.species)}</small></span></a></li>`).join("");
  return found;
}
$("q").addEventListener("input", () => { setError(""); showMatches(); });
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const query = $("q").value.trim();
  if (!query) { setError("empty"); $("q").focus(); return; }
  if (GS1.parseCode(query)) { openCode(query); return; }
  const found = showMatches();
  if (found.length === 1) location.hash = "p=" + found[0].id;
  else setError(found.length ? "" : isNumber(query) ? "badNumber" : "noMatch");
});

/* Code readers. Phones with a built-in reader (most Android) use it; others, including iPhone, load ZXing. */
let nativeReader;
async function getNative() {
  if (nativeReader === undefined) {
    nativeReader = null;
    try {
      const have = await BarcodeDetector.getSupportedFormats();
      if (have.includes("data_matrix")) {
        const want = ["data_matrix", "ean_13", "ean_8", "upc_a", "code_128", "qr_code"].filter((f) => have.includes(f));
        const detector = new BarcodeDetector({ formats: want });
        nativeReader = async (canvas) => (await detector.detect(canvas)).map((c) => c.rawValue);
      }
    } catch { /* not available in this browser */ }
  }
  return nativeReader;
}

let zxingLoading;
function getZxing() {
  zxingLoading ??= (async () => {
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "vendor/zxing-reader.js";
      s.onload = resolve;
      s.onerror = reject;
      document.head.append(s);
    });
    await ZXingWASM.prepareZXingModule({ overrides: { locateFile: (file) => "vendor/" + file }, fireImmediately: true });
    return async (canvas) => {
      const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
      const codes = await ZXingWASM.readBarcodes(pixels, {
        formats: ["DataMatrix", "EAN13", "EAN8", "UPCA", "Code128", "QRCode"], textMode: "Plain", tryHarder: true, maxNumberOfSymbols: 4,
      });
      return codes.filter((c) => c.isValid).map((c) => c.text);
    };
  })().catch((err) => { zxingLoading = undefined; throw err; });
  return zxingLoading;
}

/* Camera */
const video = $("video");
let session = 0; // goes up on every start and stop, so late camera or reader results are ignored
let stream = null;

function stopCamera() {
  session++;
  stream?.getTracks().forEach((track) => track.stop());
  stream = null;
  video.srcObject = null;
  $("torch").hidden = true;
  $("finder").dataset.state = "idle";
  $("scan").textContent = t("scan");
}

async function startCamera() {
  stopCamera();
  const mine = session;
  setError("");
  if (!navigator.mediaDevices?.getUserMedia) { setHint("noCamera"); return; }
  setHint("");
  $("finder").dataset.state = "starting";
  $("scan").textContent = t("starting");

  const native = await getNative();
  const zxing = native ? null : getZxing();
  zxing?.catch(() => {}); // handled below, once the camera is open
  let opened;
  try {
    opened = await navigator.mediaDevices.getUserMedia({
      audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
  } catch (err) {
    if (mine === session) { stopCamera(); setHint(err.name === "NotFoundError" ? "noCamera" : "denied"); }
    return;
  }
  if (mine !== session) { opened.getTracks().forEach((track) => track.stop()); return; }
  stream = opened;
  video.srcObject = stream;
  $("finder").dataset.state = "live";
  setHint("aim");
  const track = stream.getVideoTracks()[0];
  const can = track.getCapabilities?.() || {};
  if (can.focusMode?.includes("continuous")) track.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(() => {});
  if (can.torch) {
    let on = false;
    $("torch").hidden = false;
    $("torch").onclick = () => { on = !on; track.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {}); };
  }
  try {
    await video.play();
    await scanLoop(mine, native || (await zxing));
  } catch {
    if (mine === session) { stopCamera(); setHint("readerFailed"); }
  }
}

async function scanLoop(mine, reader) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const started = Date.now();
  let slow = false;
  let second = null; // ZXing joins in if the built-in reader struggles with the dot-printed code
  for (let n = 0; mine === session; n++) {
    if (video.videoWidth) {
      const side = Math.min(video.videoWidth, video.videoHeight);
      canvas.width = canvas.height = Math.min(side, 1080);
      context.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
      const texts = await (second && n % 2 ? second : reader)(canvas).catch(() => []);
      if (mine !== session) return;
      const good = texts.find((text) => GS1.parseCode(text));
      if (good) {
        navigator.vibrate?.(60);
        stopCamera();
        openCode(good);
        return;
      }
      if (texts.length) setHint("otherCode");
      if (!slow && Date.now() - started > 6000) {
        slow = true;
        if (!texts.length) setHint("slow");
        if (reader === nativeReader) getZxing().then((z) => { second = z; }, () => {});
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
}

$("scan").addEventListener("click", startCamera);
$("stop").addEventListener("click", () => { stopCamera(); setHint(""); });
document.addEventListener("visibilitychange", () => { if (document.hidden && stream) { stopCamera(); setHint(""); } });

/* Photo: works even where live camera access does not (blocked permission, no HTTPS). */
$("photo").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  stopCamera();
  const mine = session;
  setHint("reading");
  let reader;
  try { reader = await getZxing(); } catch { reader = await getNative(); }
  if (mine !== session) return;
  if (!reader) { setHint("readerFailed"); return; }
  let texts = [];
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    for (const size of [1600, 3000]) {
      const scale = Math.min(1, size / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      texts = await reader(canvas);
      if (texts.some((text) => GS1.parseCode(text)) || scale === 1) break;
    }
  } catch { /* unreadable image: reported below */ }
  URL.revokeObjectURL(url);
  if (mine !== session) return;
  const good = texts.find((text) => GS1.parseCode(text));
  if (good) openCode(good);
  else setHint(texts.length ? "otherCode" : "photoFailed");
});

setLanguage(lang);
route(false);
