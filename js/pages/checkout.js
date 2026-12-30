/* إتمام الطلب ثم عرض الفاتورة */
(() => {
  const box = document.getElementById("co");
  const ERR = { BAD_CODE: "كود الخصم غير صالح", OUT_OF_STOCK: "إحدى القطع نفدت من المقاس المطلوب", UNAVAILABLE: "إحدى القطع غير متاحة",
    BAD_CUSTOMER: "راجعي الاسم ورقم الجوال والمدينة والعنوان", BAD_CART: "راجعي السلة (الحد 10 قطع من كل منتج)" };
  const msg = e => ERR[e.message] || "تعذر الاتصال، حاولي مرة أخرى";
  if (!cart.length) { box.innerHTML = `<p>سلتك فارغة. <a href="shop.html"><b>تسوّقي الآن</b></a></p>`; return; }
  const sub = cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  let pct = 0, code = "";
  box.innerHTML = `<h1>إتمام الطلب</h1><form id="coForm">
    <label>الاسم<input name="name" required minlength="2" maxlength="80" autocomplete="name"></label>
    <label>رقم الجوال<input name="phone" type="tel" required minlength="8" autocomplete="tel"></label>
    <label>المدينة<input name="city" required minlength="2" maxlength="60" autocomplete="address-level2"></label>
    <label>العنوان<input name="address" required minlength="5" maxlength="300" autocomplete="street-address"></label>
    <label>كود الخصم<span class="co-row"><input id="coCode" maxlength="30"><button type="button" class="btn" id="coApply">تطبيق</button></span></label>
    <p id="coSum"></p><p>الدفع عند الاستلام</p><p id="coErr" role="alert"></p>
    <button class="btn solid full">تأكيد الطلب</button></form>`;
  const $ = id => document.getElementById(id);
  const sum = () => { const d = Math.round(sub * pct / 100); $("coSum").innerHTML = `المجموع: ${fmtText(sub)}${d ? ` · الخصم: ${fmtText(d)}` : ""} · <b>الإجمالي: ${fmtText(sub - d)}</b>`; };
  sum();
  $("coApply").onclick = async () => {
    const v = $("coCode").value.trim(); $("coErr").textContent = "";
    try {
      const r = v ? await sbRpc("check_coupon", { p_code: v }) : null;
      pct = r || 0; code = r ? v : ""; if (v && !r) $("coErr").textContent = ERR.BAD_CODE;
    } catch (e) { pct = 0; code = ""; $("coErr").textContent = msg(e); }
    sum();
  };
  $("coCode").oninput = () => { pct = 0; code = ""; sum(); };
  $("coForm").onsubmit = async e => {
    e.preventDefault();
    const btn = e.target.querySelector(".solid"); btn.disabled = true; $("coErr").textContent = "";
    try {
      const typed = $("coCode").value.trim();
      const o = await sbRpc("place_order", { p_customer: Object.fromEntries(new FormData(e.target)), p_items: cart.map(i => ({ id: i.id, qty: i.qty, size: i.size || null })), p_code: typed || code || null });
      cart = []; saveCart(); invoice(o);
    } catch (er) { $("coErr").textContent = msg(er); btn.disabled = false; }
  };
  function invoice(o) {
    box.innerHTML = `<div class="inv"><img src="../assets/images/brand/logo.png" alt="Fatelle" width="90">
      <h1>فاتورة طلب رقم ${o.id}</h1><p>${new Date(o.created_at).toLocaleString("ar-EG")}</p>
      <p>${esc(o.name)} · <bdi>${esc(o.phone)}</bdi><br>${esc(o.city)}، ${esc(o.address)}</p>
      <table><tr><th>المنتج</th><th>المقاس</th><th>الكمية</th><th>السعر</th></tr>
      ${o.items.map(i => `<tr><td>${esc(i.name)}</td><td>${esc(i.size || "-")}</td><td>${i.qty}</td><td>${fmtText(i.price * i.qty)}</td></tr>`).join("")}</table>
      <p>المجموع: ${fmtText(o.subtotal)}<br>${o.discount ? `الخصم (${esc(o.coupon)}): ${fmtText(o.discount)}<br>` : ""}<b>الإجمالي: ${fmtText(o.total)}</b><br>
      الشحن: ${o.subtotal >= FREE_SHIPPING ? "مجاني" : "غير مشمول، يتحدد عند التأكيد"}<br>الدفع عند الاستلام</p></div>
      <button type="button" class="btn solid full" onclick="print()">طباعة أو حفظ PDF</button>`;
    scrollTo(0, 0);
  }
})();
