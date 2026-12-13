/* js/components/cart.js — Cart actions and drawer rendering
   addToCart(id, qty, size, { open:false })  — size is optional (pieces without sizes); open:false adds without opening the drawer */
function addToCart(id, qty = 1, size, o = {}) {
  const key = ck({ id, size }), l = cart.find(i => ck(i) === key);
  /* never put more in the cart than is left in stock for this size (pieces that are not tracked have no limit) */
  const room = stockOf(byId(id), size) - (l ? l.qty : 0);
  if (room <= 0) return toast(l ? "أضفتِ كل الكمية المتاحة من هذه القطعة" : "نفد هذا المقاس");
  const capped = qty > room; if (capped) qty = room;
  l ? l.qty += qty : cart.push(size ? { id, qty, size } : { id, qty });
  saveCart(); if (o.open !== false) openCart();
  if (capped) toast("الكمية المتاحة محدودة — أضفنا المتاح فقط");
}
function changeQty(key, d) {
  const l = cart.find(i => ck(i) === key); if (!l) return;
  if (d > 0 && l.qty + d > stockOf(byId(l.id), l.size)) return toast("وصلتِ لأقصى كمية متاحة");
  l.qty += d; if (l.qty <= 0) cart = cart.filter(i => ck(i) !== key);
  saveCart();
}
function removeLine(key) { cart = cart.filter(i => ck(i) !== key); saveCart(); }

function renderCart() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  document.querySelectorAll(".cart-count").forEach(el => { el.textContent = count; el.dataset.n = count; });
  const body = document.getElementById("cartBody"), foot = document.getElementById("cartFoot");
  if (!cart.length) { body.innerHTML = `<p style="text-align:center;padding:50px 0">سلة التسوق فارغة</p><a class="btn solid full" href="shop.html">تابعي التسوق</a>`; foot.innerHTML = ""; return; }
  const left = FREE_SHIPPING - total;
  body.innerHTML = `<div class="progress">${left > 0 ? `أضيفي منتجات بقيمة <b>${fmt(left)}</b> للحصول على شحن مجاني` : `🎉 حصلتِ على شحن مجاني!`}<div class="track"><div class="fill" style="width:${Math.min(100, total / FREE_SHIPPING * 100)}%"></div></div></div>` +
    cart.map(i => {
      const p = byId(i.id), k = esc(ck(i)), meta = [colorLabelOf(p), i.size ? `المقاس: ${i.size}` : ""].filter(Boolean).join(" · "), left = stockOf(p, i.size);
      return `<div class="line">
      <a class="thumb" href="product.html?id=${p.id}" style="--tint:${tintOf(p)}">${productVisual(p, 0, "")}</a>
      <div><h4><a href="product.html?id=${p.id}">${p.name}</a></h4>${meta ? `<div class="line-meta">${meta}</div>` : ""}${left <= LOW_STOCK ? `<div class="stock sm">${stockMsg(left)}</div>` : ""}<div class="price" style="font-size:15px">${fmt(p.price)}</div>
        <div class="mini-qty"><button type="button" data-qty="-1" data-key="${k}" aria-label="أقل">−</button><span>${i.qty}</span><button type="button" data-qty="1" data-key="${k}" aria-label="أكثر">+</button></div></div>
      <button type="button" class="rm" data-rm="${k}">حذف</button></div>`;
    }).join("");
  foot.innerHTML = `<div class="subtotal"><span>المجموع الفرعي</span><span>${fmt(total)}</span></div><small>يُحسب الشحن عند إتمام الطلب.</small><button class="btn solid full" id="checkout">إتمام الطلب</button>`;
  document.getElementById("checkout").onclick = () => alert("سيتم ربط إتمام الطلب (الدفع والطلبات) في المرحلة القادمة.");
}
document.addEventListener("click", e => {
  const q = e.target.closest("[data-qty]"); if (q) return changeQty(q.dataset.key, +q.dataset.qty);
  const r = e.target.closest("[data-rm]"); if (r) removeLine(r.dataset.rm);
});
