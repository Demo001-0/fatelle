/* Dress-up pieces (home page, under the dua). All images share one canvas size:
   base = the mannequin · layer = that piece alone on a transparent canvas · img = cropped thumbnail */
/* 3D: put the files in assets/models/ with these names (mannequin.glb + one GLB per piece, e.g. abaya-1.glb).
   Every GLB must be exported from the same Blender scene, same origin and scale, so the pieces sit on the body. */
const DRESSING_MODEL = "assets/models/mannequin.glb";
/* shown until mannequin.glb exists: photos front, left, back (the right side is the left one mirrored) */
const DRESSING_TURN = ["front", "left", "back"].map(v => `assets/images/products/olive-linen-${v}.webp`);
const DRESSING_BASE = "assets/images/dressing/base.webp";
/* pieces that already have images in assets/images/dressing/ */
const DRESSING_READY = ["hijab-1","hijab-2","dress-1","dress-2","abaya-1","abaya-2","shoes-1","shoes-2","bag-1","bag-2"];
/* the colour shown on each piece button */
const DRESS_COLORS = { "hijab-1": "#5c5a36", "hijab-2": "#d9a3a8", "dress-1": "#e4ddcf", "dress-2": "#1b1b1c",
  "abaya-1": "#5c5a36", "abaya-2": "#1b1b1c", "shoes-1": "#c7a384", "shoes-2": "#f4f4f2", "bag-1": "#a8683a", "bag-2": "#1b1b1c" };
/* the set on show for now (add keys here to bring the other pieces back) */
const DRESSING_SHOW = ["hijab-1","dress-1","abaya-1","shoes-1","bag-1"];
/* photos of the whole set turning (cut from two videos), shown once every piece is on; drag to turn.
   72 frames = one full turn; the face goes to the left first, then comes back from the right */
const DRESSING_SPIN = { loop: true,
  frames: Array.from({ length: 72 }, (_, i) => `assets/images/dressing/spin/${String(i).padStart(2, "0")}.webp`) };
const DRESS_STEPS = [["hijab","الحجاب"],["dress","الفستان"],["abaya","العباية"],["shoes","الحذاء"],["bag","الشنطة"]];
const DRESSING = [
  ["hijab-1","حجاب شيفون زيتوني",150], ["hijab-2","حجاب جيرسيه وردي",140],
  ["dress-1","فستان داخلي أوف وايت",390], ["dress-2","فستان داخلي أسود",390],
  ["abaya-1","عباية كتان مفتوحة زيتوني",950], ["abaya-2","عباية كريب سوداء مطرزة",1250],
  ["shoes-1","كعب بيج",320], ["shoes-2","سنيكرز أبيض",290],
  ["bag-1","شنطة كتف جملي",420], ["bag-2","شنطة يد سوداء",460]
].map(([key, name, price]) => ({ id: "dr-" + key, swatch: DRESS_COLORS[key], step: key.split("-")[0], name, price,
  layer: DRESSING_READY.includes(key) ? `assets/images/dressing/${key}.webp` : null,
  img: DRESSING_READY.includes(key) ? `assets/images/dressing/${key}-thumb.webp` : null, glb: `assets/models/${key}.glb`,
  /* extra art: a piece of the same garment that sits behind the others, or a whole mannequin that replaces the base */
  back: key === "abaya-1" ? "assets/images/dressing/abaya-1-back.webp" : null,
  swap: key === "shoes-1" ? "assets/images/dressing/base-heels.webp" : null,
  dress: true, hidden: true, cutout: true, cat: "Sets", desc: "", colors: [] }));
PRODUCTS.push(...DRESSING);
