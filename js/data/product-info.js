/* js/data/product-info.js — size guide + fabric & care texts (loaded on product.html only)
   جدول المقاسات + القماش والعناية

   ⚠ The measurements below are STARTING VALUES — replace them with Fatelle's real size chart before launch (wrong numbers = returns).
   Everything the customer sees about sizes / fabric / care is in this file, so that is the only place to edit.

   SIZE_GUIDE   one table per category key (Abayas | Sets | Hijabs | Khimars …); a piece can use its own with  guide: { … }  in products.js.
                cols  = column titles (include the unit);  rows = { size: [value per column] } — the sizes must match the piece's `sizes`;
                tips  = "how to measure" lines [what, how].
   FABRICS      fabric type → name, feel and care lines (wash / dry / iron / note). `generic` is used when a piece has no fabric set.
   FABRIC_OF    piece id → fabric type (only what each piece's description already says). A piece can also carry  fabric: "linen"  and
                composition: "٪٦٠ كتان · ٪٤٠ قطن"  in products.js — the composition line is shown under the fabric name when present. */
const SIZE_GUIDE = {
  Abayas: {
    title: "جدول مقاسات العبايات",
    cols: ["محيط الصدر (سم)", "محيط الأرداف (سم)", "طول العباية (سم)"],
    rows: { S: ["88–92", "94–98", "140"], M: ["94–98", "100–104", "143"], L: ["100–104", "106–110", "146"], XL: ["106–110", "112–116", "149"] },
    tips: [["الصدر", "قيسي حول أعرض نقطة في الصدر وذراعاكِ مسترخيتان."], ["الأرداف", "قيسي حول أعرض نقطة في الأرداف."], ["الطول", "من أعلى الكتف حتى الكاحل."]]
  },
  Sets: {
    title: "جدول مقاسات الأطقم",
    cols: ["محيط الصدر (سم)", "محيط الخصر (سم)", "محيط الأرداف (سم)"],
    rows: { S: ["88–92", "70–74", "94–98"], M: ["94–98", "76–80", "100–104"], L: ["100–104", "82–86", "106–110"], XL: ["106–110", "88–92", "112–116"] },
    tips: [["الصدر", "قيسي حول أعرض نقطة في الصدر وذراعاكِ مسترخيتان."], ["الخصر", "قيسي حول أنحف نقطة في الجذع."], ["الأرداف", "قيسي حول أعرض نقطة في الأرداف."]]
  }
};
const SIZE_NOTE = "القياسات بالسنتيمتر وهي تقريبية (± 1–2 سم). بين مقاسين؟ اختاري الأكبر لقصّة أكثر راحة.";
const guideOf = p => p.guide || SIZE_GUIDE[p.cat] || null;

const FABRICS = {
  crepe:   { name: "كريب",   feel: "ملمس ناعم وسقوط انسيابي.",
             wash: "غسيل يدوي أو بدورة لطيفة بماء بارد (حتى 30°م) مع منظّف خفيف.", dry: "جفّفيها مفرودة في الظل دون عصر قوي.", iron: "كي بحرارة منخفضة من الوجه الداخلي.", note: "تجنّبي المبيّض." },
  linen:   { name: "كتان",   feel: "قماش طبيعي خفيف يسمح للجسم بالتنفّس.",
             wash: "غسيل بماء بارد أو فاتر (حتى 30°م) بدورة لطيفة.", dry: "جفاف في الهواء بعيدًا عن الشمس المباشرة.", iron: "كي بحرارة متوسطة والقماش رطب قليلًا.", note: "التجعّد الخفيف طبيعي في الكتان." },
  satin:   { name: "ساتان",  feel: "لمعة هادئة وملمس ناعم.",
             wash: "غسيل يدوي لطيف بماء بارد أو تنظيف جاف.", dry: "جفّفيها مفرودة في الظل ولا تعصريها.", iron: "كي بحرارة منخفضة جدًا من الداخل.", note: "تجنّبي الاحتكاك بالأسطح الخشنة حتى تبقى اللمعة." },
  chiffon: { name: "شيفون",  feel: "قماش خفيف وناعم.",
             wash: "غسيل يدوي لطيف بماء بارد.", dry: "اتركيه ينشف مفرودًا دون عصر.", iron: "كي بحرارة منخفضة أو بخار خفيف.", note: "اغسليه بمعزل عن الملابس ذات السحّابات والأزرار." },
  jersey:  { name: "جيرسيه", feel: "ملمس قطني مرن ومريح.",
             wash: "غسيل بالغسالة بدورة لطيفة (حتى 30°م).", dry: "جفاف مفرود، وتجنّبي تعليقه وهو مبلول حتى لا يتمدّد.", iron: "لا يحتاج إلى كي عادةً، وإن لزم فبحرارة منخفضة.", note: "" },
  cotton:  { name: "قطن",    feel: "قماش ناعم ومريح على البشرة.",
             wash: "غسيل بالغسالة بدورة لطيفة (حتى 30°م).", dry: "جفاف في الظل بعيدًا عن الشمس المباشرة.", iron: "كي بحرارة متوسطة.", note: "" },
  generic: { name: "", feel: "",
             wash: "غسيل يدوي أو بدورة لطيفة بماء بارد.", dry: "جفاف مفرود بعيدًا عن الشمس المباشرة.", iron: "كي بحرارة منخفضة من الوجه الداخلي.", note: "اتّبعي بطاقة العناية داخل القطعة." }
};
const FABRIC_OF = {
  "embroidered-abaya-emerald": "crepe", "wrap-abaya-sage": "linen", "classic-abaya-beige": "satin", "linen-kimono-abaya-terracotta": "linen", "linen-coat-set-pink": "linen",
  "chiffon-hijab-sage": "chiffon", "jersey-hijab-blush": "jersey", "satin-scarf-sand": "satin", "everyday-abaya-green": "crepe", "belted-abaya-cream": "crepe",
  "linen-set-sand": "linen", "prayer-set-cream": "cotton"
};
const EMBROIDERY_NOTE = "القطع المطرّزة: اقلبيها على الوجه الداخلي قبل الغسيل والكي، ولا تكوي التطريز مباشرة.";

/* "القماش والعناية" accordion for the product page */
function fabricHTML(p) {
  const f = FABRICS[FABRIC_OF[p.id] || p.fabric], c = f || FABRICS.generic;
  const notes = [c.note, /مطرّ?ز|تطريز/.test(p.name + " " + p.desc) ? EMBROIDERY_NOTE : ""].filter(Boolean);
  const row = (t, d) => d ? `<div><dt>${t}</dt><dd>${d}</dd></div>` : "";
  return `<details class="acc" open><summary>القماش والعناية</summary><dl class="care">
    ${f ? row("القماش", `<b>${f.name}</b><span>${f.feel}</span>${p.composition ? `<span>${esc(p.composition)}</span>` : ""}`) : (p.composition ? row("القماش", `<span>${esc(p.composition)}</span>`) : "")}
    ${p.sizes && p.sizes.length ? "" : row("المقاس", "<span>مقاس واحد</span>")}
    ${row("الغسيل", c.wash)}${row("التجفيف", c.dry)}${row("الكي", c.iron)}${notes.map((n, i) => row(i ? "" : "ملاحظات", n)).join("")}
  </dl></details>`;
}

/* size guide sheet (the shared <dialog id="dlg">); the row of the chosen size is highlighted */
function openSizeGuide(p, size) {
  const g = guideOf(p); if (!g) return;
  const d = document.getElementById("dlg"), label = d.getAttribute("aria-label");
  d.setAttribute("aria-label", "جدول المقاسات");
  d.addEventListener("close", () => d.setAttribute("aria-label", label), { once: true });   /* the quick-add sheet shares this <dialog> */
  const sizes = p.sizes || Object.keys(g.rows);
  /* one row per size with short column titles, so the table fits a phone without side scrolling */
  const shown = sizes.filter(s => g.rows[s]);
  const short = c => c.replace(/^محيط /, "").replace(/ \(سم\)$/, "").replace("طول العباية", "الطول");
  openDialog(`<div class="sg">
    <button type="button" class="qa-x" data-close aria-label="إغلاق">×</button>
    <h4>${g.title}</h4>
    <div class="sg-scroll"><table class="sg-t"><thead><tr><th scope="col">المقاس</th>${g.cols.map(c => `<th scope="col">${short(c)}</th>`).join("")}</tr></thead>
      <tbody>${shown.map(s => `<tr${s === size ? ' class="on"' : ""}><th scope="row">${s}</th>${g.rows[s].map(v => `<td><bdi>${v}</bdi></td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <p class="sg-note">${SIZE_NOTE}</p>
    <h5>كيف تقيسين؟</h5>
    <ul class="sg-tips">${g.tips.map(([a, b]) => `<li><b>${a}</b> <span>${b}</span></li>`).join("")}</ul>
    <a class="qa-more" href="info.html?p=contact">لسؤال عن مقاسك تواصلي معنا</a>
  </div>`);
}
