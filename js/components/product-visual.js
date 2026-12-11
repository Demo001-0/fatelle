/* js/components/product-visual.js — Product photo, or a neutral Fatelle placeholder until a photo is added.
   To add a photo: put the file in assets/images/products/ and set `img` (or `imgs`) in js/data/products.js.
   Cut-out photos (transparent background, `cutout: true`) are drawn standing on a soft backdrop instead of being cropped. */
function productSvg(p) {
  return `<div class="ph" style="--ph:${p.bg || "#f1eee5"}" role="img" aria-label="${esc(p.name)}"><img src="../assets/images/brand/logo.png" alt="" width="1920" height="1080"></div>`;
}

/* view = 0 (main) | 1 (second photo) …   alt = text for screen readers ("" when the name is already next to it) */
function productVisual(p, view = 0, alt) {
  const src = (p.imgs && p.imgs[view]) || (view ? null : p.img);
  if (!src) return view ? "" : productSvg(p);
  const a = esc(alt === undefined ? p.name : alt);
  const bad = `PRODUCTS.find(x=>x.id==='${p.id}')`;
  if (p.cutout) {
    const sc = Math.min(1, (p.scale || 1) + .12);
    return `<span class="cutwrap" style="--sc:${sc}"><img class="cut" src="${src}" alt="${a}" loading="lazy" decoding="async" onerror="this.onerror=null;this.parentNode.outerHTML=productSvg(${bad})"></span>`;
  }
  return `<img src="${src}" alt="${a}" loading="lazy" decoding="async" onerror="this.onerror=null;this.outerHTML=productSvg(${bad})">`;
}
