/* js/components/layout.js — Shared header, drawers and footer */
function layout() {
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  /* active link: matches page + (optional) query, e.g. shop.html?sort=new or info.html?p=about */
  const isActive = h => {
    const [hp, hq] = h.split("?"), q = location.search.replace(/^\?/, "");
    if (hp !== page) return false;
    return hq ? q.split("&").includes(hq) : !q.includes("new=1") && !(hp === "info.html");
  };
  const links = navLinks.map(([h, t]) => `<a href="${h}" class="${isActive(h) ? "active" : ""}"${isActive(h) ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const on = (...pages) => pages.includes(page) ? "on" : "";

  document.body.insertAdjacentHTML("afterbegin", `
  <header class="header" id="header">
    <div class="container header-row">
      <button type="button" class="icon-btn menu-btn" id="openMenu" aria-label="القائمة">${icons.more}</button>
      <a class="logo" href="home.html" aria-label="فتيل"><img src="../assets/images/brand/logo-pink.png" alt="Fatelle فتيل" width="1920" height="1080"></a>
      <nav class="nav" id="nav" aria-label="التنقل الرئيسي">${links}</nav>
      <div class="h-actions">
        <button class="icon-btn h-search" data-open="search" aria-label="بحث">${icons.search}</button>
        <button class="icon-btn lang-btn" id="langBtn" aria-label="Language / اللغة"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span class="lang-txt"></span></button>
        <a class="icon-btn contact-btn" href="info.html?p=contact" aria-label="تواصلي معنا">${icons.user}</a>
        <a class="icon-btn h-wish" href="shop.html?wish=1" aria-label="المفضلة">${icons.heart}<span class="wish-count" data-n="0">0</span></a>
        <button class="icon-btn h-cart" id="openCart" data-open="cart" aria-label="سلة التسوق">${icons.bag}<span class="cart-count" id="cartCount" data-n="0">0</span></button>
      </div>
    </div>
  </header>
  <aside class="mnav" id="mnav" aria-label="القائمة">
    <div class="mnav-head"><span>القائمة</span><button class="icon-btn" id="closeNav" aria-label="إغلاق القائمة">×</button></div>
    <div class="mnav-links">${links}</div>
    <button type="button" class="mnav-lang" aria-label="Language / اللغة"></button>
  </aside>
  <div class="search-panel" id="searchPanel"><div class="container">
    <input id="searchInput" placeholder="ابحثي عن منتج..." autocomplete="off"><div class="search-results" id="searchResults"></div>
  </div></div>
  <div class="overlay" id="overlay"></div>
  <aside class="drawer" id="drawer" aria-label="سلة التسوق">
    <div class="drawer-head"><span>سلة التسوق</span><button class="icon-btn" id="closeCart" aria-label="إغلاق" style="font-size:26px">×</button></div>
    <div class="drawer-body" id="cartBody"></div>
    <div class="drawer-foot" id="cartFoot"></div>
  </aside><div class="toast" id="toast"></div><dialog class="sheet" id="dlg" aria-label="إضافة سريعة"></dialog>`);

  const cats = [...new Set(SHELF.map(p => p.cat))];
  document.body.insertAdjacentHTML("beforeend", `
  <footer class="footer"><div class="container">
    <div class="cols">
      <div><img class="footer-logo" src="../assets/images/brand/logo.png" alt="Fatelle فتيل" width="1920" height="1080"><p>أزياء محجبات بروح هادئة وأنيقة — لكل امرأة أنيقة في يومها.</p>
        <form id="newsletter"><input type="email" required placeholder="بريدك الإلكتروني"><button>اشتراك</button></form></div>
      <div><h5>تسوّقي</h5><ul><li><a href="shop.html">كل المنتجات</a></li>${cats.map(c => `<li><a href="shop.html?cat=${c}">${catName(c)}</a></li>`).join("")}</ul></div>
      <div><h5>المساعدة</h5><ul><li><a href="info.html?p=about">من نحن</a></li><li><a href="info.html?p=policy">سياستنا</a></li><li><a href="info.html?p=contact">تواصلي معنا</a></li></ul></div>
    </div>
    <p class="copy">© ${new Date().getFullYear()} ${BRAND}. جميع الحقوق محفوظة.</p>
  </div></footer>`);
}
