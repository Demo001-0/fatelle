/* js/core/ui.js — Toast, drawers, overlay and scroll-lock helpers */
let _focusBack = null;
const _shell = () => document.querySelectorAll("main,.footer,.header,.bnav,.announce,.totop");
function setOverlay(on){
  document.getElementById("overlay").classList.toggle("open", on);
  document.documentElement.classList.toggle("lock", on);
  _shell().forEach(n => on ? n.setAttribute("inert", "") : n.removeAttribute("inert")); /* keyboard focus stays inside the open panel */
}
function openPanel(id, focusSel){
  closeAll(true);
  _focusBack = document.activeElement;
  document.getElementById(id).classList.add("open"); setOverlay(true);
  const f = focusSel && document.querySelector(focusSel); if (f) setTimeout(() => f.focus({ preventScroll: true }), 60);
}
function closeAll(silent){
  const was = ["drawer", "searchPanel", "mnav"].some(i => document.getElementById(i).classList.contains("open"));
  ["drawer", "searchPanel", "mnav"].forEach(i => document.getElementById(i).classList.remove("open"));
  setOverlay(false);
  if (!silent && was && _focusBack && _focusBack.focus) { try { _focusBack.focus({ preventScroll: true }); } catch (e) {} }
}
const openCart = () => openPanel("drawer", "#closeCart");
const openMenu = () => openPanel("mnav", "#closeNav");

/* toast(message, { action: "تراجع", fn: () => … }) */
function toast(msg, o = {}){
  const t = document.getElementById("toast");
  t.textContent = "";
  const s = document.createElement("span"); s.textContent = msg; t.append(s);
  if (o.action) { const b = document.createElement("button"); b.type = "button"; b.textContent = o.action; b.onclick = () => { t.classList.remove("show"); o.fn && o.fn(); }; t.append(b); }
  t.classList.toggle("has-action", !!o.action);
  t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), o.ms || (o.action ? 5000 : 2200));
}

/* small bottom-sheet dialog (<dialog id="dlg">) */
function openDialog(html){
  const d = document.getElementById("dlg");
  d.innerHTML = html;
  d.querySelectorAll("[data-close]").forEach(b => b.onclick = () => d.close());
  if (!d.open) d.showModal();
}

/* breadcrumbs: crumbsLis([["الرئيسية", "home.html"], ["المتجر", "shop.html"], ["اسم الصفحة الحالية"]]) → the <li>s for a <nav class="crumbs"><ol>.
   Every item but the last is a link; the last is the current page. Styles: css/components/crumbs.css */
function crumbsLis(items){
  return items.map(([t, h], i) => i === items.length - 1
    ? `<li><span aria-current="page">${esc(t)}</span></li>`
    : `<li><a href="${h}">${esc(t)}</a></li>`).join("");
}
