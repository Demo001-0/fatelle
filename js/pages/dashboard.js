/* js/pages/dashboard.js — لوحة تعمل بدون باك اند: كل شيء محفوظ في متصفح صاحبة المتجر */
(() => {
  const $ = s => document.querySelector(s);
  const SIZES = ["S", "M", "L", "XL"];
  const ST = { new: "جديد", prep: "قيد التجهيز", ship: "تم الشحن", ok: "تم التسليم", off: "ملغي" };
  const TITLES = { home: "الرئيسية", products: "المنتجات", orders: "الطلبات", customers: "العملاء" };
  const data = store.get("ft-admin", null) || window.FT_ADMIN || { products: {} };
  let orders = store.get("ft-orders", []);
  let q = "", filter = "";

  const save = () => {
    try { localStorage.setItem("ft-admin", JSON.stringify(data)); localStorage.setItem("ft-orders", JSON.stringify(orders)); }
    catch (e) { alert("تعذّر الحفظ: مساحة المتصفح ممتلئة. صغّري عدد الصور الجديدة."); }
  };
  const patch = (p, o) => { Object.assign(p, o); data.products[p.id] = { ...data.products[p.id], ...o }; };
  const day = d => d.toLocaleDateString("en-CA");
  const find = id => PRODUCTS.find(p => p.id === id);
  const tracked = p => p.sizes && stockOf(p) !== Infinity;
  /* خصم المخزون عند الطلب وإرجاعه عند الإلغاء */
  const move = (o, n) => { const p = find(o.pid); if (p && tracked(p)) patch(p, { stock: { ...p.stock, [o.size]: Math.max(0, stockOf(p, o.size) + n) } }); };

  const table = (heads, rows) => rows.length ? `<div class="scroll"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>` : `<p>لا توجد بيانات بعد.</p>`;
  const options = (obj, val) => Object.entries(obj).map(([k, v]) => `<option value="${esc(k)}"${k === val ? " selected" : ""}>${esc(v)}</option>`).join("");
  const sizesRow = p => !tracked(p) ? "غير متتبع" : `<div class="sizes">${p.sizes.map(s => { const n = stockOf(p, s); return `<span class="${n <= 0 ? "out" : stockLow(n) ? "low" : ""}">${s}<b>${n}</b></span>`; }).join("")}</div>`;
  const prod = p => `<div class="prod">${p.img ? `<img class="thumb" src="${esc(p.img)}" alt="" loading="lazy">` : `<span class="thumb"></span>`}<span>${esc(p.name)}</span></div>`;
  const orderTable = (list, edit) => table(["الطلب", "العميلة", "المنتج", "التاريخ", "الإجمالي", "الحالة"], list.map(o => `<tr><td><bdi>#${o.id}</bdi></td><td>${esc(o.name)}<br><bdi>${esc(o.phone)}</bdi></td><td>${esc(o.item)} ${o.size || ""} × ${o.qty}</td><td><bdi>${o.date}</bdi></td><td>${fmt(o.total)}</td><td>${edit ? `<select data-order="${o.id}" aria-label="حالة الطلب">${options(ST, o.st)}</select>` : `<span class="tag ${o.st}">${ST[o.st]}</span>`}</td></tr>`));
  const live = () => orders.filter(o => o.st !== "off");

  const views = {
    home() {
      const week = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return [d.toLocaleDateString("ar-EG", { weekday: "short" }), live().filter(o => o.date === day(d)).reduce((a, o) => a + o.total, 0)]; });
      const max = Math.max(1, ...week.map(w => w[1]));
      const low = PRODUCTS.filter(p => !p.hidden && tracked(p) && p.sizes.some(s => stockOf(p, s) <= LOW_STOCK));
      const stats = [[fmt(week.reduce((a, w) => a + w[1], 0)), "مبيعات الأسبوع"], [orders.filter(o => o.st === "new").length, "طلبات جديدة"], [PRODUCTS.length, "منتج"], [low.length, "منتج يحتاج تزويد"]];
      return `<section class="panel stats">${stats.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join("")}</section>
      <div class="cols"><section class="panel"><h2>مبيعات آخر ٧ أيام</h2><div class="bars">${week.map(w => `<div><bdi>${fmtNum(w[1])}</bdi><i style="height:${w[1] / max * 75}%"></i>${w[0]}</div>`).join("")}</div></section>
      <section class="panel"><h2>مقاسات قاربت على النفاد</h2>${table(["المنتج", "المخزون"], low.slice(0, 4).map(p => `<tr><td>${prod(p)}</td><td>${sizesRow(p)}</td></tr>`))}</section></div>
      <section class="panel"><h2>أحدث الطلبات</h2>${orderTable(orders.slice(0, 5))}</section>`;
    },
    products: () => `<section class="panel"><div class="tools"><input id="q" type="search" placeholder="ابحثي باسم المنتج" aria-label="بحث" value="${esc(q)}"><button class="btn" data-edit="">إضافة منتج</button></div><div id="list">${productList()}</div></section>`,
    orders: () => `<section class="panel"><div class="tools"><select id="filter" aria-label="الحالة"><option value="">كل الحالات</option>${options(ST, filter)}</select><button class="btn" data-neworder>إضافة طلب</button></div>${orderTable(orders.filter(o => !filter || o.st === filter), true)}</section>`,
    customers() {
      const map = {};
      orders.forEach(o => { const c = map[o.phone] ||= { name: o.name, city: o.city, n: 0, sum: 0 }; if (o.st !== "off") { c.n++; c.sum += o.total; } });
      return `<section class="panel">${table(["العميلة", "الجوال", "المدينة", "الطلبات", "المشتريات"], Object.entries(map).map(([tel, c]) => `<tr><td>${esc(c.name)}</td><td><bdi>${esc(tel)}</bdi></td><td>${esc(c.city)}</td><td>${c.n}</td><td>${fmt(c.sum)}</td></tr>`))}</section>`;
    }
  };
  const productList = () => table(["المنتج", "القسم", "السعر", "المخزون", "الحالة", ""], PRODUCTS.filter(p => norm(p.name).includes(norm(q))).map(p => {
    const [c, t] = p.hidden ? ["off", "مخفي"] : !p.img ? ["new", "بدون صورة"] : p.available === false ? ["off", "غير متاح"] : ["ok", "معروض"];
    return `<tr><td>${prod(p)}</td><td>${catName(p.cat)}</td><td>${fmt(p.price)}</td><td>${sizesRow(p)}</td><td><span class="tag ${c}">${t}</span></td><td><button class="link" data-edit="${esc(p.id)}">تعديل</button></td></tr>`;
  }));

  function dialog(title, fields, onSave) {
    const d = $("#dlg");
    d.innerHTML = `<form><h2>${title}</h2>${fields}<div class="row"><button class="btn">حفظ</button><button type="button" class="btn ghost" data-close>إلغاء</button></div></form>`;
    d.querySelector("form").onsubmit = async e => { e.preventDefault(); if (await onSave(new FormData(e.target)) !== false) { save(); d.close(); render(); } };
    d.showModal();
  }
  const field = (label, name, val = "", extra = "required") => `<label>${label}<input name="${name}" value="${esc(val)}" ${extra}></label>`;
  const select = (label, name, obj, val) => `<label>${label}<select name="${name}">${options(obj, val)}</select></label>`;

  /* تصغير الصورة قبل حفظها */
  const shrink = file => new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const k = Math.min(1, 900 / img.height), c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k; const x = c.getContext("2d"); x.fillStyle = "#f1eee5"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); res(c.toDataURL("image/jpeg", .82)); };
    img.onerror = rej; img.src = URL.createObjectURL(file);
  });

  function editProduct(id) {
    const p = find(id), sizes = p ? p.sizes : SIZES;
    dialog(p ? "تعديل المنتج" : "إضافة منتج",
      field("اسم المنتج", "name", p?.name) + select("القسم", "cat", CAT_AR, p?.cat || "Abayas") +
      field("السعر (ر.س)", "price", p?.price, 'type="number" min="1" required') + field("الوصف", "desc", p?.desc, "") +
      select("اللون", "color", Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [k, v.ar])), p?.colors?.[0]) +
      field("الصورة", "photo", "", `type="file" accept="image/*" ${p ? "" : "required"}`) +
      (sizes ? `<div class="grid4">${sizes.map(s => field(s, "s_" + s, p && tracked(p) ? stockOf(p, s) : "", 'type="number" min="0"')).join("")}</div>` : "") +
      select("الظهور في المتجر", "vis", { on: "معروض", out: "غير متاح", hide: "مخفي" }, p?.hidden ? "hide" : p?.available === false && stockOf(p) > 0 ? "out" : "on"),
      async f => {
        const o = { name: f.get("name"), cat: f.get("cat"), price: +f.get("price"), desc: f.get("desc"), available: f.get("vis") !== "out", hidden: f.get("vis") === "hide" };
        if (!p || f.get("color") !== p.colors?.[0]) Object.assign(o, { colors: [f.get("color")], colorLabel: "", swatch: [] });
        if (sizes && sizes.some(s => f.get("s_" + s))) o.stock = Object.fromEntries(sizes.map(s => [s, +f.get("s_" + s)]));
        const file = f.get("photo");
        if (file.size) try { o.img = await shrink(file); Object.assign(o, { imgs: [o.img], cutout: false, cloth: false }); } catch (e) { alert("تعذّرت قراءة الصورة، جرّبي JPG أو PNG."); return false; }
        const t = p || { id: "new-" + Date.now(), sizes: SIZES, compare: null, new: true };
        if (!p) PRODUCTS.unshift(t);
        patch(t, o);
      });
  }

  function newOrder() {
    dialog("إضافة طلب",
      field("اسم العميلة", "name") + field("الجوال", "phone", "", 'type="tel" required') + field("المدينة", "city") +
      select("المنتج", "pid", Object.fromEntries(PRODUCTS.filter(p => !p.hidden).map(p => [p.id, p.name]))) +
      select("المقاس", "size", { "": "مقاس واحد", S: "S", M: "M", L: "L", XL: "XL" }, "M") + field("الكمية", "qty", 1, 'type="number" min="1" required'),
      f => {
        const p = find(f.get("pid")), qty = +f.get("qty"), size = p.sizes ? f.get("size") : "";
        if (p.sizes && !size) { alert("اختاري المقاس."); return false; }
        if (tracked(p) && stockOf(p, size) < qty) { alert("المخزون لا يكفي: المتاح " + stockOf(p, size)); return false; }
        const o = { id: 1 + Math.max(1000, ...orders.map(x => x.id)), name: f.get("name"), phone: f.get("phone"), city: f.get("city"), pid: p.id, item: p.name, size, qty, total: p.price * qty, date: day(new Date()), st: "new" };
        orders.unshift(o); move(o, -qty);
      });
  }

  const download = (name, text) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click(); };
  $("#publish").onclick = () => download("admin-data.js", "window.FT_ADMIN = " + JSON.stringify(data) + ";");
  $("#backup").onclick = () => download(`fatelle-backup-${day(new Date())}.json`, JSON.stringify({ data, orders }));
  $("#restore").onclick = () => $("#file").click();
  $("#file").onchange = async e => {
    try {
      const b = JSON.parse(await e.target.files[0].text());
      if (!b.data?.products || !Array.isArray(b.orders)) throw 0;
      if (!confirm("سيتم استبدال البيانات الحالية. متابعة؟")) return;
      Object.assign(data, b.data); orders = b.orders; save(); location.reload();
    } catch (x) { alert("الملف ليس نسخة احتياطية صحيحة."); }
  };

  function render() {
    const v = views[location.hash.slice(1)] ? location.hash.slice(1) : "home";
    $("#title").textContent = TITLES[v]; $("#view").innerHTML = views[v]();
    document.querySelectorAll("#nav a").forEach(a => a.hash === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-edit]");
    if (b) editProduct(b.dataset.edit);
    if (e.target.closest("[data-neworder]")) newOrder();
    if (e.target.closest("[data-close]")) $("#dlg").close();
  });
  document.addEventListener("input", e => { if (e.target.id === "q") { q = e.target.value; $("#list").innerHTML = productList(); } });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "filter") { filter = t.value; render(); }
    if (t.dataset.order) {
      const o = orders.find(x => x.id === +t.dataset.order);
      if ((o.st === "off") !== (t.value === "off")) move(o, t.value === "off" ? o.qty : -o.qty);
      o.st = t.value; save(); render();
    }
  });
  $("#theme").onclick = () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("ft-theme-v2", t); } catch (e) {}
  };
  addEventListener("hashchange", render);
  render();
})();
