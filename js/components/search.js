/* js/components/search.js — Search panel. Arabic-friendly (ignores diacritics and alef/yaa/taa-marbuta spelling), searches name,
   category and colour. Enter (or "عرض كل النتائج") opens the shop filtered with the same words. */
function initSearch() {
  const panel = document.getElementById("searchPanel"), input = document.getElementById("searchInput"), res = document.getElementById("searchResults");
  document.querySelectorAll('[data-open="search"]').forEach(b => b.onclick = () => { closeAll(); panel.classList.add("open"); document.getElementById("overlay").classList.add("open"); input.focus(); });
  const find = q => { const w = norm(q).split(" ").filter(Boolean); return SHELF.filter(p => { const t = norm(p.name + " " + catName(p.cat) + " " + colorLabelOf(p)); return w.every(x => t.includes(x)); }); };
  window.findProducts = find;
  input.oninput = () => {
    const q = input.value.trim();
    if (!q) { res.innerHTML = ""; return; }
    const m = find(q);
    res.innerHTML = m.length
      ? m.slice(0, 6).map(p => `<a href="product.html?id=${p.id}"><span class="t" style="--tint:${tintOf(p)}">${productVisual(p, 0, "")}</span><span>${p.name}</span><span>${fmt(p.price)}</span></a>`).join("")
        + (m.length > 6 ? `<a class="all" href="shop.html?q=${encodeURIComponent(q)}">عرض كل النتائج (${m.length})</a>` : "")
      : `<p>لا توجد نتائج لـ "${esc(q)}"</p>`;
  };
  input.onkeydown = e => { if (e.key === "Enter" && input.value.trim()) location.href = "shop.html?q=" + encodeURIComponent(input.value.trim()); };
}
