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
    new: true, rail: true, bg: "#fdf2f6"
  }));
  PRODUCTS.unshift(...rail);
})();

/* what the storefront shows: PRODUCTS (the full list, used by the cart so old carts keep working) minus products without a photo */
const SHELF = PRODUCTS.filter(p => SHOW_PRODUCTS_WITHOUT_PHOTO || p.img);

/* ---- colour helpers ---- */
const hexesOf = p => (p.swatch && p.swatch.length ? p.swatch : (p.colors || []).slice(0, 2).map(colorHex));
const dotBg = p => { const h = hexesOf(p); return h.length > 1 ? `linear-gradient(135deg,${h[0]} 50%,${h[1]} 50%)` : (h[0] || "#ccc"); };
const colorLabelOf = p => p.colorLabel || (p.colors || []).map(colorName).join(" و");
/* soft backdrop colour behind cut-out photos: the piece's own colour, very light */
const tintOf = p => hexesOf(p)[0] || p.bg || "#f6acc4";
/* same family = the same design in other colours */
const familyOf = p => p.family ? SHELF.filter(x => x.family === p.family) : [p];
const discountPct = p => p.compare && p.compare > p.price ? Math.round((1 - p.price / p.compare) * 100) : 0;
