// node scripts/test_gs1.js
const assert = require("assert");
const { parseCode } = require("../gs1.js");
const ymd = (d) => d && [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
const check = (raw, want) => {
  const r = parseCode(raw);
  const got = r && { ...r, ...(r.expiry && { expiry: ymd(r.expiry) }) };
  assert.deepStrictEqual(got, want, JSON.stringify(raw));
};
const full = { gtin: "6223004940699", expiry: "2029-12-27", batch: "261295", serial: "ES" };
check("]d2016223004940699172912271026129521ES", full);                       // the real Diflam carton
check("]d20106223004940699172912271026129\x1d21ES", { ...full, batch: "26129" });   // correct GS1
check("\x1d01062230049406991729122710261295\x1d21ES", full);
check("(01)06223004940699(17)291227(10)261295(21)ES", full);
check("6223004940699", { gtin: "6223004940699" });
check("06223004940699", { gtin: "6223004940699" });
check("٦٢٢٣٠٠٤٩٤٠٦٩٩", { gtin: "6223004940699" });
check("622 3004 940699", { gtin: "6223004940699" });
check("0106223004940699172902001026", { gtin: "6223004940699", expiry: "2029-2-28", batch: "26" }); // day 00
check("6223004940698", null);                                                // wrong check digit
check("016223004940699179913271026", null);                                  // impossible month
check("https://pharmaswede.com/mobile-app/", null);
check("100001", null);
check("", null);
console.log("gs1: all passed");
