/* js/pages/info.js — page logic for info.html (defines window.pageInit) */
const PAGES = {
  about: { t:"من نحن", h:`<p>Fatelle علامة أزياء محجبات للمرأة الأنيقة الواثقة. نصمم الحجابات والعبايات والخمارات والأطقم بأقمشة ناعمة وخطوط انسيابية وألوان هادئة — أناقة بسيطة بلا تعقيد.</p><p>هوية عربية بلمسة عالمية: كل قطعة مصممة لتنساب بجمال وتلبسينها براحة كل يوم.</p>` },
  policy: { t:"سياستنا", h:`<h2>التوصيل والاستلام</h2><p>المنتج موجود في المحل، والاستلام منه مباشرة علشان نوفّر عليكِ تكاليف الشحن.</p><h2>الاسترجاع</h2><p>يمكن استرجاع القطع غير المستخدمة وعليها بطاقاتها خلال 14 يومًا. <b>المنتجات المخفّضة غير قابلة للاسترجاع.</b></p><h2>الدفع</h2><p>الدفع عند الاستلام من المحل.</p>` },
  contact: { t:"تواصلي معنا", h:`<p>عندك سؤال عن المقاسات أو الأقمشة أو طلب؟ أرسلي لنا رسالة.</p><form class="contact-form" id="cf"><input required placeholder="الاسم"><input type="email" required placeholder="البريد الإلكتروني"><input placeholder="رقم الهاتف"><textarea rows="5" required placeholder="رسالتك"></textarea><button class="btn solid">إرسال</button></form>` }
};
window.pageInit = () => {
  const k = new URLSearchParams(location.search).get("p");
  const d = PAGES[k] || PAGES.about;
  document.title = d.t + " – " + BRAND;
  document.getElementById("content").innerHTML = `<h1>${d.t}</h1>${d.h}`;
  const cf = document.getElementById("cf");
  if (cf) cf.onsubmit = e => { e.preventDefault(); cf.reset(); toast("تم إرسال رسالتك!"); };
};
