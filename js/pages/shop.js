/* js/pages/shop.js — page logic for shop.html (defines window.pageInit)
   Filters (availability, price, category, colour), sort, removable filter chips, grid density.
   Everything is kept in the URL, so a filtered shop can be shared:  shop.html?cat=Abayas&color=sage&sort=low
   Special views: ?sale=1 (sale) · ?new=1 (new arrivals) · ?wish=1 (favourites) · ?q=… (search)
   Speed: links to shop.html?… (category bar, header, footer, search) switch the list in place — no page reload.
   Phones: the filters open as a bottom sheet (#fSheet); on desktop they stay as dropdowns. */
window.pageInit = () => {
  const $ = id => document.getElementById(id);
  const mobile = () => matchMedia("(max-width:760px)").matches;
  const state = { cats: new Set(), colors: new Set(), sale: false, newOnly: false, wish: false, q: "" };
  const sortEl = $("sort"), SORTS = ["new", "old", "az", "low", "high"];

  /* the sort <select> keeps the value (URL, filtering); what people see is a branded dropdown built from it (the native list is the browser's blue one) */
  const sortUI = (() => {
    const wrap = document.createElement("div"); wrap.className = "sel";
    const lab = sortEl.closest("label"), labTxt = lab ? lab.firstChild.textContent.trim().replace(/:$/, "") : "";
    wrap.innerHTML = `<button type="button" class="sel-btn" aria-haspopup="listbox" aria-expanded="false"><span class="sel-v"></span></button>
      <ul class="sel-list" role="listbox" tabindex="-1" hidden>${[...sortEl.options].map(o => `<li role="option" id="sortOpt-${o.value}" data-v="${o.value}">${o.textContent}</li>`).join("")}</ul>`;
    sortEl.hidden = true; sortEl.setAttribute("aria-hidden", "true"); sortEl.tabIndex = -1; sortEl.after(wrap);
    const btn = wrap.querySelector(".sel-btn"), list = wrap.querySelector(".sel-list"), val = wrap.querySelector(".sel-v"), opts = [...list.children];
    btn.setAttribute("aria-label", labTxt + ": " + sortEl.options[sortEl.selectedIndex].textContent);
    let act = 0;
    const setActive = i => { act = (i + opts.length) % opts.length; opts.forEach((o, k) => o.classList.toggle("act", k === act)); list.setAttribute("aria-activedescendant", opts[act].id); opts[act].scrollIntoView({ block: "nearest" }); };
    const isOpen = () => !list.hidden;
    const open = () => { list.hidden = false; btn.setAttribute("aria-expanded", "true"); wrap.classList.add("open"); setActive(sortEl.selectedIndex); list.focus({ preventScroll: true }); };
    const close = (refocus) => { list.hidden = true; btn.setAttribute("aria-expanded", "false"); wrap.classList.remove("open"); if (refocus) btn.focus(); };
    const sync = () => {
      const o = sortEl.options[sortEl.selectedIndex]; val.textContent = o.textContent;
      opts.forEach(x => x.setAttribute("aria-selected", String(x.dataset.v === sortEl.value)));
      btn.setAttribute("aria-label", labTxt + ": " + o.textContent);
    };
    const pick = v => { if (sortEl.value !== v) { sortEl.value = v; sync(); sortEl.dispatchEvent(new Event("input", { bubbles: true })); } close(true); };
    btn.addEventListener("click", () => isOpen() ? close() : open());
    btn.addEventListener("keydown", e => { if (["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); open(); } });
    list.addEventListener("click", e => { const li = e.target.closest("li"); if (li) pick(li.dataset.v); });
    list.addEventListener("pointermove", e => { const li = e.target.closest("li"); if (li) { const i = opts.indexOf(li); if (i !== act) setActive(i); } });
    list.addEventListener("keydown", e => {
      const k = e.key;
      if (k === "ArrowDown") { e.preventDefault(); setActive(act + 1); }
      else if (k === "ArrowUp") { e.preventDefault(); setActive(act - 1); }
      else if (k === "Home") { e.preventDefault(); setActive(0); }
      else if (k === "End") { e.preventDefault(); setActive(opts.length - 1); }
      else if (k === "Enter" || k === " ") { e.preventDefault(); pick(opts[act].dataset.v); }
      else if (k === "Escape") { e.preventDefault(); close(true); }
      else if (k === "Tab") close();
    });
    document.addEventListener("pointerdown", e => { if (isOpen() && !wrap.contains(e.target)) close(); });
    list.addEventListener("blur", () => setTimeout(() => { if (isOpen() && !wrap.contains(document.activeElement)) close(); }, 0));
    sync();
    return { sync };
  })();

  /* dropdown contents (with counts) */
  const cats = [...new Set(SHELF.map(p => p.cat))];
  const colorKeys = [...new Set(SHELF.flatMap(p => p.colors || []))];
  $("catList").innerHTML = cats.map(c => `<label><input type="checkbox" value="${c}" ${state.cats.has(c) ? "checked" : ""}> ${catName(c)} <small>${SHELF.filter(p => p.cat === c).length}</small></label>`).join("");
  $("colorList").innerHTML = colorKeys.map(k => `<label><input type="checkbox" value="${k}" ${state.colors.has(k) ? "checked" : ""}><i class="cdot" style="--c:${colorHex(k)}"></i> ${colorName(k)}</label>`).join("");
  if (!colorKeys.length) $("colorList").closest("details").hidden = true;

  /* read everything from a URLSearchParams (first load, back/forward, and in-place link clicks) */
  function loadParams(params) {
    const list = k => (params.get(k) || "").split(",").filter(Boolean);
    state.cats.clear(); list("cat").forEach(v => state.cats.add(v));
    state.colors.clear(); list("color").forEach(v => state.colors.add(v));
    state.sale = params.get("sale") === "1"; state.newOnly = params.get("new") === "1"; state.wish = params.get("wish") === "1";
    state.q = (params.get("q") || "").trim();
    sortEl.value = SORTS.includes(params.get("sort")) ? params.get("sort") : "new"; sortUI.sync();
    $("fIn").checked = params.get("av") === "in"; $("fOut").checked = params.get("av") === "out";
    $("pMin").value = params.get("min") || ""; $("pMax").value = params.get("max") || "";
    document.querySelectorAll("#catList input").forEach(i => i.checked = state.cats.has(i.value));
    document.querySelectorAll("#colorList input").forEach(i => i.checked = state.colors.has(i.value));
  }
  loadParams(new URLSearchParams(location.search));

  /* category bar: real links (so they work without JS), switched in place by the click handler below */
  const catbar = $("catbar");
  catbar.innerHTML = `<a class="pill" href="shop.html" data-cat="">الكل</a>` + cats.map(c => `<a class="pill" href="shop.html?cat=${c}" data-cat="${c}">${catName(c)}</a>`).join("");
  function paintCatbar() {
    const special = state.sale || state.newOnly || state.wish || state.q;
    const cur = special ? null : state.cats.size === 0 ? "" : state.cats.size === 1 ? [...state.cats][0] : null;
    let on = null;
    catbar.querySelectorAll(".pill").forEach(a => { const is = cur !== null && a.dataset.cat === cur; a.classList.toggle("on", is); is ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); if (is) on = a; });
    if (on) { const r = on.getBoundingClientRect(), b = catbar.getBoundingClientRect(); if (r.left < b.left + 24 || r.right > b.right - 24) on.scrollIntoView({ block: "nearest", inline: "center" }); }
  }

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
    else if (state.newOnly) { t = "وصل حديثًا"; s = "أحدث قطع Fatelle."; }
    else if (state.cats.size === 1) t = catName([...state.cats][0]);
    $("title").textContent = t; $("subtitle").textContent = s; $("subtitle").hidden = !s;
    /* breadcrumbs follow the view: الرئيسية › المتجر › (القسم / المفضلة / التخفيضات …) — the last item is the current page */
    const here = t !== "كل المنتجات" ? [[t]] : [];
    $("crumbs").firstElementChild.innerHTML = crumbsLis([["الرئيسية", "home.html"], ...(here.length ? [["المتجر", "shop.html"]] : [["المتجر"]]), ...here]);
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

  /* number on the "تصفية" button = active filters (category, colour, price, availability) */
  function filterCount() {
    const n = state.cats.size + state.colors.size + ($("pMin").value || $("pMax").value ? 1 : 0) + ($("fIn").checked !== $("fOut").checked ? 1 : 0);
    $("fN").hidden = !n; $("fN").textContent = n;
  }

  let lastKey = null;
  function render(push) {
    const l = filtered();
    heading(); chips(); paintCatbar(); filterCount();
    try {
      const u = url();
      if (push && u !== location.pathname + location.search) history.pushState(null, "", u); else history.replaceState(null, "", u);
    } catch (e) {}
    $("count").textContent = productsTxt(l.length);
    $("fApply").textContent = l.length ? `عرض النتائج (${l.length})` : "لا توجد نتائج";
    /* same products in the same order → keep the DOM (no flicker, no image reload) */
    const key = l.map(p => p.id).join("|") + "#" + (state.wish ? 1 : 0);
    if (key === lastKey) return;
    lastKey = key;
    grid.innerHTML = l.length ? l.map(card).join("")
      : state.wish && !wish.length ? `<div class="empty"><p>لم تضيفي أي منتج إلى المفضلة بعد.</p><a class="btn solid" href="shop.html">تصفّحي المنتجات</a></div>`
      : `<div class="empty"><p>لا توجد منتجات تطابق اختيارك.</p><button type="button" class="btn" id="clr">مسح الفلاتر</button></div>`;
    /* first row loads right away; the rest stay lazy */
    grid.querySelectorAll(".card:nth-child(-n+4) img").forEach(i => { i.loading = "eager"; });
    const clr = $("clr"); if (clr) clr.onclick = () => { clearAll(); render(); };
  }

  /* typing a price re-renders after a short pause, everything else is instant */
  let tm; const later = () => { clearTimeout(tm); tm = setTimeout(() => render(), 160); };
  $("pMin").addEventListener("input", later); $("pMax").addEventListener("input", later);
  document.querySelectorAll("#fIn,#fOut,#sort").forEach(el => el.addEventListener("input", () => render()));
  const bind = (box, set) => $(box).addEventListener("change", e => { e.target.checked ? set.add(e.target.value) : set.delete(e.target.value); render(); });
  bind("catList", state.cats); bind("colorList", state.colors);
  document.addEventListener("wishchange", () => { if (state.wish) render(); });

  /* ---- in-place navigation: any link to this page (category bar, header, footer, search) just updates the list ---- */
  const markNav = () => document.querySelectorAll(".nav a,.mnav-links a").forEach(a => {
    const [hp, hq] = a.getAttribute("href").split("?"); if (hp !== page) return;
    const q = location.search.replace(/^\?/, ""), on = hq ? q.split("&").includes(hq) : !q.includes("new=1");
    a.classList.toggle("active", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
  function toGrid() {   /* after switching, don't leave the visitor halfway down a different list */
    const y = grid.getBoundingClientRect().top + scrollY - (mobile() ? 122 : 100);
    if (scrollY > y) scrollTo({ top: Math.max(0, y), behavior: "instant" });
  }
  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]"); if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname !== location.pathname) return;
    e.preventDefault();
    const fromBar = !!a.closest("#catbar");
    closeAll(true); closeSheet();
    const sp = new URLSearchParams(u.search);
    if (fromBar) { const cur = new URLSearchParams(location.search); ["sort", "av", "min", "max", "color"].forEach(k => { if (cur.has(k) && !sp.has(k)) sp.set(k, cur.get(k)); }); }
    loadParams(sp); render(true); markNav();
    if (fromBar) toGrid(); else scrollTo({ top: 0, behavior: "instant" });
  });
  addEventListener("popstate", () => { loadParams(new URLSearchParams(location.search)); render(); markNav(); });

  /* ---- filters ----
     desktop: dropdowns — opening one closes the others; clicking elsewhere (or Esc) closes all
     phones (≤760px): one bottom sheet with every filter as an accordion, "عرض النتائج" closes it */
  const filters = [...document.querySelectorAll("details.filter")];
  filters.forEach(d => d.addEventListener("toggle", () => { if (d.open && !mobile()) filters.forEach(o => { if (o !== d) o.open = false; }); }));
  document.addEventListener("click", e => { if (!mobile()) filters.forEach(d => { if (d.open && !d.contains(e.target)) d.open = false; }); });

  const sheet = $("fSheet"), back = $("fBack"), fBtn = $("fBtn");
  function openSheet() {
    sheet.classList.add("open"); back.hidden = false; requestAnimationFrame(() => back.classList.add("on"));
    document.documentElement.classList.add("fs-lock"); fBtn.setAttribute("aria-expanded", "true");
    $("fClose").focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheet.classList.contains("open")) return;
    sheet.classList.remove("open"); back.classList.remove("on"); document.documentElement.classList.remove("fs-lock"); fBtn.setAttribute("aria-expanded", "false");
    setTimeout(() => { if (!sheet.classList.contains("open")) back.hidden = true; }, 260);
  }
  fBtn.onclick = openSheet; $("fClose").onclick = closeSheet; $("fApply").onclick = closeSheet; back.onclick = closeSheet;
  $("fClear").onclick = () => { clearAll(); render(); };
  matchMedia("(max-width:760px)").addEventListener("change", closeSheet);
  document.addEventListener("keydown", e => { if (e.key === "Escape") { filters.forEach(d => { if (!mobile()) d.open = false; }); closeSheet(); } });

  render();
};
