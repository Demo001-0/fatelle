/* js/core/navigation.js — Current page and navigation links */
const page = location.pathname.split("/").pop() || "index.html";
const navLinks = [["home.html","الرئيسية"],["shop.html","المتجر"],["shop.html?new=1","وصل حديثًا"],["info.html?p=about","من نحن"],["info.html?p=policy","سياستنا"],["info.html?p=contact","تواصلي معنا"]];
