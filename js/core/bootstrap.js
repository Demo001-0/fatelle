/* js/core/bootstrap.js — Boot sequence (runs layout, wires UI, loads reveal effect) */
document.addEventListener("DOMContentLoaded", () => {
  layout();
  document.querySelectorAll('[data-open="cart"]').forEach(b => b.onclick = openCart);
  document.getElementById("closeCart").onclick = closeAll;
  document.getElementById("closeNav").onclick = closeAll;
  document.getElementById("openMenu").onclick = openMenu;
  document.getElementById("overlay").onclick = closeAll;
  document.addEventListener("keydown", e => e.key==="Escape" && closeAll());
  document.getElementById("newsletter").onsubmit = e => {e.preventDefault(); e.target.reset(); toast("شكرًا لاشتراكك!")};
  const hd = document.getElementById("header"), onScroll = () => hd.classList.toggle("scrolled", scrollY > 4);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });
  initSearch(); renderCart(); renderWish();
  if (window.pageInit) window.pageInit();
  ["reveal","scroll3d","mobile-anim","depth3d","silk3d","tilt3d","shake","ink","theme","totop","flying-butterfly"].forEach(n => { const fx = document.createElement("script"); fx.src = `../js/features/${n}.js`; document.body.appendChild(fx); });
});
