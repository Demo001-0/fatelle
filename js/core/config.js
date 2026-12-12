/* js/core/config.js — Store config, Arabic labels and formatting */
const BRAND = "Fatelle";
const FREE_SHIPPING = 2500;
/* false → the storefront (shop, home, search, related) lists only products that have a photo.
   Set it to true to also show the sample products in js/data/products.js that still use the placeholder. */
const SHOW_PRODUCTS_WITHOUT_PHOTO = false;
/* Currency: Saudi riyal. fmt() returns HTML (number + riyal sign, styled in css/components/currency.css) -
   use it with innerHTML. fmtText() is the plain-text twin for aria-labels / alerts. */
const fmtNum = n => Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
const SAR = '<i class="sar" role="img" aria-label="ريال سعودي"></i>';
const fmt = n => `<span class="money"><bdi>${fmtNum(n)}</bdi>${SAR}</span>`;
const fmtText = n => fmtNum(n) + " ر.س";
const FREE_SHIPPING_TXT = fmt(FREE_SHIPPING);

/* category keys (used in URLs) → Arabic labels */
const CAT_AR = { Hijabs: "حجابات", Abayas: "عبايات", Khimars: "خمارات", Sets: "أطقم" };
const catName = c => CAT_AR[c] || c;

/* Arabic plurals */
const plural = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : (n >= 3 && n <= 10) ? `${n} ${few}` : `${n} ${many}`;
const piecesTxt = n => plural(n, "قطعة واحدة", "قطعتان", "قطع", "قطعة");
const productsTxt = n => n === 0 ? "لا توجد منتجات" : plural(n, "منتج واحد", "منتجان", "منتجات", "منتجًا");

/* colours used by the shop filter, the colour dots and the swatches — key → Arabic label + swatch.
   Add a colour here, then use its key in `colors: []` of a product. */
const COLORS = {
  sage:{ ar:"أخضر هادي", hex:"#a3a878" }, olive:{ ar:"زيتوني", hex:"#8a937c" }, petrol:{ ar:"أخضر بترولي", hex:"#1f5a4c" },
  blush:{ ar:"وردي ناعم", hex:"#f6acc4" }, rose:{ ar:"وردي", hex:"#d495aa" },
  cream:{ ar:"كريمي", hex:"#e6dfd0" }, sand:{ ar:"رملي", hex:"#d8bd93" }, beige:{ ar:"بيج", hex:"#d9cdc4" },
  cocoa:{ ar:"كاكاو", hex:"#8c6450" }, terracotta:{ ar:"تيراكوتا", hex:"#b55043" }, burgundy:{ ar:"عنابي", hex:"#6b1a33" },
  ash:{ ar:"رمادي فحمي", hex:"#55565c" }, denim:{ ar:"أزرق", hex:"#4a5a80" }, navy:{ ar:"كحلي", hex:"#1b2238" }, black:{ ar:"أسود", hex:"#141414" },
  emerald:{ ar:"أخضر زمردي", hex:"#14452f" }, powder:{ ar:"أزرق هادي", hex:"#9db4c8" }
};
const colorName = k => (COLORS[k] || {}).ar || k;
const colorHex = k => (COLORS[k] || {}).hex || "#ccc";

/* Arabic-friendly search: ignores diacritics, tatweel, and the alef / yaa / taa-marbuta spelling variants */
const normCh = c => c.toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
const norm = s => [...String(s || "")].map(normCh).join("").replace(/\s+/g, " ").trim();
/* normalised text + a map back to positions in the original (used to highlight search matches) */
function normMap(s){ let n = "", map = []; [...String(s || "")].forEach((c, i) => { const x = normCh(c); for (const ch of x) { n += ch; map.push(i); } }); return { n, map }; }
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* tiny localStorage helper (never throws) */
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
