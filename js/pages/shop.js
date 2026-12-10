/* js/pages/shop.js — page logic for shop.html (defines window.pageInit)
   Filters (availability, price, category, colour), sort, removable filter chips, grid density.
   Everything is kept in the URL, so a filtered shop can be shared:  shop.html?cat=Abayas&color=sage&sort=low
   Special views: ?sale=1 (sale) · ?new=1 (new arrivals) · ?wish=1 (favourites) · ?q=… (search) */
window.pageInit = () => {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const list = k => (params.get(k) || "").split(",").filter(Boolean);
  const state = {
    cats: new Set(list("cat")), colors: new Set(list("color")),
    sale: params.get("sale") === "1", newOnly: params.get("new") === "1", wish: params.get("wish") === "1", q: (params.get("q") || "").trim()
  };
  const sortEl = $("sort"), SORTS = ["new", "old", "az", "low", "high"];
  if (SORTS.includes(params.get("sort"))) sortEl.value = params.get("sort");
  $("fIn").checked = params.get("av") === "in"; $("fOut").checked = params.get("av") === "out";
  if (params.get("min")) $("pMin").value = params.get("min");
  if (params.get("max")) $("pMax").value = params.get("max");

  /* dropdown contents (with counts) */
  const cats = [...new Set(SHELF.map(p => p.cat))];
  const colorKeys = [...new Set(SHELF.flatMap(p => p.colors || []))];
  $("catList").innerHTML = cats.map(c => `<label><input type="checkbox" value="${c}" ${state.cats.has(c) ? "checked" : ""}> ${catName(c)} <small>${SHELF.filter(p => p.cat === c).length}</small></label>`).join("");
  $("colorList").innerHTML = colorKeys.map(k => `<label><input type="checkbox" value="${k}" ${state.colors.has(k) ? "checked" : ""}><i class="cdot" style="--c:${colorHex(k)}"></i> ${colorName(k)}</label>`).join("");
  if (!colorKeys.length) $("colorList").closest("details").hidden = true;

  /* grid density (big = 3 columns on desktop / 1 on phones · small = 4 / 2) */
  let dens = store.get("fatelle_density", "small");
  const grid = $("grid"), dBox = $("density");
  dBox.innerHTML = `<button type="button" data-d="big" aria-label="عرض كبير">${icons.g2}</button><button type="button" data-d="small" aria-label="عرض مضغوط">${icons.g4}</button>`;
  const paintDensity = () => { grid.classList.toggle("big", dens === "big"); dBox.querySelectorAll("button").forEach(b => { const on = b.dataset.d === dens; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); };
  dBox.onclick = e => { const b = e.target.closest("button"); if (!b) return; dens = b.dataset.d; store.set("fatelle_density", dens); paintDensity(); };
  paintDensity();

  function heading() {
    let t = "كل المنتجات", s = "حجابات وعبايات وخمارات وأطقم بألوان هادئة وأقمشة ناعمة.";
    if (state.wish) { t = "المفضلة"; s = "القطع التي أعجبتكِ، محفوظة هنا على هذا الجهاز."; }
    else if (state.q) { t = "نتائج البحث"; s = ""; }
    else if (state.sale) { t = "التخفيضات"; s = "المنتجات المخفّضة غير قابلة للاسترجاع."; }
    else if (state.newOnly) { t = "وصل حديثًا"; s = "أحدث قطع فتيل."; }
    else if (state.cats.size === 1) t = catName([...state.cats][0]);
    $("title").textContent = t; $("subtitle").textContent = s; $("subtitle").hidden = !s;
  }

  function filtered() {
    let l = SHELF.map((p, i) => ({ ...p, i }));
    const min = parseFloat($("pMin").value), max = parseFloat($("pMax").value);
    if (state.wish) l = l.filter(p => isWish(p.id));
    if (state.q) { const ids = new Set(findProducts(state.q).map(p => p.id)); l = l.filter(p => ids.has(p.id)); }
    if (state.cats.size) l = l.filter(p => state.cats.has(p.cat));
    if (state.colors.size) l = l.filter(p => (p.colors || []).some(c => state.colors.has(c)));
    if (state.sale) l = l.filter(p => p.compare);
    if (state.newOnly) l = l.filter(p => p.new);
    if ($("fIn").checked !== $("fOut").checked) l = l.filter(p => $("fIn").checked ? p.available : !p.available);
    if (!isNaN(min)) l = l.filter(p => p.price >= min);
    if (!isNaN(max)) l = l.filter(p => p.price <= max);
    const s = sortEl.value;
    l.sort((a, b) => s === "az" ? a.name.localeCompare(b.name, "ar") : s === "low" ? a.price - b.price : s === "high" ? b.price - a.price : s === "old" ? b.i - a.i : a.i - b.i);
    return l;
  }

  /* chips = the active filters, each removable, plus "clear all" */
  function chips() {
    const c = [];
    state.cats.forEach(v => c.push([catName(v), () => { state.cats.delete(v); sync("catList", v, false); }]));
    state.colors.forEach(v => c.push([colorName(v), () => { state.colors.delete(v); sync("colorList", v, false); }]));
    const min = $("pMin").value, max = $("pMax").value;
    if (min || max) c.push([`${min ? fmtText(min) : "0"} – ${max ? fmtText(max) : "∞"}`, () => { $("pMin").value = $("pMax").value = ""; }]);
    if ($("fIn").checked !== $("fOut").checked) c.push([$("fIn").checked ? "متوفر" : "غير متوفر", () => { $("fIn").checked = $("fOut").checked = false; }]);
    if (state.q) c.push([`"${state.q}"`, () => { state.q = ""; }]);
    if (state.sale) c.push(["التخفيضات", () => { state.sale = false; }]);
    if (state.newOnly) c.push(["وصل حديثًا", () => { state.newOnly = false; }]);
    chips.fns = c.map(x => x[1]);
    $("chips").innerHTML = c.length ? c.map((x, i) => `<button type="button" class="chip" data-i="${i}">${esc(x[0])}<span aria-hidden="true">×</span></button>`).join("") + `<button type="button" class="chip clear" data-i="all">مسح الكل</button>` : "";
  }
  function sync(box, value, on) { const i = $(box).querySelector(`input[value="${value}"]`); if (i) i.checked = on; }
  $("chips").onclick = e => {
    const b = e.target.closest(".chip"); if (!b) return;
    if (b.dataset.i === "all") clearAll(); else chips.fns[+b.dataset.i]();
    render();
  };
  function clearAll() {
    state.cats.clear(); state.colors.clear(); state.q = ""; state.sale = state.newOnly = false;
    document.querySelectorAll("#catList input,#colorList input,#fIn,#fOut").forEach(i => i.checked = false);
    $("pMin").value = $("pMax").value = "";
  }

  function url() {
    const u = new URLSearchParams();
    if (state.cats.size) u.set("cat", [...state.cats].join(","));
    if (state.colors.size) u.set("color", [...state.colors].join(","));
    if (state.q) u.set("q", state.q);
    if (state.sale) u.set("sale", 1); if (state.newOnly) u.set("new", 1); if (state.wish) u.set("wish", 1);
    if (sortEl.value !== "new") u.set("sort", sortEl.value);
    if ($("fIn").checked !== $("fOut").checked) u.set("av", $("fIn").checked ? "in" : "out");
    if ($("pMin").value) u.set("min", $("pMin").value); if ($("pMax").value) u.set("max", $("pMax").value);
    const s = u.toString(); return location.pathname + (s ? "?" + s : "");
  }

  function render() {
    const l = filtered();
    heading(); chips();
    try { history.replaceState(null, "", url()); } catch (e) {}
    $("count").textContent = productsTxt(l.length);
    grid.innerHTML = l.length ? l.map(card).join("")
      : state.wish && !wish.length ? `<div class="empty"><p>لم تضيفي أي منتج إلى المفضلة بعد.</p><a class="btn solid" href="shop.html">تصفّحي المنتجات</a></div>`
      : `<div class="empty"><p>لا توجد منتجات تطابق اختيارك.</p><button type="button" class="btn" id="clr">مسح الفلاتر</button></div>`;
    const clr = $("clr"); if (clr) clr.onclick = () => { clearAll(); render(); };
  }
  document.querySelectorAll("#fIn,#fOut,#pMin,#pMax,#sort").forEach(el => el.addEventListener("input", render));
  const bind = (box, set) => $(box).addEventListener("change", e => { e.target.checked ? set.add(e.target.value) : set.delete(e.target.value); render(); });
  bind("catList", state.cats); bind("colorList", state.colors);
  document.addEventListener("wishchange", () => { if (state.wish) render(); });

  /* filters: opening one closes the others; clicking anywhere else (or Esc) closes all */
  const filters = [...document.querySelectorAll("details.filter")];
  filters.forEach(d => d.addEventListener("toggle", () => { if (d.open) filters.forEach(o => { if (o !== d) o.open = false; }); }));
  document.addEventListener("click", e => filters.forEach(d => { if (d.open && !d.contains(e.target)) d.open = false; }));
  document.addEventListener("keydown", e => { if (e.key === "Escape") filters.forEach(d => d.open = false); });
  render();
};
