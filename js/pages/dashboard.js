/* لوحة تحكم Fatelle: كل البيانات من Supabase، والصلاحيات متأمنة في setup.sql */
(() => {
  const $ = s => document.querySelector(s), SIZES = ["S", "M", "L", "XL"];
  const ST = { new: "جديد", prep: "قيد التجهيز", ship: "تم الشحن", ok: "تم التسليم", off: "ملغي" };
  const TITLES = { home: "الرئيسية", products: "المنتجات", orders: "الطلبات", customers: "العملاء", coupons: "الكوبونات" };
  let ses = store.get("ft-ses", null), products = [], orders = [], coupons = [], q = "";

  async function api(path, { method = "GET", body, type } = {}) {
    if (ses && Date.now() > ses.until && !path.startsWith("/auth")) await signIn("refresh_token", { refresh_token: ses.refresh_token });
    const headers = { apikey: SB_KEY, Prefer: "return=representation" };
    if (ses) headers.Authorization = "Bearer " + ses.access_token;
    if (body) headers["Content-Type"] = type || "application/json";
    const r = await fetch(SB_URL + path, { method, headers, body: type || !body ? body : JSON.stringify(body) });
    const d = await r.json().catch(() => null);
    if (!r.ok) throw new Error(d?.message || d?.error_description || d?.msg || r.status);
    return d;
  }
  async function signIn(grant, body) {
    ses = null; store.set("ft-ses", null);
    const d = await api("/auth/v1/token?grant_type=" + grant, { method: "POST", body });
    ses = { ...d, until: Date.now() + (d.expires_in - 60) * 1000 }; store.set("ft-ses", ses);
  }
  const write = async (path, method, body) => { const d = await api("/rest/v1/" + path, { method, body }); if (!d?.length) throw new Error("لم يتم الحفظ، راجعي صلاحية الحساب"); };
  const byKey = (table, key, v) => `${table}?${key}=eq.${encodeURIComponent(v)}`;
  async function load() {
    [products, orders, coupons] = await Promise.all(["products?select=*&order=created_at.desc", "orders?select=*&order=id.desc", "coupons?select=*&order=code"].map(p => api("/rest/v1/" + p)));
    render();
  }
  const run = async fn => { try { await fn(); await load(); } catch (e) { alert("تعذّر: " + e.message); } };

  const url = s => /^(https?:|\.\.\/)/.test(s) ? s : `${SB_URL}/storage/v1/object/public/products/${s}`;
  // data-label: على الموبايل كل صف بيتحول لكارت، وكل خانة بتاخد اسم العمود من هنا
  const labeled = (heads, row) => { let i = 0; return row.replace(/<td>/g, () => `<td data-label="${heads[i++]}">`); };
  const table = (kind, heads, rows) => rows.length ? `<div class="scroll"><table class="t-${kind}"><thead><tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => labeled(heads, r)).join("")}</tbody></table></div>` : `<p class="empty">لا توجد بيانات بعد.</p>`;
  const options = (obj, val) => Object.entries(obj).map(([k, v]) => `<option value="${esc(k)}"${k === val ? " selected" : ""}>${esc(v)}</option>`).join("");
  const field = (label, name, val = "", extra = "required") => `<label>${label}<input name="${name}" value="${esc(val ?? "")}" ${extra}></label>`;
  const select = (label, name, obj, val) => `<label>${label}<select name="${name}">${options(obj, val)}</select></label>`;
  const prod = (img, name) => `<div class="prod">${img ? `<img class="thumb" src="${esc(url(img))}" alt="" loading="lazy">` : `<span class="thumb"></span>`}<span>${esc(name)}</span></div>`;
  const stock = p => p.stock == null ? "غير متتبع" : typeof p.stock === "number" ? p.stock : `<div class="sizes">${(p.sizes || []).map(s => { const n = stockOf(p, s); return `<span class="${n <= 0 ? "out" : stockLow(n) ? "low" : ""}">${s}<b>${n}</b></span>`; }).join("")}</div>`;
  const live = () => orders.filter(o => o.status !== "off");
  const orderTable = list => table("orders", ["الطلب", "العميلة", "المنتجات", "التاريخ", "الإجمالي", "الحالة"], list.map(o => `<tr><td><bdi>#${o.id}</bdi></td><td>${esc(o.name)}<br><bdi>${esc(o.phone)}</bdi><br>${esc(o.city)}، ${esc(o.address)}</td><td>${o.items.map(i => `${esc(i.name)} ${esc(i.size || "")} × ${+i.qty}`).join("<br>")}</td><td>${new Date(o.created_at).toLocaleDateString("ar-EG")}</td><td>${fmt(o.total)}</td><td><select data-order="${o.id}" aria-label="حالة الطلب">${options(ST, o.status)}</select></td></tr>`));
  const productRows = () => {
    const demo = !products.length;
    return table("products", ["المنتج", "القسم", "السعر", "المخزون", "الحالة", ""], (demo ? PRODUCTS : products).filter(p => norm(p.name).includes(norm(q))).map(p => {
      const [c, t] = demo ? ["new", "للعرض"] : p.hidden ? ["off", "مخفي"] : !p.available ? ["off", "غير متاح"] : ["ok", "معروض"];
      return `<tr><td>${prod(demo ? p.img : p.images[0], p.name)}</td><td>${catName(p.cat)}</td><td>${fmt(p.price)}</td><td>${stock(p)}</td><td><span class="tag ${c}">${t}</span></td><td>${demo ? "" : `<button class="link" data-edit="${esc(p.id)}">تعديل</button>`}</td></tr>`;
    }));
  };

  const views = {
    home() {
      const week = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return [d.toLocaleDateString("ar-EG", { weekday: "short" }), live().filter(o => new Date(o.created_at).toDateString() === d.toDateString()).reduce((a, o) => a + +o.total, 0)]; });
      const max = Math.max(1, ...week.map(w => w[1])), low = products.filter(p => p.stock != null && (typeof p.stock === "number" ? [p.stock] : Object.values(p.stock)).some(n => n <= LOW_STOCK));
      const stats = [[fmt(live().reduce((a, o) => a + +o.total, 0)), "إجمالي المبيعات"], [orders.length, "الطلبات"], [orders.filter(o => o.status === "new").length, "طلبات جديدة"], [products.length, "المنتجات"]];
      return `<section class="panel stats">${stats.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join("")}</section>
      <div class="cols"><section class="panel"><h2>مبيعات آخر ٧ أيام</h2><div class="bars">${week.map(w => `<div><bdi>${fmtNum(w[1])}</bdi><i style="height:${w[1] / max * 75}%"></i>${w[0]}</div>`).join("")}</div></section>
      <section class="panel list"><h2>مخزون قارب على النفاد</h2>${table("low", ["المنتج", "المخزون"], low.map(p => `<tr><td>${prod(p.images[0], p.name)}</td><td>${stock(p)}</td></tr>`))}</section></div>
      <section class="panel list"><h2>أحدث الطلبات</h2>${orderTable(orders.slice(0, 5))}</section>`;
    },
    products: () => `<section class="panel list"><div class="tools"><input id="q" type="search" placeholder="ابحثي باسم المنتج" aria-label="بحث" value="${esc(q)}"><button class="btn" data-edit="">إضافة منتج</button></div>${products.length ? "" : "<p>دي منتجات للعرض، وهتتشال أول ما تضيفي أول منتج.</p>"}<div id="list">${productRows()}</div></section>`,
    orders: () => `<section class="panel list">${orderTable(orders)}</section>`,
    customers() {
      const map = {};
      orders.forEach(o => { const c = map[o.phone] ||= { name: o.name, city: o.city, n: 0, sum: 0 }; if (o.status !== "off") { c.n++; c.sum += +o.total; } });
      return `<section class="panel list">${table("customers", ["العميلة", "الجوال", "المدينة", "الطلبات", "المشتريات"], Object.entries(map).map(([tel, c]) => `<tr><td>${esc(c.name)}</td><td><bdi>${esc(tel)}</bdi></td><td>${esc(c.city)}</td><td>${c.n}</td><td>${fmt(c.sum)}</td></tr>`))}</section>`;
    },
    coupons: () => `<section class="panel list"><div class="tools"><button class="btn" data-coupon>إضافة كوبون</button></div>${table("coupons", ["الكود", "الخصم", "الاستخدام", "الحالة", ""], coupons.map(c => `<tr><td><bdi>${esc(c.code)}</bdi></td><td>${c.percent}%</td><td>${c.used} / ${c.max_uses ?? "∞"}</td><td><button class="tag ${c.active ? "ok" : "off"}" data-toggle="${esc(c.code)}">${c.active ? "مفعّل" : "متوقف"}</button></td><td><button class="link" data-delc="${esc(c.code)}">حذف</button></td></tr>`))}</section>`
  };
  function render() {
    const v = views[location.hash.slice(1)] ? location.hash.slice(1) : "home";
    $("#title").textContent = TITLES[v]; $("#view").innerHTML = views[v]();
    document.querySelectorAll("#nav a").forEach(a => a.hash === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  }

  function dialog(title, fields, onSave, ok = "حفظ", extra = "", locked = false) {
    const d = $("#dlg");
    d.innerHTML = `<form><h2>${title}</h2>${fields}<div class="foot"><p class="err" role="alert"></p><div class="row"><button class="btn">${ok}</button>${locked ? "" : '<button type="button" class="btn ghost" data-close>إلغاء</button>'}${extra}</div></div></form>`;
    d.oncancel = e => { if (locked) e.preventDefault(); };
    d.querySelector("form").onsubmit = async e => {
      e.preventDefault(); const b = e.target.querySelector(".btn"); b.disabled = true;
      try { await onSave(new FormData(e.target)); d.close(); } catch (x) { d.querySelector(".err").textContent = "تعذّر: " + x.message; b.disabled = false; }
    };
    d.showModal();
  }
  const shrink = file => new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const k = Math.min(1, 1200 / img.height), c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k; const x = c.getContext("2d"); x.fillStyle = "#f1eee5"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); c.toBlob(res, "image/jpeg", .85); };
    img.onerror = () => rej(new Error("الصورة غير مقروءة، استخدمي JPG أو PNG")); img.src = URL.createObjectURL(file);
  });
  function editProduct(id) {
    const p = products.find(x => x.id === id);
    dialog(p ? "تعديل المنتج" : "إضافة منتج",
      field("اسم المنتج", "name", p?.name) + select("القسم", "cat", CAT_AR, p?.cat || "Abayas") +
      field("السعر (ر.س)", "price", p?.price, 'type="number" min="1" required') + field("السعر قبل الخصم (اختياري)", "compare", p?.compare, 'type="number" min="1"') +
      field("الوصف", "desc", p?.description, "") + select("اللون", "color", Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [k, v.ar])), p?.color) +
      field(p ? "صور جديدة (تستبدل القديمة)" : "الصور", "photos", "", `type="file" accept="image/*" multiple ${p ? "" : "required"}`) +
      `<span>مخزون المقاسات (للعبايات والأطقم)</span><div class="grid4">${SIZES.map(s => field(s, "s_" + s, p?.stock?.[s], 'type="number" min="0"')).join("")}</div>` +
      field("الكمية (للحجابات والخمارات)", "one", typeof p?.stock === "number" ? p.stock : "", 'type="number" min="0"') +
      select("الظهور في المتجر", "vis", { on: "معروض", out: "غير متاح", hide: "مخفي" }, p?.hidden ? "hide" : p && !p.available ? "out" : "on"),
      async f => {
        const cat = f.get("cat"), vis = f.get("vis"), sizes = ["Hijabs", "Khimars"].includes(cat) ? [] : SIZES, one = f.get("one");
        const row = { name: f.get("name"), cat, price: +f.get("price"), compare: +f.get("compare") || null, description: f.get("desc"), color: f.get("color"), sizes, available: vis === "on", hidden: vis === "hide",
          stock: !sizes.length ? (one === "" ? null : +one) : sizes.some(s => f.get("s_" + s)) ? Object.fromEntries(sizes.map(s => [s, +f.get("s_" + s)])) : null };
        const files = f.getAll("photos").filter(x => x.size);
        if (files.length) row.images = await Promise.all(files.map(async (file, i) => {
          const name = `${Date.now()}-${i}.jpg`;
          await api("/storage/v1/object/products/" + name, { method: "POST", type: "image/jpeg", body: await shrink(file) });
          return name;
        }));
        await write(p ? byKey("products", "id", p.id) : "products", p ? "PATCH" : "POST", row);
        await load();
      }, "حفظ", p ? `<button type="button" class="link" data-delp="${esc(p.id)}">حذف المنتج</button>` : "");
  }
  const newCoupon = () => dialog("إضافة كوبون", field("الكود", "code") + field("نسبة الخصم %", "percent", "", 'type="number" min="1" max="90" required') + field("أقصى عدد استخدام (اختياري)", "max", "", 'type="number" min="1"'),
    async f => { await write("coupons", "POST", { code: f.get("code").trim().toUpperCase(), percent: +f.get("percent"), max_uses: +f.get("max") || null }); await load(); });
  const login = () => dialog("تسجيل الدخول", `<img src="../assets/images/brand/logo-pink.png" alt="Fatelle">` + field("البريد الإلكتروني", "email", "", 'type="email" required') + field("كلمة المرور", "password", "", 'type="password" required'),
    async f => { await signIn("password", { email: f.get("email"), password: f.get("password") }); await start(); }, "دخول", "", true);
  async function start() {
    if (!(await api("/rest/v1/rpc/is_admin", { method: "POST", body: {} }))) throw new Error("الحساب ده ملوش صلاحية");
    document.body.classList.remove("guest");
    await load();
  }

  document.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    const { edit, delp, delc, toggle } = t.dataset;
    if (edit !== undefined) editProduct(edit);
    if ("coupon" in t.dataset) newCoupon();
    if ("close" in t.dataset) $("#dlg").close();
    if (delp && confirm("حذف المنتج نهائيًا؟")) { $("#dlg").close(); run(() => write(byKey("products", "id", delp), "DELETE")); }
    if (delc && confirm("حذف الكوبون؟")) run(() => write(byKey("coupons", "code", delc), "DELETE"));
    if (toggle) run(() => write(byKey("coupons", "code", toggle), "PATCH", { active: !coupons.find(c => c.code === toggle).active }));
  });
  document.addEventListener("input", e => { if (e.target.id === "q") { q = e.target.value; $("#list").innerHTML = productRows(); } });
  document.addEventListener("change", e => { const id = e.target.dataset.order; if (id) run(() => write(byKey("orders", "id", id), "PATCH", { status: e.target.value })); });
  $("#theme").onclick = () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = t; try { localStorage.setItem("ft-theme-v2", t); } catch (e) {} };
  $("#logout").onclick = () => { store.set("ft-ses", null); location.reload(); };
  addEventListener("hashchange", () => { render(); scrollTo(0, 0); });
  if (ses) start().catch(() => { store.set("ft-ses", null); ses = null; document.body.classList.add("guest"); login(); }); else login();
})();
