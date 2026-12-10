/* js/components/wishlist.js — Favourites (hearts on cards and product pages, "المفضلة" in the shop) */
let wish = store.get("fatelle_wish", []).filter(byId);
const isWish = id => wish.includes(id);

function renderWish(){
  document.querySelectorAll(".wish-count").forEach(el => { el.textContent = wish.length; el.dataset.n = wish.length; });
  document.querySelectorAll("[data-wish]").forEach(b => {
    const on = isWish(b.dataset.wish); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-label", on ? "إزالة من المفضلة" : "أضيفي إلى المفضلة");
  });
}
function toggleWish(id){
  const on = !isWish(id);
  wish = on ? [id, ...wish] : wish.filter(x => x !== id);
  store.set("fatelle_wish", wish); renderWish();
  document.querySelectorAll(`[data-wish="${id}"]`).forEach(b => { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); });
  document.querySelectorAll(".h-wish,.bn-wish").forEach(b => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
  toast(on ? "أُضيف إلى المفضلة" : "أُزيل من المفضلة", on ? { action: "عرض المفضلة", fn: () => location.href = "shop.html?wish=1" } : {});
  document.dispatchEvent(new CustomEvent("wishchange", { detail: { id, on } }));
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-wish]"); if (!b) return;
  e.preventDefault(); e.stopPropagation(); toggleWish(b.dataset.wish);
});
