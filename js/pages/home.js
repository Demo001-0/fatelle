/* js/pages/home.js — page logic for home.html (defines window.pageInit) */
window.pageInit = () => {
  document.getElementById("featured").innerHTML = SHELF.filter(p => p.available).slice(0, 8).map(card).join("");

  /* category cards: photo of the first piece + name + count. Categories with nothing to show are hidden. */
  const cc = document.querySelector(".cats");
  const catOf = a => new URL(a.href, location.href).searchParams.get("cat");
  cc.querySelectorAll(".ccard").forEach(a => {
    const cat = catOf(a);
    const items = SHELF.filter(p => p.cat === cat);
    if (!items.length) { a.remove(); return; }
    a.innerHTML = `<div class="cc-img${items[0].cutout ? " has-cut" : ""}" style="--tint:${tintOf(items[0])}">${productVisual(items[0], 0, "")}</div>
      <div class="cc-info"><h3>${catName(cat)}</h3><div class="cc-count">${piecesTxt(items.length)}</div></div>`;
  });
  cc.style.setProperty("--n", Math.min(4, cc.children.length));
  if (!cc.children.length) cc.closest(".section").hidden = true;

  /* the sale banner only shows while something is on sale */
  const sale = document.getElementById("saleSec");
  if (sale && !SHELF.some(p => p.compare)) sale.hidden = true;
};
