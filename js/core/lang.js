/* js/core/lang.js — Arabic is the default. The globe button switches to English (saved in localStorage).
   English text lives in the dictionary below: Arabic string → English string. Add a line to translate something new. */
(() => {
  const KEY = "fatelle-lang", root = document.documentElement;
  const EN = localStorage.getItem(KEY) === "en";
  if (EN) { root.lang = "en"; root.dir = "ltr"; root.classList.add("en"); }
  document.addEventListener("click", e => {
    if (!e.target.closest("#langBtn,.mnav-lang")) return;
    localStorage.setItem(KEY, EN ? "ar" : "en"); location.reload();
  });
  if (!EN) return;

  const D = {
    /* titles & meta */
    "Fatelle – أزياء المحجبات": "Fatelle – Hijabi Fashion", "المتجر – Fatelle": "Shop – Fatelle", "منتج – Fatelle": "Product – Fatelle",
    "Fatelle — حجابات وعبايات وخمارات وأطقم للمحجبات بأقمشة ناعمة وألوان هادئة.": "Fatelle — hijabs, abayas, khimars and sets for hijabis in soft fabrics and calm colours.",
    /* header, nav, footer */
    "إعلانات": "Announcements", "القائمة": "Menu", "بحث": "Search", "تواصلي معنا": "Contact us", "سلة التسوق": "Shopping cart",
    "إغلاق القائمة": "Close menu", "التنقل الرئيسي": "Main navigation", "التنقل السريع": "Quick navigation", "السلة": "Cart", "المزيد": "More", "ابحثي عن منتج...": "Search for a product...", "إغلاق": "Close",
    "الرئيسية": "Home", "المتجر": "Shop", "مسار التنقل": "Breadcrumb", "الرجوع للأعلى": "Back to top", "وصل حديثًا": "New arrivals", "من نحن": "About us", "سياستنا": "Our policy",
    "شحن مجاني للطلبات فوق": "Free shipping on orders over", "المنتجات المخفّضة غير قابلة للاسترجاع": "Discounted items are non-returnable",
    "أزياء محجبات بروح هادئة وأنيقة — لكل امرأة أنيقة في يومها.": "Hijabi fashion with a calm, elegant spirit — for every elegant woman, every day.",
    "بريدك الإلكتروني": "Your email", "اشتراك": "Subscribe", "تسوّقي": "Shop", "كل المنتجات": "All products", "المساعدة": "Help",
    "جميع الحقوق محفوظة.": "All rights reserved.", "شكرًا لاشتراكك!": "Thanks for subscribing!",
    /* hero (rail) */
    "مجموعة Fatelle الجديدة": "The new Fatelle collection", "مجموعة جديدة": "New collection", "أناقة وتفصيل": "Elegance & tailoring",
    "أزياء": "Fashion", "عدسة": "Lens", "تليق": "that suit", "بكِ": "you", "أقمشة ناعمة مفصّلة بعناية.": "Soft fabrics, tailored with care.", "تُصنع لتدوم.": "Made to last.",
    "تسوّقي المجموعة ←": "Shop the collection →", "تسوّقي المجموعة": "Shop the collection",
    "مرّري فوق القطعة · اضغطي للتفاصيل": "Hover a piece · click to look closer", "المسي القطعة · المسيها مرة ثانية للتفاصيل": "Tap a piece · tap again to look closer",
    "إغلاق ×": "Close ×", "أمامي": "Front", "خلفي": "Back", "جانبي": "Side", "اللون": "Colour", "رمادي فحمي": "Charcoal", "كاكاو": "Cocoa", "أخضر هادي": "Sage", "كريمي": "Ivory", "تيراكوتا وأسود": "Terracotta & Black", "عنابي وبيج": "Burgundy & Beige",
    "عباية مفتوحة بياقة شال وأكمام بأزرار، مع فستان داخلي بنفس اللون.": "An open abaya with a shawl collar and button cuffs, with an inner dress in the same colour.",
    "عباية مفتوحة بقصة انسيابية مع فستان داخلي وحجاب بنفس اللون.": "An open abaya with a flowing cut, an inner dress and a matching hijab.",
    "عباية كلوش واسعة بأكمام مريحة وكبّات عريضة.": "A wide flared abaya with relaxed sleeves and deep cuffs.", "قريبًا": "Soon", "المقاس": "SIZE", "أضيفي إلى السلة": "Add to cart", "جارٍ الإضافة…": "Adding…", "صفحة المنتج": "View product page",
    "طقم قميص واسع وحجاب – كريمي وكحلي": "Relaxed Shirt & Hijab Set – Cream & Navy", "طقم قميص واسع وحجاب – زيتوني وكحلي": "Relaxed Shirt & Hijab Set – Olive & Navy", "طقم قميص واسع وحجاب – أزرق وكحلي": "Relaxed Shirt & Hijab Set – Blue & Navy",
    "كريمي وكحلي": "Cream & Navy", "زيتوني وكحلي": "Olive & Navy", "أزرق وكحلي": "Blue & Navy", "قميص واسع بأزرار وأكمام مريحة، مع حجاب كحلي.": "A relaxed button-front shirt with easy sleeves, worn with a navy hijab.",
    "طقم عباية مفتوحة – رمادي فحمي": "Open Abaya Set – Charcoal", "طقم عباية مفتوحة – كاكاو": "Open Abaya Set – Cocoa", "طقم عباية مفتوحة – أخضر هادي": "Open Abaya Set – Sage",
    "عباية كلوش – كريمي": "Flared Abaya – Ivory",
    "عباية مفتوحة بأزرار – تيراكوتا وأسود": "Button-Front Open Abaya – Terracotta & Black",
    "طقم عباية مع بنطلون واسع – عنابي": "Abaya Set with Wide-Leg Trousers – Burgundy", "عباية مفتوحة وبلوزة داخلية بيج وبنطلون واسع بقماش منقوش بنفس اللون.": "An open abaya with a beige inner top and wide-leg trousers in a tonal textured fabric.", "عباية مفتوحة بياقة عالية وأزرار قماش على الصدر، مع فستان داخلي أسود.": "An open abaya with a high collar and fabric knot buttons down the front, worn over a black inner dress.",
    "الوضع الداكن / الفاتح": "Dark / light mode", "الوضع الداكن": "Dark mode", "الوضع الفاتح": "Light mode",
    /* home sections */
    "قصّات انسيابية وأقمشة ناعمة بألوان هادئة. اسحبي لتشاهدي القطعة التالية.": "Flowing cuts and soft fabrics in calm colours. Drag to see the next piece.",
    "إطلالة رقم": "Look", "تسوّقي الإطلالة": "Shop the look", "قطع الإطلالة": "Pieces in the show",
    "تسوّقي حسب القسم": "Shop by category", "حجابات": "Hijabs", "عبايات": "Abayas", "خمارات": "Khimars", "أطقم": "Sets", "عرض الكل": "View all", "تسوّقي القسم": "Shop this category",
    "صُمّمت للمحجبات الأنيقات.": "Designed for elegant hijabi women.",
    "أناقة بسيطة وخطوط انسيابية بلا تعقيد. أقمشة ناعمة تلبسينها طوال اليوم، بألوان هادئة.": "Simple elegance and flowing lines, without fuss. Soft fabrics you can wear all day, in calm colours.",
    "عن Fatelle": "About Fatelle", "عالم Fatelle": "The World of Fatelle", "دعاء اللبس": "Dua for getting dressed", "ألوان Fatelle": "Fatelle colours", "قطعة واحدة": "1 piece", "قطعتان": "2 pieces", "تسوّقي بلونك المفضل": "Shop your favourite colour", "فراشة حرير ثلاثية الأبعاد — اسحبي أو استخدمي الأسهم لتدويرها": "3D silk butterfly — drag or use the arrow keys to turn it", "لفترة محدودة": "Limited time", "تشكيلة الموسم – خصم حتى 30%": "Season collection – up to 30% off",
    "المنتجات المخفّضة غير قابلة للاسترجاع.": "Sale items are non-refundable.", "تسوّقي التخفيضات": "Shop the sale",
    "شحن مجاني": "Free shipping", "على الطلبات فوق": "On orders over", "أقمشة ناعمة وعالية الجودة": "Soft, high-quality fabrics",
    "مريحة وتتحمل الاستخدام اليومي.": "Comfortable and made for everyday wear.", "الدفع عند الاستلام": "Cash on delivery", "ادفعي عند وصول طلبك.": "Pay when your order arrives.",
    /* cart, cards, search */
    "سلة التسوق فارغة": "Your cart is empty", "تابعي التسوق": "Continue shopping", "أضيفي منتجات بقيمة": "Add items worth", "للحصول على شحن مجاني": "to get free shipping",
    "حصلتِ على شحن مجاني!": "You've got free shipping!", "حذف": "Remove", "المجموع الفرعي": "Subtotal", "يُحسب الشحن عند إتمام الطلب.": "Shipping is calculated at checkout.",
    "إتمام الطلب": "Checkout", "سيتم ربط إتمام الطلب (الدفع والطلبات) في المرحلة القادمة.": "Checkout (payment and orders) will be connected in the next phase.",
    "نفدت الكمية": "Sold out", "تخفيض": "Sale", "لا توجد نتائج لـ": "No results for",
    /* shop page */
    "حجابات وعبايات وخمارات وأطقم بألوان هادئة وأقمشة ناعمة.": "Hijabs, abayas, khimars and sets in calm colours and soft fabrics.",
    "التخفيضات": "Sale", "لا توجد منتجات تطابق اختيارك.": "No products match your selection.", "تصفية": "Filter", "تصفية المنتجات": "Filter products", "الأقسام": "Categories", "الكل": "All", "عرض النتائج": "Show results", "لا توجد نتائج": "No results", "التوفر": "Availability", "متوفر": "In stock", "غير متوفر": "Out of stock",
    "السعر": "Price", "من": "From", "إلى": "To", "القسم": "Category", "ترتيب حسب": "Sort by", "الأحدث أولًا": "Newest first", "الأقدم أولًا": "Oldest first", "أبجديًا": "Alphabetical",
    "السعر: من الأقل للأعلى": "Price: low to high", "السعر: من الأعلى للأقل": "Price: high to low",
    "لا توجد منتجات": "No products", "منتج واحد": "1 product", "منتجان": "2 products", "قطعة واحدة": "1 piece", "قطعتان": "2 pieces",
    /* product page */
    "قد يعجبكِ أيضًا": "You may also like", "منتج مخفّض – غير قابل للاسترجاع.": "Sale item – non-refundable.", "أقل": "Less", "أكثر": "More",
    "شحن مجاني للطلبات فوق": "Free shipping on orders over", "الدفع عند الاستلام متاح": "Cash on delivery available",
    /* info pages */
    "Fatelle علامة أزياء محجبات للمرأة الأنيقة الواثقة. نصمم الحجابات والعبايات والخمارات والأطقم بأقمشة ناعمة وخطوط انسيابية وألوان هادئة — أناقة بسيطة بلا تعقيد.": "Fatelle is a hijabi fashion brand for the elegant, confident woman. We design hijabs, abayas, khimars and sets in soft fabrics, flowing lines and calm colours — simple elegance without fuss.",
    "هوية عربية بلمسة عالمية: كل قطعة مصممة لتنساب بجمال وتلبسينها براحة كل يوم.": "An Arabic identity with a global touch: every piece is designed to drape beautifully and be worn comfortably every day.",
    "استلام من المحل": "Store pickup", "بدون تكاليف شحن.": "No shipping costs.", "ادفعي عند استلام طلبك.": "Pay when you collect your order.", "التوصيل والاستلام": "Delivery & pickup", "المنتج موجود في المحل، والاستلام منه مباشرة علشان نوفّر عليكِ تكاليف الشحن.": "The product is in our shop. Collect it there and save on shipping costs.", "الاستلام من المحل بدون تكاليف شحن": "Store pickup, no shipping costs", "الدفع عند الاستلام من المحل": "Pay when you collect from the shop", "الدفع عند الاستلام من المحل.": "Pay when you collect from the shop.", "لا توجد تكاليف شحن، الاستلام من المحل.": "No shipping costs. Collect from the shop.", "الاستلام من المحل بدون تكاليف شحن · الدفع عند الاستلام": "Store pickup, no shipping costs · Pay on collection", "الاستلام من المحل، بدون تكاليف شحن": "Store pickup, no shipping costs",
    "الشحن": "Shipping", "يصل الطلب خلال 2–5 أيام عمل.": "Orders arrive within 2–5 business days.", "الاسترجاع": "Returns",
    "يمكن استرجاع القطع غير المستخدمة وعليها بطاقاتها خلال 14 يومًا.": "Unused items with their tags attached can be returned within 14 days.",
    "الدفع": "Payment", "ريال سعودي": "Saudi riyal", "الدفع عند الاستلام متاح.": "Cash on delivery is available.",
    "عندك سؤال عن المقاسات أو الأقمشة أو طلب؟ أرسلي لنا رسالة.": "Have a question about sizes, fabrics or an order? Send us a message.",
    "الاسم": "Name", "البريد الإلكتروني": "Email", "رقم الهاتف": "Phone number", "رسالتك": "Your message", "إرسال": "Send", "تم إرسال رسالتك!": "Your message has been sent!",
    /* storefront additions (cards, shop filters, product page) */
    "جديد": "New",
    "المفضلة": "Wishlist",
    "أُضيف إلى المفضلة": "Added to wishlist",
    "أُزيل من المفضلة": "Removed from wishlist",
    "عرض المفضلة": "View wishlist",
    "إزالة من المفضلة": "Remove from wishlist",
    "أضيفي إلى المفضلة": "Add to wishlist",
    "إضافة سريعة": "Quick add",
    "اختاري المقاس أولًا": "Please choose a size first",
    "عرض تفاصيل المنتج": "View full details",
    "اللون:": "Colour:",
    "لم نجد هذا المنتج.": "We couldn't find this product.",
    "تصفّحي المنتجات": "Browse products",
    "مشاركة": "Share",
    "تم نسخ الرابط": "Link copied",
    "صور المنتج": "Product photos",
    "مسح الكل": "Clear all",
    "مسح الفلاتر": "Clear filters",
    "عرض كبير": "Large grid",
    "عرض مضغوط": "Compact grid",
    "عرض الشبكة": "Grid view",
    "نتائج البحث": "Search results",
    "أحدث قطع Fatelle.": "The newest Fatelle pieces.",
    "القطع التي أعجبتكِ، محفوظة هنا على هذا الجهاز.": "Pieces you liked, saved on this device.",
    "لم تضيفي أي منتج إلى المفضلة بعد.": "You haven't added anything to your wishlist yet.",
    "عرض كل النتائج": "View all results",
    "زيتوني": "Olive",
    "أخضر بترولي": "Petrol green",
    "وردي ناعم": "Soft blush",
    "وردي": "Pink",
    "رملي": "Sand",
    "بيج": "Beige",
    "تيراكوتا": "Terracotta",
    "عنابي": "Burgundy",
    "أزرق": "Blue",
    "كحلي": "Navy",
    "أسود": "Black",
    "أخضر زمردي": "Emerald",
    "أزرق هادي": "Powder blue",
    /* stock warnings */
    "نفد هذا المقاس": "Sold out in this size", "باقي قطعة واحدة فقط": "Only 1 left", "باقي قطعتان فقط": "Only 2 left",
    "بعض المقاسات على وشك النفاد": "Some sizes are almost sold out", "وصلتِ لأقصى كمية متاحة": "You've reached the maximum available quantity",
    "الكمية المتاحة محدودة — أضفنا المتاح فقط": "Limited stock — we added what's available",
    "أضفتِ كل الكمية المتاحة من هذه القطعة": "You already have all the available stock of this piece in your cart",
    /* size guide */
    "جدول المقاسات": "Size guide", "جدول مقاسات العبايات": "Abaya size guide", "جدول مقاسات الأطقم": "Sets size guide",
    "محيط الصدر (سم)": "Bust (cm)", "محيط الخصر (سم)": "Waist (cm)", "محيط الأرداف (سم)": "Hips (cm)", "طول العباية (سم)": "Abaya length (cm)",
    "القياسات بالسنتيمتر وهي تقريبية (± 1–2 سم). بين مقاسين؟ اختاري الأكبر لقصّة أكثر راحة.": "Measurements are in centimetres and approximate (± 1–2 cm). Between two sizes? Choose the larger one for a more relaxed fit.",
    "كيف تقيسين؟": "How to measure",
    "الصدر": "Bust", "الخصر": "Waist", "الأرداف": "Hips", "الطول": "Length",
    "قيسي حول أعرض نقطة في الصدر وذراعاكِ مسترخيتان.": "Measure around the fullest part of your bust, arms relaxed.",
    "قيسي حول أنحف نقطة في الجذع.": "Measure around the narrowest part of your torso.",
    "قيسي حول أعرض نقطة في الأرداف.": "Measure around the fullest part of your hips.",
    "من أعلى الكتف حتى الكاحل.": "From the top of the shoulder to the ankle.",
    "لسؤال عن مقاسك تواصلي معنا": "Not sure of your size? Contact us",
    /* fabric & care */
    "القماش والعناية": "Fabric & care", "القماش": "Fabric", "الغسيل": "Washing", "التجفيف": "Drying", "الكي": "Ironing", "ملاحظات": "Notes", "مقاس واحد": "One size",
    "كريب": "Crepe", "كتان": "Linen", "ساتان": "Satin", "شيفون": "Chiffon", "جيرسيه": "Jersey", "قطن": "Cotton",
    "ملمس ناعم وسقوط انسيابي.": "Soft hand-feel with a fluid drape.",
    "قماش طبيعي خفيف يسمح للجسم بالتنفّس.": "A light natural fabric that lets your skin breathe.",
    "لمعة هادئة وملمس ناعم.": "A quiet sheen and a smooth feel.",
    "قماش خفيف وناعم.": "A light, soft fabric.",
    "ملمس قطني مرن ومريح.": "A stretchy, comfortable cotton feel.",
    "قماش ناعم ومريح على البشرة.": "A soft fabric that is gentle on the skin.",
    "غسيل يدوي أو بدورة لطيفة بماء بارد (حتى 30°م) مع منظّف خفيف.": "Hand wash or gentle cycle in cold water (up to 30°C) with a mild detergent.",
    "جفّفيها مفرودة في الظل دون عصر قوي.": "Dry flat in the shade without wringing.",
    "كي بحرارة منخفضة من الوجه الداخلي.": "Iron on low heat from the inside.",
    "تجنّبي المبيّض.": "Do not use bleach.",
    "غسيل بماء بارد أو فاتر (حتى 30°م) بدورة لطيفة.": "Wash in cold or lukewarm water (up to 30°C) on a gentle cycle.",
    "جفاف في الهواء بعيدًا عن الشمس المباشرة.": "Air dry away from direct sunlight.",
    "كي بحرارة متوسطة والقماش رطب قليلًا.": "Iron on medium heat while the fabric is slightly damp.",
    "التجعّد الخفيف طبيعي في الكتان.": "Slight creasing is natural in linen.",
    "غسيل يدوي لطيف بماء بارد أو تنظيف جاف.": "Gentle hand wash in cold water, or dry clean.",
    "جفّفيها مفرودة في الظل ولا تعصريها.": "Dry flat in the shade; do not wring.",
    "كي بحرارة منخفضة جدًا من الداخل.": "Iron on very low heat from the inside.",
    "تجنّبي الاحتكاك بالأسطح الخشنة حتى تبقى اللمعة.": "Avoid rubbing against rough surfaces to keep the sheen.",
    "غسيل يدوي لطيف بماء بارد.": "Gentle hand wash in cold water.",
    "اتركيه ينشف مفرودًا دون عصر.": "Leave it to dry flat, without wringing.",
    "كي بحرارة منخفضة أو بخار خفيف.": "Iron on low heat or use a light steam.",
    "اغسليه بمعزل عن الملابس ذات السحّابات والأزرار.": "Wash it apart from clothes with zips and buttons.",
    "غسيل بالغسالة بدورة لطيفة (حتى 30°م).": "Machine wash on a gentle cycle (up to 30°C).",
    "جفاف مفرود، وتجنّبي تعليقه وهو مبلول حتى لا يتمدّد.": "Dry flat; do not hang it wet, so it doesn't stretch.",
    "لا يحتاج إلى كي عادةً، وإن لزم فبحرارة منخفضة.": "Usually needs no ironing; if needed, use low heat.",
    "جفاف في الظل بعيدًا عن الشمس المباشرة.": "Dry in the shade, away from direct sunlight.",
    "كي بحرارة متوسطة.": "Iron on medium heat.",
    "غسيل يدوي أو بدورة لطيفة بماء بارد.": "Hand wash or gentle cycle in cold water.",
    "جفاف مفرود بعيدًا عن الشمس المباشرة.": "Dry flat, away from direct sunlight.",
    "اتّبعي بطاقة العناية داخل القطعة.": "Follow the care label inside the garment.",
    "القطع المطرّزة: اقلبيها على الوجه الداخلي قبل الغسيل والكي، ولا تكوي التطريز مباشرة.": "Embroidered pieces: turn them inside out before washing and ironing, and never iron directly on the embroidery."
  };
  /* products: by position in js/data/products.js */
  const SID = ["chiffon-hijab-sage", "jersey-hijab-blush", "satin-scarf-sand", "everyday-abaya-green", "belted-abaya-cream", "layered-khimar-rose", "linen-set-sand", "prayer-set-cream", "embroidered-abaya-emerald","v-neck-abaya-navy","wrap-abaya-sage","classic-abaya-beige","belted-wrap-abaya-brown","long-coat-set-blue","belted-abaya-set-burgundy","linen-kimono-abaya-terracotta","linen-coat-set-pink"];
  const PN = ["Chiffon Hijab – Sage Green", "Jersey Hijab – Soft Blush", "Satin Scarf – Sand", "Open Everyday Abaya – Petrol Green", "Belted Crepe Abaya – Cream", "Two-Layer Khimar – Pink", "Two-Piece Linen Set – Sand", "Prayer Set – Cream", "Embroidered Abaya with Hijab – Emerald","Embroidered V-Neck Abaya – Navy","Wrap Abaya with Embroidered Collar – Sage Green","Classic Embroidered Abaya – Beige","Belted Wrap Abaya – Brown","Long Coat Set with Inner Dress – Powder Blue","Embroidered Belt Abaya Set – Burgundy","Linen Abaya with Layered Sleeves – Terracotta","Linen Coat Set with Inner Dress – Pink"];
  const PD = [
    "A light, soft chiffon hijab in a calm sage green. Stays in place, easy to wrap, and perfect for everyday wear.",
    "A comfortable jersey hijab with a stretchy cotton feel that needs no ironing, in a soft blush pink.",
    "A satin scarf with a quiet sheen in a warm sand tone, for an elegant look on special occasions.",
    "An open abaya with a wide, flowing cut in soft crepe, in a distinctive petrol green.",
    "A crepe abaya with a belt that defines the waist elegantly. Comfortable, opaque fabric in a calm cream.",
    "A long two-layer khimar covering chest and back, in a light fabric that keeps you comfortable all day.",
    "A two-piece set in light linen: a long tunic with a wide skirt, ideal for summer and outings.",
    "A two-piece prayer set in soft cotton that doesn't cling, easy to wear and to carry when travelling.",
    "An open abaya in soft crepe with gold embroidery on the chest and cuffs and an embroidered front trim, worn with a matching hijab.",
    "A straight-cut abaya with a V neckline and quiet gold embroidery on the chest and sleeves, in a light, comfortable fabric for daily wear and occasions.",
    "A linen wrap abaya with a shawl collar embroidered in geometric lines and beige piping. Light and elegant.",
    "An open abaya in crinkled satin with a soft sheen and brown floral embroidery on the neckline and cuffs, in a warm beige.",
    "A wrap abaya with a belt to define the waist and an embroidered band along the collar, front and cuffs, in a rich brown.",
    "A long open coat with an embroidered collar, with a matching inner dress. Comfortable fabric and an elegant cut.",
    "An open abaya with an inner dress and an embroidered belt at the waist and cuffs, in a rich burgundy.",
    "An open linen abaya with layered sleeves, embroidered bands on the shoulder and chest and side slits, in a warm terracotta.",
    "A long linen coat with an embroidered collar and roll-up sleeves, with a matching inner dress, in a warm pink."];
  const RULES = [[/(\d[\d,]*)\s*ر\.س/g, "SAR $1"], [/باقي (\d+) قطع فقط/g, "Only $1 left"], [/(\d+) قطع(?:ة)?$/, "$1 pieces"], [/(\d+) منتج(?:ات|ًا)$/, "$1 products"]];
  const KEYS = Object.keys(D).filter(k => k.length >= 6).sort((a, b) => b.length - a.length);
  const AR = /[\u0600-\u06FF]/;

  function tr(s) {
    if (!AR.test(s)) return s;
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), t = m[2].replace(/\s+/g, " ");
    if (D[t]) return m[1] + D[t] + m[3];
    let o = RULES.reduce((a, [r, x]) => a.replace(r, x), t);
    if (D[o]) return m[1] + D[o] + m[3];
    for (const k of KEYS) if (o.includes(k)) o = o.split(k).join(D[k]);
    return m[1] + o + m[3];
  }
  /* nav bar labels (same Arabic words as page headings, different English wording) */
  const NAV = { "الرئيسية": "Home", "المتجر": "Shop", "وصل حديثًا": "New in", "من نحن": "About Us", "سياستنا": "Our Policy", "تواصلي معنا": "Contact" };
  const ATTRS = ["placeholder", "aria-label", "alt", "title"];
  function proc(n) {
    if (n.nodeType === 3) { if (AR.test(n.nodeValue)) { const nv = n.parentElement && n.parentElement.closest(".nav,.mnav-links") && NAV[n.nodeValue.trim()]; const v = nv || tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName)) return;
    for (const a of ATTRS) { const v = n.getAttribute(a); if (v && AR.test(v)) { const t = tr(v); if (t !== v) n.setAttribute(a, t); } }
    n.childNodes.forEach(proc);
  }
  const _alert = window.alert; window.alert = msg => _alert(tr(String(msg)));

  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.content = tr(meta.content);
  const title = document.querySelector("title");
  const fixTitle = () => { const v = tr(document.title); if (v !== document.title) document.title = v; };
  fixTitle(); if (title) new MutationObserver(fixTitle).observe(title, { childList: true });

  document.addEventListener("DOMContentLoaded", () => {
    if (typeof PRODUCTS !== "undefined") PRODUCTS.forEach(p => { const i = SID.indexOf(p.id); if (i > -1) { p.name = PN[i]; p.desc = PD[i]; } });   /* by id: the rail pieces are listed first, so position is not reliable */
    proc(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === "characterData") proc(m.target);
      else if (m.type === "attributes") { const v = m.target.getAttribute(m.attributeName); if (v && AR.test(v)) { const t = tr(v); if (t !== v) m.target.setAttribute(m.attributeName, t); } }
      else m.addedNodes.forEach(proc);
    })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  });
})();
