// Reads the text inside a pack code. No page access here, so it can be tested on its own (scripts/test_gs1.js).
//
// Current Pharma Swede cartons are not quite standard GS1. Example:
//   ]d2 01 6223004940699 17 291227 10 261295 21 ES
// - "]d2" is printed as ordinary text;
// - the GTIN has 13 digits, where AI (01) requires 14 (a leading zero);
// - there is no separator between batch (10) and serial (21).
// parseCode() accepts that layout and correct GS1 codes.
(function (root) {
  const GS = "\x1d";
  const DATES = { 11: "made", 13: "packed", 15: "bestBefore", 17: "expiry" };

  function validGtin(s) {
    if (!/^(\d{8}|\d{12,14})$/.test(s)) return false;
    const digits = [...s].reverse().map(Number);
    const sum = digits.slice(1).reduce((t, d, i) => t + d * (i % 2 ? 1 : 3), 0);
    return (10 - (sum % 10)) % 10 === digits[0];
  }

  // Same number whether it was written with 12, 13 or 14 digits.
  const normalise = (gtin) => (gtin.length === 8 ? gtin : gtin.replace(/^0+/, "").padStart(13, "0"));

  function parseDate(yymmdd) {
    const [y, m, d] = [0, 2, 4].map((i) => Number(yymmdd.slice(i, i + 2)));
    const lastDay = new Date(2000 + y, m, 0).getDate();
    if (m < 1 || m > 12 || d > lastDay) return null;
    return new Date(2000 + y, m - 1, d || lastDay); // day 00 means end of month
  }

  function parseFields(rest) {
    const out = {};
    while (rest) {
      if (rest[0] === GS) { rest = rest.slice(1); continue; }
      const ai = rest.slice(0, 2);
      rest = rest.slice(2);
      if (DATES[ai]) {
        const date = /^\d{6}/.test(rest) && parseDate(rest.slice(0, 6));
        if (!date) return null;
        out[DATES[ai]] = date;
        rest = rest.slice(6);
      } else if (ai === "10" || ai === "21") {
        let end = rest.indexOf(GS);
        if (end < 0) end = rest.length;
        // No separator: Pharma Swede batches are 6 digits, followed directly by the serial.
        if (ai === "10" && end === rest.length && /^\d{6}21./.test(rest)) end = 6;
        if (!end || end > 20) return null;
        out[ai === "10" ? "batch" : "serial"] = rest.slice(0, end);
        rest = rest.slice(end);
      } else return null;
    }
    return out;
  }

  function parseCode(raw) {
    let s = String(raw).trim()
      .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x660)
      .replace(/^\][A-Za-z]\d/, "");
    if (/^\(01\)/.test(s)) s = s.replace(/\((\d{2})\)/g, (_, ai, at) => (at ? GS : "") + ai).replace(/^01(\d+)\x1d/, "01$1");
    s = s.replace(/^\x1d+/, "").replace(/[\s-]+(?=\d)/g, (m) => (m.includes(GS) ? GS : ""));
    if (validGtin(s)) return { gtin: normalise(s) };
    if (!s.startsWith("01")) return null;
    for (const length of [14, 13]) {
      const gtin = s.slice(2, 2 + length);
      if (gtin.length !== length || !validGtin(gtin)) continue;
      const fields = parseFields(s.slice(2 + length));
      if (fields) return { gtin: normalise(gtin), ...fields };
    }
    return null;
  }

  root.GS1 = { parseCode, validGtin };
  if (typeof module !== "undefined") module.exports = root.GS1;
})(globalThis);
