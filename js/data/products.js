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
   - bg:     soft tint behind the placeholder
   - the pieces from the home hero rail (js/data/rail-products.js) are added automatically by js/data/catalog.js
   - these 8 products are sample entries — replace names, prices and descriptions with your real pieces */
const PRODUCTS = [
  { id: "chiffon-hijab-sage", img: null, name: "حجاب شيفون – أخضر هادي", cat: "Hijabs", bg: "#e7eedf", colors: ["sage"], price: 380, compare: null, available: true,
    desc: "حجاب شيفون خفيف وناعم بلون أخضر هادي، ثابت على الرأس وسهل اللف، مناسب للاستخدام اليومي." },
  { id: "jersey-hijab-blush", img: null, name: "حجاب جيرسيه – وردي ناعم", cat: "Hijabs", bg: "#fbe4ec", colors: ["blush"], price: 320, compare: 400, available: true,
    desc: "حجاب جيرسيه مريح بملمس قطني مرن لا يحتاج إلى كي، بدرجة وردي ناعمة." },
  { id: "satin-scarf-sand", img: null, name: "إيشارب ساتان – رملي", cat: "Hijabs", bg: "#f3e8d6", colors: ["sand"], price: 450, compare: null, available: true,
    desc: "إيشارب ساتان بلمعة هادئة ولون رملي دافئ، يمنحك إطلالة أنيقة للمناسبات." },
  { id: "everyday-abaya-green", img: null, name: "عباية يومية مفتوحة – أخضر بترولي", cat: "Abayas", bg: "#d9e8e1", colors: ["petrol"], sizes: ["S","M","L","XL"], price: 1450, compare: null, available: true,
    desc: "عباية مفتوحة بقصة واسعة وانسيابية من قماش كريب ناعم، باللون الأخضر البترولي المميز." },
  { id: "belted-abaya-cream", img: null, name: "عباية كريب بحزام – كريمي", cat: "Abayas", bg: "#f4efe3", colors: ["cream"], sizes: ["S","M","L","XL"], price: 1690, compare: 1950, available: true,
    desc: "عباية كريب بحزام يحدد الخصر بشكل أنيق، قماش مريح وغير شفاف، بلون كريمي هادئ." },
  { id: "layered-khimar-rose", img: null, name: "خمار بطبقتين – وردي", cat: "Khimars", bg: "#f8dde6", colors: ["rose"], price: 780, compare: null, available: true,
    desc: "خمار طويل بطبقتين يغطي الصدر والظهر، من قماش خفيف يمنحك الراحة طوال اليوم." },
  { id: "linen-set-sand", img: null, name: "طقم كتان قطعتين – رملي", cat: "Sets", bg: "#f3e8d6", colors: ["sand"], sizes: ["S","M","L","XL"], price: 1280, compare: 1600, available: true,
    desc: "طقم قطعتين من الكتان الخفيف: تونيك طويل مع تنورة واسعة، مثالي للصيف والخروجات." },
  { id: "prayer-set-cream", img: null, name: "طقم صلاة – كريمي", cat: "Sets", bg: "#f4efe3", colors: ["cream"], price: 890, compare: null, available: false,
    desc: "طقم صلاة من قطعتين بقماش قطني ناعم لا يلتصق بالجسم، سهل الارتداء والحمل في السفر." }
];
