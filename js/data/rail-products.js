/* js/data/rail-products.js — Pieces shown on the hero rail ("أزياء تليق بكِ")
   بيانات قطع الهيرو — عدّل هنا لإضافة قطعة جديدة على الـ Rail

   To add a piece:
   1. Put two cut-out images (transparent background, same height, head at the top) in assets/images/hero/
        <name>-side.webp   → the view that hangs on the rail
        <name>-front.webp  → the view it turns to on hover and in the quick view
   2. Add one entry to RAIL_PRODUCTS below. The rail, the hover flip and the quick view pick it up automatically.

   Entry fields
   - id / name / price  : name is Arabic (English lives in js/core/lang.js), price is a number in Saudi riyals (SAR)
   - cat / family / colors : every piece is ALSO a real shop product (js/data/catalog.js copies it into PRODUCTS), so it shows in
                          the shop, search, product page and cart. cat = Hijabs|Abayas|Khimars|Sets · colors = keys of COLORS in
                          js/core/config.js (used by the colour filter) · family = pieces with the same family show up as colour
                          swatches on each other's product page
   - color / swatch     : colour name and its dot in the quick view (swatch = "#hex", or ["#hex","#hex"] for two-tone)
   - desc               : one short line under the price in the quick view
   - side / front       : image paths
   - pivot              : optional { side, front } — where the hanging cord meets the head, as a fraction (0–1)
                          of the image width. Defaults to 0.5
   - scale / qvScale    : optional — height relative to a full-length piece, on the rail / in the quick view
                          (use for half-body shots). Defaults: 1 / scale + 0.18, never above 1
   - url                : optional page for the "صفحة المنتج" link (defaults to shop.html)

   Empty hangers marked "قريبًا" keep a place free for new pieces: they fill the rail until it holds
   RAIL_MIN_SLOTS pieces, so each product you add replaces one of them. Set RAIL_MIN_SLOTS = 0 to hide them. */
const RAIL_MIN_SLOTS = 8;

const SHAWL_DESC = "عباية مفتوحة بياقة شال وأكمام بأزرار، مع فستان داخلي بنفس اللون.";
const OPEN_DESC = "عباية مفتوحة بقصة انسيابية مع فستان داخلي وحجاب بنفس اللون.";
const SHIRT_DESC = "قميص واسع بأزرار وأكمام مريحة، مع حجاب كحلي.";
const RAIL_PRODUCTS = [
  { id: "shirt-set-cream", cat: "Sets", family: "shirt-set", colors: ["cream","navy"], name: "طقم قميص واسع وحجاب – كريمي وكحلي", price: 1450, color: "كريمي وكحلي", swatch: ["#e8e3da","#1b2238"], desc: SHIRT_DESC, scale: 0.6,
    side: "assets/images/hero/cream-side.webp", front: "assets/images/hero/cream-front.webp", pivot: { side: 0.499, front: 0.488 } },
  { id: "open-abaya-ash", cat: "Abayas", family: "open-abaya", colors: ["ash"], name: "طقم عباية مفتوحة – رمادي فحمي", price: 1450, color: "رمادي فحمي", swatch: "#55565c", desc: SHAWL_DESC,
    side: "assets/images/hero/ash-side.webp", front: "assets/images/hero/ash-front.webp", pivot: { side: 0.442, front: 0.5 } },
  { id: "open-abaya-cocoa", cat: "Abayas", family: "open-abaya", colors: ["cocoa"], name: "طقم عباية مفتوحة – كاكاو", price: 1450, color: "كاكاو", swatch: "#8c6450", desc: SHAWL_DESC,
    side: "assets/images/hero/cocoa-side.webp", front: "assets/images/hero/cocoa-front.webp", pivot: { side: 0.509, front: 0.503 } },
  { id: "open-abaya-sage", cat: "Abayas", family: "open-abaya", colors: ["sage"], name: "طقم عباية مفتوحة – أخضر هادي", price: 1450, color: "أخضر هادي", swatch: "#a3a878", desc: SHAWL_DESC,
    side: "assets/images/hero/sage-side.webp", front: "assets/images/hero/sage-front.webp", pivot: { side: 0.441, front: 0.5 } },
  { id: "shirt-set-olive", cat: "Sets", family: "shirt-set", colors: ["olive","navy"], name: "طقم قميص واسع وحجاب – زيتوني وكحلي", price: 1450, color: "زيتوني وكحلي", swatch: ["#8a937c","#1b2238"], desc: SHIRT_DESC, scale: 0.6,
    side: "assets/images/hero/olive-side.webp", front: "assets/images/hero/olive-front.webp", pivot: { side: 0.498, front: 0.476 } },
  { id: "flared-abaya-ivory", cat: "Abayas", colors: ["cream"], name: "عباية كلوش – كريمي", price: 1690, color: "كريمي", swatch: "#e6dfd0",
    desc: "عباية كلوش واسعة بأكمام مريحة وكبّات عريضة.", scale: 0.85,
    side: "assets/images/hero/ivory-side.webp", front: "assets/images/hero/ivory-front.webp", pivot: { side: 0.487, front: 0.499 } },
  { id: "button-abaya-terracotta", cat: "Abayas", colors: ["terracotta","black"], name: "عباية مفتوحة بأزرار – تيراكوتا وأسود", price: 1590, color: "تيراكوتا وأسود", swatch: ["#b55043", "#141414"],
    desc: "عباية مفتوحة بياقة عالية وأزرار قماش على الصدر، مع فستان داخلي أسود.", scale: 0.85,
    side: "assets/images/hero/terracotta-side.webp", front: "assets/images/hero/terracotta-front.webp", pivot: { side: 0.438, front: 0.484 } },
  { id: "wide-leg-set-burgundy", cat: "Sets", colors: ["burgundy","beige"], name: "طقم عباية مع بنطلون واسع – عنابي", price: 1790, color: "عنابي وبيج", swatch: ["#6b1a33", "#d9cdc4"],
    desc: "عباية مفتوحة وبلوزة داخلية بيج وبنطلون واسع بقماش منقوش بنفس اللون.",
    scale: 0.85,
    side: "assets/images/hero/burgundy-side.webp", front: "assets/images/hero/burgundy-front.webp", pivot: { side: 0.486, front: 0.49 } },
  { id: "shirt-set-denim", cat: "Sets", family: "shirt-set", colors: ["denim","navy"], name: "طقم قميص واسع وحجاب – أزرق وكحلي", price: 1450, color: "أزرق وكحلي", swatch: ["#4a5a80","#1c2649"], desc: SHIRT_DESC, scale: 0.6,
    side: "assets/images/hero/denim-side.webp", front: "assets/images/hero/denim-front.webp", pivot: { side: 0.505, front: 0.49 } }
];
