/* js/data/reels.js — كاروسيل الفيديوهات (فوق "وصل حديثًا" في الصفحة الرئيسية). غيّر الفيديوهات من هنا.
   video  = مسار الفيديو (mp4) من جذر الموقع، مثال: "assets/videos/v1.mp4"   (سيبه "" لو لسه مفيش فيديو → بيظهر البوستر بس)
   poster = صورة الغلاف (jpg / webp) بتظهر قبل ما الفيديو يشتغل، مثال: "assets/videos/v1.jpg"
   لإضافة فيديو: حط الملفين في assets/videos/ وأضف سطر جديد هنا. الترتيب هنا = الترتيب على الشاشة.
   الفيديو بيشتغل لوحده بدون صوت ومتكرر، ولما حد يضغط عليه بيفتح بالشاشة الكاملة بصوت.
   (لو video فاضي "" الكارت بيظهر صورة الغلاف بس.) */
const REELS = [
  { video: "assets/videos/v1.mp4", poster: "assets/videos/v1.jpg" },
  { video: "assets/videos/v2.mp4", poster: "assets/videos/v2.jpg" },
  { video: "assets/videos/v3.mp4", poster: "assets/videos/v3.jpg" },
  { video: "assets/videos/v4.mp4", poster: "assets/videos/v4.jpg" },
  { video: "assets/videos/v5.mp4", poster: "assets/videos/v5.jpg" },
  { video: "assets/videos/v6.mp4", poster: "assets/videos/v6.jpg" },
  { video: "assets/videos/v7.mp4", poster: "assets/videos/v7.jpg" },
  { video: "assets/videos/v8.mp4", poster: "assets/videos/v8.jpg" },
  { video: "assets/videos/v9.mp4", poster: "assets/videos/v9.jpg" }
];
