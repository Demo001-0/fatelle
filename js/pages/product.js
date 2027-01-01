/* js/pages/product.js — page logic for product.html (defines window.pageInit)
   Gallery (front / side photos, hover-zoom, swipe), colour swatches (other colours of the same design), size picker,
   favourites, share, size guide (js/data/product-info.js), fabric & care, stock warnings (STOCK in js/data/products.js),
   shipping & returns, sticky buy bar on phones, related pieces, product structured data (SEO). */
window.pageInit = () => {
  const root = document.getElementById("root");
  const id = new URLSearchParams(location.search).get("id");
  const p = id ? byId(id) : SHELF[0];
  if (!p) {
    root.innerHTML = `<div class="empty nf"><p>لم نجد هذا المنتج.</p><a class="btn solid" href="shop.html">تصفّحي المنتجات</a></div>`;
    document.getElementById("relatedSec").hidden = true; return;
  }
  document.title = p.name + " – " + BRAND;
  const imgs = (p.imgs && p.imgs.length ? p.imgs : [p.img]).filter(Boolean), nImg = Math.max(1, imgs.length);
  const pct = discountPct(p), fam = familyOf(p), hasSizes = !!(p.sizes && p.sizes.length);
  const viewName = i => p.rail ? (i === 0 ? "أمامي" : "جانبي") : `صورة ${i + 1}`;
  let qty = 1, size = null, cur = 0;

  const badges = [p.new ? `<span class="badge new">جديد</span>` : "", pct ? `<span class="badge sale"><bdi>−${pct}%</bdi></span>` : "", !p.available ? `<span class="badge sold">نفدت الكمية</span>` : ""].join("");
  const colorRow = (colorLabelOf(p) || fam.length > 1) ? `<div class="opt"><div class="opt-l">اللون: <b>${colorLabelOf(p)}</b></div>
    <div class="swatches">${fam.map(m => `<a class="sw${m.id === p.id ? " on" : ""}" href="product.html?id=${m.id}" style="--c:${dotBg(m)}" aria-label="${esc(colorLabelOf(m))}" title="${esc(colorLabelOf(m))}"${m.id === p.id ? ' aria-current="true"' : ""}></a>`).join("")}</div></div>` : "";
  const guide = hasSizes && guideOf(p);
  const sizeRow = hasSizes ? `<div class="opt" id="sizeBox"><div class="opt-h"><div class="opt-l">المقاس</div>${guide ? `<button type="button" class="sg-link" id="sgBtn">${icons.ruler}<span>جدول المقاسات</span></button>` : ""}</div>
    <div class="sizes" role="radiogroup" aria-label="المقاس">${sizeBtns(p)}</div></div>` : "";
  const w = isWish(p.id);

  root.innerHTML = `
    <nav class="crumbs" aria-label="مسار التنقل"><ol>${crumbsLis([["الرئيسية", "home.html"], ["المتجر", "shop.html"], [catName(p.cat), "shop.html?cat=" + p.cat], [p.name]])}</ol></nav>
    <div class="product">
      <div class="gallery-wrap${nImg > 1 ? "" : " solo"}">
        ${nImg > 1 ? `<div class="thumbs" role="tablist" aria-label="صور المنتج">${imgs.map((_, i) => `<button type="button" role="tab" class="th${i === 0 ? " on" : ""}" data-i="${i}" aria-selected="${i === 0}" aria-label="${viewName(i)}" style="--tint:${tintOf(p)}">${productVisual(p, i, "")}<span>${viewName(i)}</span></button>`).join("")}</div>` : ""}
        <div class="gallery${p.cutout ? " has-cut" : ""}" id="gallery" style="--tint:${tintOf(p)}"><div class="zoom" id="zoom">${productVisual(p, 0)}</div>${badges ? `<div class="g-badges">${badges}</div>` : ""}</div>
      </div>
      <div class="pinfo">
        <h1>${p.name}</h1>
        <div class="price">${p.compare ? `<s>${fmt(p.compare)}</s> ` : ""}${fmt(p.price)}</div>
        ${p.compare ? `<p class="sale-note">منتج مخفّض – غير قابل للاسترجاع.</p>` : ""}
        <p class="desc">${p.desc}</p>
        ${colorRow}${sizeRow}
        <p class="stock" id="stockMsg" aria-live="polite"></p>
        <div class="buy">
          <div class="qty"><button type="button" id="minus" aria-label="أقل">−</button><span id="q" aria-live="polite">1</span><button type="button" id="plus" aria-label="أكثر">+</button></div>
          <button class="btn solid add" id="add" ${p.available ? "" : "disabled"}>${p.available ? "أضيفي إلى السلة" : "نفدت الكمية"}</button>
          <button type="button" class="wish pw${w ? " on" : ""}" data-wish="${p.id}" aria-pressed="${w}" aria-label="${w ? "إزالة من المفضلة" : "أضيفي إلى المفضلة"}">${icons.heart}</button>
          <button type="button" class="share" id="share" aria-label="مشاركة">${icons.share}</button>
        </div>
        ${p.spin ? `<a class="btn to-link" href="tryon.html?id=${p.id}">لفّي القطعة على الموديل</a>` : ""}
        <ul class="perks"><li>${icons.truck}<span>الاستلام من المحل بدون تكاليف شحن</span></li><li>${icons.cash}<span>الدفع عند الاستلام من المحل</span></li></ul>
        ${fabricHTML(p)}
        <details class="acc"><summary>التوصيل والاستلام</summary><p>المنتج موجود في المحل، والاستلام منه مباشرة علشان نوفّر عليكِ تكاليف الشحن.</p></details>
        <details class="acc"><summary>الاسترجاع</summary><p>يمكن استرجاع القطع غير المستخدمة وعليها بطاقاتها خلال 14 يومًا.${p.compare ? " <b>المنتجات المخفّضة غير قابلة للاسترجاع.</b>" : ""}</p></details>
      </div>
    </div>
    <div class="buybar" id="buybar" aria-hidden="true"><div><b>${p.name}</b><span class="price">${fmt(p.price)}</span></div><button class="btn solid" id="add2" tabindex="-1" ${p.available ? "" : "disabled"}>${p.available ? "أضيفي إلى السلة" : "نفدت الكمية"}</button></div>`;

  /* ---- gallery ---- */
  const zoom = document.getElementById("zoom"), gal = document.getElementById("gallery"), ths = [...root.querySelectorAll(".th")];
  const show = i => {
    i = (i + nImg) % nImg; if (i === cur) return; cur = i;
    zoom.classList.remove("swap"); void zoom.offsetWidth;
    zoom.innerHTML = productVisual(p, i); zoom.classList.add("swap");
    if (window.FtCloth) FtCloth.attach(zoom, p, i);
    ths.forEach((t, j) => { t.classList.toggle("on", j === i); t.setAttribute("aria-selected", j === i); });
  };
  ths.forEach(t => t.onclick = () => show(+t.dataset.i));
  if (window.FtCloth) FtCloth.attach(zoom, p, 0);                    /* hanging-fabric effect on the first photo of pieces with cloth: true */
  /* ---- magnifier lens: follows the mouse; on touch screens turn it on with the button, then drag ---- */
  const Z = 2.6, lens = document.createElement("div"), pad = document.createElement("div"), lbtn = document.createElement("button");
  lens.className = "lens"; lens.setAttribute("aria-hidden", "true"); pad.className = "lens-pad";
  lbtn.type = "button"; lbtn.className = "lens-btn"; lbtn.innerHTML = `${icons.search}<span>عدسة</span>`; lbtn.setAttribute("aria-pressed", "false");
  gal.append(pad, lens, lbtn);
  const lensOff = () => lens.classList.remove("on");
  const lensAt = (e, touch) => {
    const r = gal.getBoundingClientRect(), x = Math.max(0, Math.min(r.width, e.clientX - r.left)), y = Math.max(0, Math.min(r.height, e.clientY - r.top));
    if (!lens.classList.contains("on")) { lens.innerHTML = `<div class="zoom lens-in">${zoom.innerHTML}</div>`; lens.classList.add("on"); }
    const R = lens.offsetWidth / 2, inner = lens.firstChild;
    lens.style.left = x - R + "px";
    lens.style.top = (touch ? Math.max(0, y - R * 2 - 24) : y - R) + "px";   /* above the finger so it isn't hidden */
    inner.style.width = r.width + "px"; inner.style.height = r.height + "px";
    inner.style.transform = `translate(${R - x * Z}px,${R - y * Z}px) scale(${Z})`;
  };
  gal.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; if (e.target === lbtn) lensOff(); else lensAt(e); });
  gal.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") lensOff(); });
  pad.addEventListener("pointerdown", e => { pad.setPointerCapture(e.pointerId); lensAt(e, true); });
  pad.addEventListener("pointermove", e => { if (pad.hasPointerCapture(e.pointerId)) lensAt(e, true); });
  ["pointerup", "pointercancel"].forEach(t => pad.addEventListener(t, e => { if (e.pointerType !== "mouse") lensOff(); }));
  ["touchstart", "touchend"].forEach(t => pad.addEventListener(t, e => e.stopPropagation(), { passive: true }));   /* no photo swipe while magnifying */
  lbtn.addEventListener("touchstart", e => e.stopPropagation(), { passive: true });
  lbtn.onclick = () => { const on = gal.classList.toggle("lensing"); lbtn.setAttribute("aria-pressed", on); lensOff(); };
  let sx = null;                                                    /* swipe on phones (the page is RTL: swipe works both ways) */
  gal.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  gal.addEventListener("touchend", e => { if (sx === null || nImg < 2) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); sx = null; });

  /* ---- size / qty / add ---- */
  const sizeBox = document.getElementById("sizeBox"), stockEl = document.getElementById("stockMsg"), q = document.getElementById("q");
  /* most the visitor can take: what is left in the chosen size (no limit until a size is chosen, or when stock is not tracked) */
  const cap = () => hasSizes ? (size ? stockOf(p, size) : Infinity) : stockOf(p);
  const showStock = () => {
    let t = "";
    if (p.available) {
      if (hasSizes && !size) { if (p.sizes.some(s => stockLow(stockOf(p, s)))) t = "بعض المقاسات على وشك النفاد"; }
      else if (stockLow(cap())) t = stockMsg(cap());
    }
    stockEl.textContent = t;
  };
  if (sizeBox) sizeBox.querySelectorAll("[data-size]").forEach(b => b.onclick = () => {
    if (b.classList.contains("out")) return toast("نفد هذا المقاس");
    size = b.dataset.size;
    sizeBox.querySelectorAll("[data-size]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
    if (qty > cap()) q.textContent = qty = cap();
    showStock();
  });
  if (guide) document.getElementById("sgBtn").onclick = () => openSizeGuide(p, size);
  showStock();
  document.getElementById("minus").onclick = () => q.textContent = qty = Math.max(1, qty - 1);
  document.getElementById("plus").onclick = () => { if (qty >= cap()) return toast("وصلتِ لأقصى كمية متاحة"); q.textContent = ++qty; };
  const add = () => {
    if (!p.available) return;
    if (hasSizes && !size) {
      sizeBox.scrollIntoView({ block: "center", behavior: "smooth" });
      const g = sizeBox.querySelector(".sizes"); g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake");
      return toast("اختاري المقاس أولًا");
    }
    addToCart(p.id, qty, size);
  };
  document.getElementById("add").onclick = add; document.getElementById("add2").onclick = add;

  document.getElementById("share").onclick = async () => {
    try { if (navigator.share) return await navigator.share({ title: p.name, url: location.href }); } catch (e) { return; }
    try { await navigator.clipboard.writeText(location.href); toast("تم نسخ الرابط"); } catch (e) { toast(location.href); }
  };

  /* sticky buy bar: appears on phones once the main button has scrolled out of view */
  const bar = document.getElementById("buybar");
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => {
    const on = !e.isIntersecting && e.boundingClientRect.top < 0;
    bar.classList.toggle("on", on); bar.setAttribute("aria-hidden", !on); document.getElementById("add2").tabIndex = on ? 0 : -1; document.body.classList.toggle("has-buybar", on);
  }, { rootMargin: "-64px 0px 0px 0px" }).observe(document.getElementById("add"));

  /* related: same category first, then the rest */
  const rel = SHELF.filter(x => x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 4);
  document.getElementById("related").innerHTML = rel.map(card).join("");
  document.getElementById("relatedSec").hidden = !rel.length;

  /* structured data for search engines */
  const ld = document.createElement("script"); ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.desc,
    image: imgs.map(s => new URL(s, location.href).href), sku: p.id, brand: { "@type": "Brand", name: "Fatelle" },
    ...(FABRICS[FABRIC_OF[p.id] || p.fabric] ? { material: FABRICS[FABRIC_OF[p.id] || p.fabric].name } : {}),
    offers: { "@type": "Offer", price: p.price, priceCurrency: "SAR", availability: "https://schema.org/" + (!p.available ? "OutOfStock" : stockLow(stockOf(p)) ? "LimitedAvailability" : "InStock"), url: location.href } });
  document.head.appendChild(ld);
  const bc = document.createElement("script"); bc.type = "application/ld+json";
  bc.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    ["الرئيسية", "home.html"], ["المتجر", "shop.html"], [catName(p.cat), "shop.html?cat=" + p.cat], [p.name, location.href]
  ].map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: new URL(href, location.href).href })) });
  document.head.appendChild(bc);
};
