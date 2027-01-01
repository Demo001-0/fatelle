/* المنتجات من Supabase: أول ما يبقى فيه منتج واحد بصورة، كل المنتجات التجريبية بتختفي من الموقع */
(() => {
  let rows;
  try {
    const x = new XMLHttpRequest();
    x.open("GET", SB_URL + "/rest/v1/products?select=*&order=created_at.desc", false);  /* متزامن: باقي السكربتات محتاجة القائمة جاهزة */
    x.setRequestHeader("apikey", SB_KEY);
    x.send();
    if (x.status === 200) { rows = JSON.parse(x.responseText); localStorage.setItem("ft-db", x.responseText); }
  } catch (e) {}
  if (!rows) try { rows = JSON.parse(localStorage.getItem("ft-db")); } catch (e) {}  /* آخر نسخة لو النت وقع */
  rows = (rows || []).filter(r => Array.isArray(r.images) && r.images.length);
  if (!rows.length) return;

  const url = s => /^https?:/.test(s) ? s : `${SB_URL}/storage/v1/object/public/products/${encodeURIComponent(s)}`;
  const local = PRODUCTS.filter(p => p.spin || p.dress);
  PRODUCTS.length = 0;
  RAIL_PRODUCTS.length = 0;
  PRODUCTS.push(...rows.map(r => {
    const imgs = r.images.map(url);
    return { id: r.id, name: r.name, cat: r.cat, price: +r.price, compare: r.compare ? +r.compare : null, available: r.available, hidden: r.hidden,
      desc: r.description, img: imgs[0], imgs, colors: r.color ? [r.color] : [],
      sizes: r.sizes && r.sizes.length ? r.sizes : undefined, stock: r.stock, new: true, bg: "#f1eee5" };
  }));
  PRODUCTS.unshift(...local);
  window.FT_REMOTE = true;
})();
