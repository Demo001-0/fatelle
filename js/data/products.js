/* js/data/products.js — Product catalogue (edit here to add / change products)
   بيانات المنتجات — عدّل هنا لإضافة أو تغيير المنتجات
   - cat:    Hijabs | Abayas | Khimars | Sets   (Arabic labels are set in js/core/config.js)
   - img:    path of the product photo, e.g. "assets/images/products/rose-hijab.jpg"  (leave null to show the Fatelle placeholder)
   - imgs:   optional — more photos, e.g. ["…/front.jpg", "…/back.jpg"]. The first is the card photo, the second shows on hover,
             and all of them become the gallery on the product page
   - colors: keys of COLORS in js/core/config.js (drives the colour filter and the colour dots)
   - sizes:  e.g. ["S","M","L","XL"] — leave it out for one-size pieces (hijabs …)
   - family: products with the same family appear as colour swatches on each other's product page
   - new:    true → "جديد" badge
   - cloth:  true → the first (cut-out) photo hangs like fabric and sways / ripples under the mouse (js/features/cloth3d.js; needs WebGL, skipped with reduced motion)
   - bg:     soft tint behind the placeholder
   - the pieces from the home hero rail (js/data/rail-products.js) are added automatically by js/data/catalog.js
   - the first 9 products are the Fatelle Show pieces; the last 8 are sample entries — replace names, prices and descriptions with your real pieces */
const PRODUCTS = [
  /* ---- Fatelle Show pieces (js/data/show-looks.js): photo of the piece alone + the runway model photo ---- */
  { id: "embroidered-abaya-emerald", img: "assets/images/show/products/look-1-green.webp", imgs: ["assets/images/show/products/look-1-green.webp", "assets/images/show/look-1-green.webp"], cutout: true, cloth: true, name: "عباية مطرزة مع حجاب – أخضر زمردي", cat: "Abayas", colors: ["emerald"], sizes: ["S","M","L","XL"], price: 1890, compare: null, available: true, new: true,
    desc: "عباية مفتوحة من كريب ناعم بتطريز ذهبي على الصدر والأكمام وشريط مطرز على الأطراف، تأتي مع حجاب بنفس اللون." },
  { id: "v-neck-abaya-navy", img: "assets/images/show/products/look-2-navy.webp", imgs: ["assets/images/show/products/look-2-navy.webp", "assets/images/show/look-2-navy.webp"], cutout: true, cloth: true, name: "عباية بياقة V مطرزة – كحلي", cat: "Abayas", colors: ["navy"], sizes: ["S","M","L","XL"], price: 1590, compare: null, available: true, new: true,
    desc: "عباية بقصة مستقيمة وياقة V بتطريز ذهبي هادئ على الصدر والأكمام، من قماش خفيف مريح للاستخدام اليومي والمناسبات." },
  { id: "wrap-abaya-sage", img: "assets/images/show/products/look-3-sage.webp", imgs: ["assets/images/show/products/look-3-sage.webp", "assets/images/show/look-3-sage.webp"], cutout: true, cloth: true, name: "عباية ملفوفة بياقة مطرزة – أخضر هادي", cat: "Abayas", colors: ["sage"], sizes: ["S","M","L","XL"], price: 1450, compare: null, available: true, new: true,
    desc: "عباية كتان بقصة ملفوفة وياقة شال مطرزة بخطوط هندسية وحواف بيج، خفيفة وأنيقة." },
  { id: "classic-abaya-beige", img: "assets/images/show/products/look-4-beige.webp", imgs: ["assets/images/show/products/look-4-beige.webp", "assets/images/show/look-4-beige.webp"], cutout: true, cloth: true, name: "عباية كلاسيكية مطرزة – بيج", cat: "Abayas", colors: ["beige"], sizes: ["S","M","L","XL"], price: 1550, compare: null, available: true, new: true,
    desc: "عباية مفتوحة بقماش ساتان كريب بلمعة ناعمة وتطريز نباتي بني على الياقة والأكمام، بلون بيج دافئ." },
  { id: "belted-wrap-abaya-brown", img: "assets/images/show/products/look-5-brown.webp", imgs: ["assets/images/show/products/look-5-brown.webp", "assets/images/show/look-5-brown.webp"], cutout: true, cloth: true, name: "عباية ملفوفة بحزام – بني", cat: "Abayas", colors: ["cocoa"], sizes: ["S","M","L","XL"], price: 1590, compare: null, available: true, new: true,
    desc: "عباية بقصة ملفوفة وحزام لتحديد الخصر، بشريط مطرز على الياقة والواجهة والأكمام، بلون بني غني." },
  { id: "long-coat-set-blue", img: "assets/images/show/products/look-6-blue.webp", imgs: ["assets/images/show/products/look-6-blue.webp", "assets/images/show/look-6-blue.webp"], cutout: true, cloth: true, name: "طقم جاكيت طويل مع فستان داخلي – أزرق هادي", cat: "Abayas", colors: ["powder"], sizes: ["S","M","L","XL"], price: 1650, compare: null, available: true, new: true,
    desc: "جاكيت طويل مفتوح بياقة مطرزة مع فستان داخلي بنفس اللون، بقماش مريح وقصة أنيقة." },
  { id: "belted-abaya-set-burgundy", img: "assets/images/show/products/look-7-burgundy.webp", imgs: ["assets/images/show/products/look-7-burgundy.webp", "assets/images/show/look-7-burgundy.webp"], cutout: true, cloth: true, name: "طقم عباية بحزام مطرز – عنابي", cat: "Abayas", colors: ["burgundy"], sizes: ["S","M","L","XL"], price: 1650, compare: null, available: true, new: true,
    desc: "عباية مفتوحة مع فستان داخلي وحزام مطرز على الخصر وأطراف الأكمام، بلون عنابي غني." },
  { id: "linen-kimono-abaya-terracotta", img: "assets/images/show/products/look-8-terracotta.webp", imgs: ["assets/images/show/products/look-8-terracotta.webp", "assets/images/show/look-8-terracotta.webp"], cutout: true, cloth: true, name: "عباية كتان بأكمام مزدوجة – تيراكوتا", cat: "Abayas", colors: ["terracotta"], sizes: ["S","M","L","XL"], price: 1750, compare: null, available: true, new: true,
    desc: "عباية كتان مفتوحة بأكمام بطبقتين وأشرطة مطرزة على الكتف والصدر وفتحات جانبية، بلون تيراكوتا دافئ." },
  { id: "linen-coat-set-pink", img: "assets/images/show/products/look-9-pink.webp", imgs: ["assets/images/show/products/look-9-pink.webp", "assets/images/show/look-9-pink.webp"], cutout: true, cloth: true, name: "طقم جاكيت كتان مع فستان داخلي – وردي", cat: "Abayas", colors: ["rose"], sizes: ["S","M","L","XL"], price: 1550, compare: null, available: true, new: true,
    desc: "جاكيت كتان طويل بياقة مطرزة وأكمام قابلة للطي مع فستان داخلي بنفس اللون، بدرجة وردي دافئ." },
  /* ---- sample entries ---- */
  { id: "chiffon-hijab-sage", img: null, name: "حجاب شيفون – أخضر هادي", cat: "Hijabs", bg: "#e7eedf", colors: ["sage"], price: 380, compare: null, available: true,
    desc: "حجاب شيفون خفيف وناعم بلون أخضر هادي، ثابت على الرأس وسهل اللف، مناسب للاستخدام اليومي." },
  { id: "jersey-hijab-blush", img: null, name: "حجاب جيرسيه – وردي ناعم", cat: "Hijabs", bg: "#f1eee5", colors: ["blush"], price: 320, compare: 400, available: true,
    desc: "حجاب جيرسيه مريح بملمس قطني مرن لا يحتاج إلى كي، بدرجة وردي ناعمة." },
  { id: "satin-scarf-sand", img: null, name: "إيشارب ساتان – رملي", cat: "Hijabs", bg: "#f3e8d6", colors: ["sand"], price: 450, compare: null, available: true,
    desc: "إيشارب ساتان بلمعة هادئة ولون رملي دافئ، يمنحك إطلالة أنيقة للمناسبات." },
  { id: "everyday-abaya-green", img: null, name: "عباية يومية مفتوحة – أخضر بترولي", cat: "Abayas", bg: "#d9e8e1", colors: ["petrol"], sizes: ["S","M","L","XL"], price: 1450, compare: null, available: true,
    desc: "عباية مفتوحة بقصة واسعة وانسيابية من قماش كريب ناعم، باللون الأخضر البترولي المميز." },
  { id: "belted-abaya-cream", img: null, name: "عباية كريب بحزام – كريمي", cat: "Abayas", bg: "#f4efe3", colors: ["cream"], sizes: ["S","M","L","XL"], price: 1690, compare: 1950, available: true,
    desc: "عباية كريب بحزام يحدد الخصر بشكل أنيق، قماش مريح وغير شفاف، بلون كريمي هادئ." },
  { id: "layered-khimar-rose", img: null, name: "خمار بطبقتين – وردي", cat: "Khimars", bg: "#f1eee5", colors: ["rose"], price: 780, compare: null, available: true,
    desc: "خمار طويل بطبقتين يغطي الصدر والظهر، من قماش خفيف يمنحك الراحة طوال اليوم." },
  { id: "linen-set-sand", img: null, name: "طقم كتان قطعتين – رملي", cat: "Sets", bg: "#f3e8d6", colors: ["sand"], sizes: ["S","M","L","XL"], price: 1280, compare: 1600, available: true,
    desc: "طقم قطعتين من الكتان الخفيف: تونيك طويل مع تنورة واسعة، مثالي للصيف والخروجات." },
  { id: "prayer-set-cream", img: null, name: "طقم صلاة – كريمي", cat: "Sets", bg: "#f4efe3", colors: ["cream"], price: 890, compare: null, available: false,
    desc: "طقم صلاة من قطعتين بقماش قطني ناعم لا يلتصق بالجسم، سهل الارتداء والحمل في السفر." }
];

/* ---- المخزون / Stock — ONE table, edit it whenever inventory changes -------------------------------------------------------
   id → { size: quantity }           (pieces with sizes)      e.g.  "v-neck-abaya-navy": { S: 5, M: 7, L: 0, XL: 3 }
   id → quantity                     (one-size pieces)        e.g.  "chiffon-hijab-sage": 2
   · a size at 0            → crossed out on the product page and the quick-add sheet, cannot be added to the cart
   · a size left ≤ LOW_STOCK → (js/data/catalog.js, default 3) a dot on the size + "باقي قطعتان فقط" under the sizes and in the cart
   · every size at 0         → the whole piece shows "نفدت الكمية" (no need to also set available:false)
   · quantity in the cart is capped at what is left in that size
   · a piece that is NOT listed here is not tracked: always available, no warnings. A size missing from a listed piece counts as 0.
   ⚠ THE NUMBERS BELOW ARE SAMPLE VALUES so the indicators can be seen working — replace them with your real inventory before launch. */
const STOCK = {
  /* Fatelle Show pieces */
  "embroidered-abaya-emerald":      { S: 2, M: 6, L: 4, XL: 1 },
  "v-neck-abaya-navy":              { S: 5, M: 7, L: 0, XL: 3 },
  "wrap-abaya-sage":                { S: 4, M: 2, L: 5, XL: 6 },
  "classic-abaya-beige":            { S: 8, M: 9, L: 6, XL: 5 },
  "belted-wrap-abaya-brown":        { S: 1, M: 4, L: 3, XL: 0 },
  "long-coat-set-blue":             { S: 6, M: 5, L: 4, XL: 2 },
  "belted-abaya-set-burgundy":      { S: 3, M: 8, L: 7, XL: 5 },
  "linen-kimono-abaya-terracotta":  { S: 5, M: 8, L: 6, XL: 4 },
  "linen-coat-set-pink":            { S: 2, M: 5, L: 5, XL: 5 },
  /* hero rail pieces (js/data/rail-products.js) */
  "shirt-set-cream":                { S: 6, M: 8, L: 5, XL: 4 },
  "open-abaya-ash":                 { S: 4, M: 6, L: 2, XL: 5 },
  "open-abaya-cocoa":               { S: 7, M: 9, L: 6, XL: 4 },
  "open-abaya-sage":                { S: 5, M: 5, L: 5, XL: 3 },
  "shirt-set-olive":                { S: 6, M: 7, L: 4, XL: 5 },
  "flared-abaya-ivory":             { S: 3, M: 6, L: 8, XL: 7 },
  "button-abaya-terracotta":        { S: 5, M: 4, L: 6, XL: 2 },
  "wide-leg-set-burgundy":          { S: 4, M: 7, L: 5, XL: 6 },
  "shirt-set-denim":                { S: 8, M: 9, L: 7, XL: 6 }
};
