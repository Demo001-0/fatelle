/* js/components/product-card.js — Product card + quick add.
   - second photo (side view) fades in on hover (desktop)
   - badges: sold out / sale % / new
   - colour dots: the other colours of the same design (family) — each one opens that piece
   - heart (favourites) and "إضافة سريعة" (asks for the size first when the piece has sizes) */
const CAN_HOVER = matchMedia("(hover:hover)").matches;   /* phones never show the second photo, so they never download it */
function card(p) {
  const sold = !p.available, pct = discountPct(p), fam = familyOf(p), href = `product.html?id=${p.id}`;
  const second = CAN_HOVER && p.imgs && p.imgs[1] ? `<span class="v v2" aria-hidden="true">${productVisual(p, 1, "")}</span>` : "";
  const badge = sold ? `<span class="badge sold">نفدت الكمية</span>`
    : pct ? `<span class="badge sale"><bdi>−${pct}%</bdi></span>`
    : p.new ? `<span class="badge new">جديد</span>` : "";
  const dots = fam.length > 1
    ? `<div class="dots" role="list">${fam.map(m => `<a role="listitem" class="dot${m.id === p.id ? " on" : ""}" href="product.html?id=${m.id}" style="--c:${dotBg(m)}" aria-label="${esc(colorLabelOf(m))}" title="${esc(colorLabelOf(m))}"></a>`).join("")}</div>`
    : "";
  const w = typeof isWish === "function" && isWish(p.id);
  return `<article class="card${sold ? " soldout" : ""}" data-id="${p.id}">
    <div class="media">
      <a class="img${p.cutout ? " has-cut" : ""}" href="${href}" style="--tint:${tintOf(p)}" aria-label="${esc(p.name)}" tabindex="-1">
        <span class="v v1">${productVisual(p, 0, "")}</span>${second}${badge}
      </a>
      <button type="button" class="wish${w ? " on" : ""}" data-wish="${p.id}" aria-pressed="${!!w}" aria-label="${w ? "إزالة من المفضلة" : "أضيفي إلى المفضلة"}">${icons.heart}</button>
      ${sold ? "" : `<button type="button" class="qadd" data-qadd="${p.id}" aria-label="إضافة سريعة"><span class="qadd-ic">${icons.bag}</span><span class="qadd-txt">إضافة سريعة</span></button>`}
    </div>
    <div class="info">
      <h3><a href="${href}">${p.name}</a></h3>
      <div class="price">${p.compare ? `<s>${fmt(p.compare)}</s>` : ""}${fmt(p.price)}</div>
      ${dots}
    </div>
  </article>`;
}

/* quick add: pieces without sizes go straight to the cart, the others ask for a size in a small bottom sheet */
function quickAdd(id) {
  const p = byId(id); if (!p || !p.available) return;
  if (!p.sizes || !p.sizes.length) return addToCart(id, 1);
  let size = null;
  openDialog(`<div class="qa">
    <button type="button" class="qa-x" data-close aria-label="إغلاق">×</button>
    <div class="qa-top">
      <div class="qa-img" style="--tint:${tintOf(p)}">${productVisual(p, 0, "")}</div>
      <div><h4>${p.name}</h4><div class="price">${p.compare ? `<s>${fmt(p.compare)}</s>` : ""}${fmt(p.price)}</div></div>
    </div>
    <div class="opt-l">المقاس</div>
    <div class="sizes" role="radiogroup" aria-label="المقاس">${sizeBtns(p)}</div>
    <p class="stock" id="qaStock" aria-live="polite"></p>
    <button type="button" class="btn solid full" id="qaGo">أضيفي إلى السلة</button>
    <a class="qa-more" href="product.html?id=${p.id}">عرض تفاصيل المنتج</a>
  </div>`);
  const d = document.getElementById("dlg");
  d.querySelectorAll("[data-size]").forEach(b => b.onclick = () => {
    if (b.classList.contains("out")) return toast("نفد هذا المقاس");
    size = b.dataset.size;
    d.querySelectorAll("[data-size]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
    const n = stockOf(p, size); d.querySelector("#qaStock").textContent = stockLow(n) ? stockMsg(n) : "";
  });
  d.querySelector("#qaGo").onclick = () => {
    if (!size) { const g = d.querySelector(".sizes"); g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake"); return toast("اختاري المقاس أولًا"); }
    d.close(); addToCart(id, 1, size);
  };
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-qadd]"); if (b) { e.preventDefault(); quickAdd(b.dataset.qadd); return; }
  const d = document.getElementById("dlg"); if (d && e.target === d) d.close();   /* click on the dim backdrop closes the sheet */
});
