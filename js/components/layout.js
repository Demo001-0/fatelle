/* js/components/layout.js — Shared header, drawers and footer */
function layout() {
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  /* active link: matches page + (optional) query, e.g. shop.html?sort=new or info.html?p=about */
  const isActive = h => {
    const [hp, hq] = h.split("?"), q = location.search.replace(/^\?/, "");
    if (hp !== page) return false;
    return hq ? q.split("&").includes(hq) : !q.includes("new=1") && !(hp === "info.html");
  };
  /* desktop nav: every link has two icons — outline (inactive) and filled (active); CSS swaps them (css/components/header.css) */
  const NI = {
    "home.html":'<path d="M3 11.4 12 4l9 7.4V20a1 1 0 0 1-1 1h-4.5v-6h-7v6H4a1 1 0 0 1-1-1z"/>',
    "shop.html":'<path d="M5 8.5h14l-1 12.5H6z"/><path class="k" d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
    "shop.html?new=1":'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16.5v4M17 18.5h4"/>',
    "info.html?p=about":'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/>',
    "info.html?p=policy":'<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/>',
    "info.html?p=contact":'<path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>'
  };
  const ni = h => NI[h] ? `<i class="ni"><svg class="o" viewBox="0 0 24 24" aria-hidden="true">${NI[h]}</svg><svg class="f" viewBox="0 0 24 24" aria-hidden="true">${NI[h]}</svg></i>` : "";
  const dlinks = navLinks.map(([h, t]) => `<a href="${h}" class="${isActive(h) ? "active" : ""}"${isActive(h) ? ' aria-current="page"' : ""}>${ni(h)}<span>${t}</span></a>`).join("");
  const on = (...pages) => pages.includes(page) ? "on" : "";

  document.body.insertAdjacentHTML("afterbegin", `
  <header class="header" id="header">
    <div class="container header-row">
      <button type="button" class="icon-btn menu-btn" id="openMenu" aria-label="القائمة">${icons.more}</button>
      <a class="logo" href="home.html" aria-label="Fatelle"><img src="../assets/images/brand/logo-pink.png" alt="Fatelle" width="1920" height="1080"></a>
      <nav class="nav" id="nav" aria-label="التنقل الرئيسي">${dlinks}</nav>
      <div class="h-actions"><i class="h-sep" aria-hidden="true"></i>
        <button class="icon-btn h-search" data-open="search" aria-label="بحث">${icons.search}</button>
        <button class="icon-btn lang-btn" id="langBtn" aria-label="Language / اللغة"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><span class="lang-txt"></span></button><button type="button" class="icon-btn theme-btn" id="themeBtn" aria-label="الوضع الداكن / الفاتح" title="الوضع الداكن / الفاتح"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="mn" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/><g class="sn"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg></button>
        <a class="icon-btn contact-btn" href="info.html?p=contact" aria-label="تواصلي معنا">${icons.user}</a>
        <a class="icon-btn h-wish" href="shop.html?wish=1" aria-label="المفضلة">${icons.heart}<span class="wish-count" data-n="0">0</span></a>
        <button class="icon-btn h-cart" id="openCart" data-open="cart" aria-label="سلة التسوق">${icons.bag}<span class="cart-count" id="cartCount" data-n="0">0</span></button>
      </div>
    </div>
  </header>
  <aside class="mnav" id="mnav" aria-label="القائمة">
    <div class="mnav-head"><span class="mnav-av"><img src="../assets/images/brand/logo-mark.png" alt="" width="384" height="384"></span><span class="mnav-name">Fatelle</span><button class="icon-btn" id="closeNav" aria-label="إغلاق القائمة">×</button></div>
    <div class="mnav-links">${dlinks}</div>
    <div class="mnav-more">
      <button type="button" class="mnav-item" data-open="search">${icons.search}<span>بحث</span></button>
      <a class="mnav-item" href="shop.html?wish=1">${icons.heart}<span>المفضلة</span></a>
      <button type="button" class="mnav-item" data-open="cart">${icons.bag}<span>السلة</span></button>
    </div>
    <div class="mnav-more mnav-foot">
      <button type="button" class="mnav-item mnav-theme">${icons.sun}<span class="to-dark">الوضع الداكن</span><span class="to-light">الوضع الفاتح</span></button>
      <button type="button" class="mnav-item mnav-lang" aria-label="Language / اللغة"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg></button>
    </div>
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
      <div><img class="footer-logo" src="../assets/images/brand/logo.png" alt="Fatelle" width="1920" height="1080"><p>أزياء محجبات بروح هادئة وأنيقة — لكل امرأة أنيقة في يومها.</p>
        <form id="newsletter"><input type="email" required placeholder="بريدك الإلكتروني"><button>اشتراك</button></form></div>
      <div><h5>تسوّقي</h5><ul><li><a href="shop.html">كل المنتجات</a></li><li><a href="home.html#dressup">لبّسي الموديل</a></li>${cats.map(c => `<li><a href="shop.html?cat=${c}">${catName(c)}</a></li>`).join("")}</ul></div>
      <div><h5>المساعدة</h5><ul><li><a href="info.html?p=about">من نحن</a></li><li><a href="info.html?p=policy">سياستنا</a></li><li><a href="info.html?p=contact">تواصلي معنا</a></li></ul></div>
    </div>
    <p class="copy">© ${new Date().getFullYear()} ${BRAND}. جميع الحقوق محفوظة.</p>
  </div></footer>`);
}
