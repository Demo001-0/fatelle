/* js/data/catalog.js — builds the final PRODUCTS list and the helpers the storefront uses.
   The pieces that hang on the home-page rail (js/data/rail-products.js) are real products too: they are copied here so they
   appear in the shop, search, product pages and the cart, with their cut-out photos (front + side). New pieces come first.
   Load order on every page: products.js → rail-products.js → config.js → catalog.js */
/* Pages live in /pages, so image paths written in the data files ("assets/images/…", relative to the site root) get "../" in front. */
(() => {
  const fix = s => (typeof s === "string" && s && !/^(?:[a-z][a-z0-9+.-]*:|\/|\.\.\/)/i.test(s)) ? "../" + s : s;
  if (typeof PRODUCTS !== "undefined") PRODUCTS.forEach(p => { if (p.img) p.img = fix(p.img); if (p.imgs) p.imgs = p.imgs.map(fix); });
  if (typeof RAIL_PRODUCTS !== "undefined") RAIL_PRODUCTS.forEach(r => { r.front = fix(r.front); r.side = fix(r.side); });
})();

(() => {
  const SIZES = ["S", "M", "L", "XL"];
  const rail = (typeof RAIL_PRODUCTS !== "undefined" ? RAIL_PRODUCTS : []).map(r => ({
    id: r.id, name: r.name, cat: r.cat || "Abayas", price: r.price, compare: r.compare || null, available: r.available !== false, desc: r.desc || "",
    img: r.front, imgs: [r.front, r.side], cutout: true, scale: r.scale || 1,
    colors: r.colors || [], colorLabel: r.color, swatch: [].concat(r.swatch || []), sizes: SIZES, family: r.family || null,
    new: true, rail: true, bg: "#f1eee5"
  }));
  PRODUCTS.unshift(...rail);
})();

/* ---- dashboard changes: this browser's saved edits, otherwise the published js/data/admin-data.js ---- */
(() => {
  let d; try { d = JSON.parse(localStorage.getItem("ft-admin")); } catch (e) {}
  d = d || window.FT_ADMIN; if (!d) return;
  const rail = typeof RAIL_PRODUCTS !== "undefined" ? RAIL_PRODUCTS : [];
  Object.entries(d.products || {}).forEach(([id, o]) => {
    let p = PRODUCTS.find(x => x.id === id);
    if (!p) { p = { id, colors: [], sizes: ["S","M","L","XL"], compare: null, new: true }; PRODUCTS.unshift(p); }
    Object.assign(p, o);
    if (o.stock && typeof STOCK !== "undefined") STOCK[id] = o.stock;
    const i = rail.findIndex(x => x.id === id);
    if (i < 0) return;
    if (o.hidden && !document.getElementById("view")) rail.splice(i, 1);
    else Object.assign(rail[i], { name: p.name, price: p.price });
  });
})();

/* ---- stock (the table STOCK lives at the end of js/data/products.js) ---- */
const LOW_STOCK = 3;   /* this many or fewer left in a size → "باقي … فقط" warning */
/* pieces left: Infinity when not tracked; a size missing from a tracked piece counts as 0; without a size → total of all sizes */
const stockOf = (p, size) => {
  const s = p && p.stock;
  if (s === undefined || s === null) return Infinity;
  if (typeof s === "number") return s;
  return size ? (s[size] || 0) : Object.values(s).reduce((a, b) => a + b, 0);
};
const stockLow = n => n > 0 && n <= LOW_STOCK;
const stockMsg = n => n <= 0 ? "نفد هذا المقاس" : n === 1 ? "باقي قطعة واحدة فقط" : n === 2 ? "باقي قطعتان فقط" : `باقي ${n} قطع فقط`;
PRODUCTS.forEach(p => {
  if (typeof STOCK !== "undefined" && STOCK[p.id] !== undefined) p.stock = STOCK[p.id];
  if (stockOf(p) <= 0) p.available = false;                 /* every size sold out → the whole piece is sold out */
});
/* size chips (product page + quick add): sold-out sizes are crossed out, nearly-sold-out sizes get a dot */
const sizeBtns = p => p.sizes.map(s => {
  const n = stockOf(p, s), cls = n <= 0 ? "out" : stockLow(n) ? "low" : "", lbl = cls ? `${s} – ${stockMsg(n)}` : s;
  return `<button type="button" role="radio" aria-checked="false" data-size="${s}"${cls ? ` class="${cls}"` : ""}${n <= 0 ? ' aria-disabled="true"' : ""} aria-label="${lbl}">${s}</button>`;
}).join("");

/* what the storefront shows: PRODUCTS (the full list, used by the cart so old carts keep working) minus products without a photo */
const SHELF = PRODUCTS.filter(p => !p.hidden && (SHOW_PRODUCTS_WITHOUT_PHOTO || p.img));

/* ---- colour helpers ---- */
const hexesOf = p => (p.swatch && p.swatch.length ? p.swatch : (p.colors || []).slice(0, 2).map(colorHex));
const dotBg = p => { const h = hexesOf(p); return h.length > 1 ? `linear-gradient(135deg,${h[0]} 50%,${h[1]} 50%)` : (h[0] || "#ccc"); };
const colorLabelOf = p => p.colorLabel || (p.colors || []).map(colorName).join(" و");
/* soft backdrop colour behind cut-out photos: the piece's own colour, very light */
const tintOf = p => hexesOf(p)[0] || p.bg || "#f6acc4";
/* same family = the same design in other colours */
const familyOf = p => p.family ? SHELF.filter(x => x.family === p.family) : [p];
const discountPct = p => p.compare && p.compare > p.price ? Math.round((1 - p.price / p.compare) * 100) : 0;
