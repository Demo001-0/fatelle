/* js/data/show-looks.js — صور قسم Fatelle Show (الممشى). غيّر الصور من هنا.
   id  = رقم المنتج (في js/data/products.js) (الاسم والسعر والقلب والسلة بييجوا منه)
   img = صورة الممشى: خلفية شفافة (PNG / WebP)، طولية كاملة، والقدم أو طرف العباية عند آخر الصورة.
         الأفضل ارتفاع 1400px أو أكتر، وكل الصور بنفس الكادر.
   الترتيب هنا هو ترتيب الظهور. */
/* feet = لكل قدم [من, إلى, الأرض, الزاوية]: أقصى يسار/يمين الحذاء، ارتفاع خط ملامسة الحذاء للأرض في منتصفه (نسبة من عرض/ارتفاع الصورة)، وزاوية ميل النعل بالدرجات (سالبة = الكعب أعلى من المقدمة) — منها بيتحسب ظل مايل تحت كل قدم عشان الموديل يبان واقف.
   كل look مربوط بمنتج حقيقي في js/data/products.js (نفس الصورة للموديل + صورة القطعة لوحدها للكارت). */
const SHOW_LOOKS = [
  { id: "embroidered-abaya-emerald",         img: "assets/images/show/look-1-green.webp", feet: [[0.213,0.428,0.993,-22],[0.608,0.807,0.932,-22]] },
  { id: "v-neck-abaya-navy",          img: "assets/images/show/look-2-navy.webp", feet: [[0.209,0.399,0.981,-18.9],[0.468,0.688,0.993,-22]] },
  { id: "wrap-abaya-sage",         img: "assets/images/show/look-3-sage.webp", feet: [[0.219,0.479,0.974,-22],[0.5,0.698,0.993,-22]] },
  { id: "classic-abaya-beige",      img: "assets/images/show/look-4-beige.webp", feet: [[0.134,0.398,0.989,-22],[0.709,0.88,0.978,-19.9]] },
  { id: "belted-wrap-abaya-brown",        img: "assets/images/show/look-5-brown.webp", feet: [[0.09,0.337,0.992,-22],[0.427,0.598,0.974,-22]] },
  { id: "long-coat-set-blue",         img: "assets/images/show/look-6-blue.webp", feet: [[0.198,0.5,0.986,-22],[0.827,0.988,0.996,-12.2]] },
  { id: "belted-abaya-set-burgundy",   img: "assets/images/show/look-7-burgundy.webp", feet: [[0.12,0.327,0.995,-21.9],[0.399,0.589,0.966,-22]] },
  { id: "linen-kimono-abaya-terracotta", img: "assets/images/show/look-8-terracotta.webp", feet: [[0.117,0.366,0.986,-22],[0.43,0.609,0.988,-22]] },
  { id: "linen-coat-set-pink",         img: "assets/images/show/look-9-pink.webp", feet: [[0.003,0.313,0.976,-22],[0.46,0.67,0.993,-22]] }
];
