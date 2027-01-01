# Fatelle

Static storefront for Fatelle (hijabi fashion: hijabs, abayas, khimars, sets). No build step — open `index.html` (it forwards to `pages/home.html`) or serve the folder with any static server. Arabic-first (RTL, IBM Plex Sans Arabic font (self-hosted in assets/fonts, weights 400/500/600)), light + dark theme (header toggle). Arabic category labels live in `js/core/config.js`; page texts are in the HTML files and `js/pages/`.

## Structure
```
fatelle/
├── index.html            redirects to pages/home.html
├── README.md
├── pages/                home.html · shop.html · product.html · info.html
├── assets/
│   ├── fonts/
│   │   ├── ibm-plex-sans-arabic/    Arabic UI font (400 / 500 / 600)
│   │   ├── assistant/ · cormorant-garamond/    English mode fonts
│   │   └── licenses/                OFL licence texts
│   └── images/
│       ├── brand/    logo.png (green, footer + favicon) · logo-pink.png (nav) · riyal.png · pattern.webp
│       ├── hero/     <name>-front.webp / <name>-side.webp — pieces on the hero rail
│       └── products/ put product photos here
├── css/
│   ├── main.css      manifest of @imports (order matters)
│   ├── base/         fonts, colour tokens + reset
│   ├── components/   header, hero, rail-hero, sections, product grid, cart, search, footer …
│   ├── responsive/   mobile.css (all phone/tablet layout overrides)
│   └── motion/       scroll3d (all screens) · mobile-anim · depth3d (WebGL silk, extruded 30%, tilt, phone tilt)
└── js/
    ├── data/         products.js, rail-products.js (edit here), catalog.js
    ├── core/         config, lang (AR/EN strings), icons, navigation, ui, bootstrap
    ├── components/   layout (header/footer), cart, wishlist, search, product card …
    ├── pages/        home, shop, product, info, rail-hero
    └── features/     scroll3d.js, mobile-anim.js, depth3d.js, silk3d.js, tilt3d.js, runway3d.js, cloth3d.js, butterfly3d.js (reveal.js is retired)
```

## Brand colours (css/base/tokens-and-reset.css)
`--pink #f6acc4` (**primary** — buttons, accents, soft backgrounds; aliases `--primary`, `--primary-hover`, `--primary-deep`, `--on-primary`) · `--green #058059` (headings, prices, selected states, green bands — see components/brand-accents.css) · `--head #151515` (headings, nav icons, text on pink — neutral black; green is kept only for a few small icons) · `--sand #e3c395` · `--cream #f1eee5`

## Adding real products
1. Put the photo in `assets/images/products/` (portrait 4:5 works best).
2. In `js/data/products.js` set `img: "assets/images/products/your-photo.jpg"` (write the path from the site root — catalog.js adds the `../` that pages/ needs) and edit name, price, category, description.
Products without `img` show a neutral Fatelle placeholder, and are **hidden from the storefront** while `SHOW_PRODUCTS_WITHOUT_PHOTO = false` (js/core/config.js). Set it to `true` to show the sample products again.

Language: the site opens in Arabic. The globe button in the header switches to English (Cormorant Garamond + Assistant, self-hosted) and remembers the choice. English strings live in `js/core/lang.js`.

## Hero rail (pages/home.html)
The hero shows the pieces in `js/data/rail-products.js`: each hangs from the rail in side view, turns to the front on hover, and opens its product page (`product.html?id=…`, the same page as every other product) on click. (The old full-screen quick view is still in the code but is no longer opened.)
To add a piece: put `<name>-side.webp` and `<name>-front.webp` (transparent background, same height, head at the top) in `assets/images/hero/` and add one entry to `RAIL_PRODUCTS`.
Empty "قريبًا" hangers keep places free until the rail holds `RAIL_MIN_SLOTS` pieces (default 8); every product you add replaces one. Set `RAIL_MIN_SLOTS = 0` to hide them.
Prices on the rail are placeholders (1,450 / 1,590 / 1,690 / 1,790 SAR) — edit them in the same file. The hero's "add to cart" is still visual only (these pieces are not in `products.js`).

## Product display (shop · product page · cards)
- **One catalogue everywhere**: `js/data/catalog.js` merges the rail pieces into `PRODUCTS`; the storefront reads `SHELF` (products that have a photo). Every page loads, in this order: `products.js → rail-products.js → config.js → catalog.js`.
- **Card** (`js/components/product-card.js`): side photo on hover, badges (جديد / −% / نفدت الكمية), colour dots for the other colours of the same `family`, favourites heart, and "إضافة سريعة" (asks for the size first).
- **Shop** (`js/pages/shop.js`): filters for availability, price, category and colour, removable chips + "مسح الكل", big/compact grid toggle, everything kept in the URL (`?cat=Abayas&color=sage&sort=low`). Special views: `?new=1`, `?sale=1`, `?wish=1`, `?q=…`.
- **Product page** (`js/pages/product.js`): front/side gallery with hover-zoom and swipe, colour swatches (family), size picker (required), favourites, share, shipping/returns, sticky buy bar on phones, related pieces, Product structured data (JSON-LD).
- **Cart**: a line is `{id, qty, size}`; the same piece in two sizes is two lines. The hero quick-view now adds real products to the cart.
- **Search**: Arabic-friendly, multi-word, searches name + category + colour.
- The sale banner and empty categories on the home page hide themselves when there is nothing to show.

- **Magnifier lens** (product details): on `product.html` (gallery) and in the hero quick view (`#qv`, `js/pages/rail-hero.js`). Desktop: the lens follows the mouse. Phones/tablets: tap the "عدسة" button, then drag a finger over the piece (the lens floats above the finger). Zoom level = `Z` in each file (2.6 / 2.3 on phone/desktop in the quick view).

## Shop page (pages/shop.html) — speed, filters, cards
- **Category bar** (`#catbar`, built in `js/pages/shop.js`): الكل + one pill per category. Pills — and every other link to `shop.html?…` (header, footer, search, favourites) — switch the list **in place**: no page reload, Back/Forward still work, the URL stays shareable. Sort, price, colour and availability are kept when you change category from the bar.
- **Filters on phones (≤760px)**: the "تصفية" button (with a counter of active filters) opens a bottom sheet with all filters as an accordion and a live "عرض النتائج (N)" button. On desktop they stay as dropdowns. Styles: `css/components/toolbar.css`.
- **Speed**: the list is only re-drawn when the products actually change; price typing is debounced; the first row of photos loads immediately, the rest lazily; phones don't download the hover (second) photo; off-screen cards use `content-visibility:auto`; the shop cards no longer get the 3D scroll transforms on phones (`html.flat-cards` in `js/features/scroll3d.js`).
- **Cards** (`css/components/product-grid.css`): names clamp to two lines and reserve the space so prices and colour dots line up; tighter badges/hearts on phones.

## Breadcrumbs, back-to-top, category cards
- **Breadcrumbs** (`css/components/crumbs.css`, `crumbsLis()` in `js/core/ui.js`): product page = الرئيسية › المتجر › القسم › اسم المنتج (+ `BreadcrumbList` structured data); shop = a `<nav id="crumbs">` in the pink title band that follows the view (all / category / favourites / sale / new / search) and updates when the category bar switches in place. Chevrons flip with the page direction; on phones the trail stays on one line and a long product name is cut with an ellipsis.
- **Back to top** (`js/features/totop.js` + `css/components/totop.css`, loaded by `bootstrap.js` on every page): round button in the bottom corner, shown after ~one screen of scrolling; smooth scroll (instant with reduced motion); lifts above the sticky buy bar on phones; inert while the cart / menu / search panel is open.
- **Home — "تسوّقي حسب القسم"**: the same portrait cards (photo on top, name + count below) on every screen size — two columns on phones, up to four on desktop (`.cats` in `css/components/sections.css`; the old wide landscape cards for one or two categories were removed).
- **Home — "عالم Fatelle"** (reels title) is Arabic on the Arabic page and "The World of Fatelle" in English mode (`js/core/lang.js`).

## 3D animations
- **Hero silk** (`js/features/silk3d.js`, home only): a real-time WebGL cloth (raw WebGL, no library) behind the rail — drifts by itself, ripples under the mouse/finger, rolls with scroll. Pauses off-screen / in a hidden tab; not created without WebGL or with reduced motion (the plain pink gradient stays). Colours are in the fragment shader (`deep / mid / light`); `.rh-silk` mask in `css/motion/depth3d.css` keeps the title clear.
- **3D scroll** (`js/features/scroll3d.js` + `css/motion/scroll3d.css`): now on every screen size. Phones/tablets use the full angles; desktop (`html.wide`) uses gentler overrides at the end of `css/motion/depth3d.css`.
- **Extruded “30%”** (`js/features/depth3d.js`): 14 stacked layers in real 3D space that keep swaying; shows only while a product is on sale.
- **Mouse tilt + glare** on product / category photos (desktop mouse only; the shop grid stays flat for speed).
- Hanging pieces sway on desktop too; the dua tag drops and swings on every screen.
- **Phone tilt** (`js/features/tilt3d.js`, touch devices only): tilt the phone (gyroscope) or swipe the rail and the rail + hanging pieces turn in 3D while the silk follows. iOS asks for motion permission on the first tap on the hero (needs https); without it, swiping still works. Strength: `cx*8` / `cy*4.5` degrees in that file.
- **Fatelle Show — the 3D room** (`js/features/runway3d.js` + `js/pages/runway.js` + `css/components/runway.css`, section `#runway` in `home.html`): raw WebGL, no library. The camera walks inside a dark theatre — glossy floor with a lit runway strip (pink LED edges), draped back wall, a spotlight hanging above every look (light shaft + pool on the floor). Each look is a photo standing in real 3D: it comes closer / goes away with true perspective, falls out of focus and into the haze with distance, has a mirror image in the floor, a soft shadow projected from its own spotlight and a contact shadow under each shoe (from `feet` in `js/data/show-looks.js`). The camera dollies while the line moves, leans with the mouse (parallax) and breathes. `runway.js` stays the controller (drag, click a piece, arrow keys, horizontal wheel, rail) and only tells the room the position `p`; the room is built when the section is near the screen. **Fallback**: no WebGL / a texture the browser refuses (opening files from disk) / a lost GPU context → the flat DOM runway (pieces in a line receding into blur) is used unchanged. Tuning constants at the top of `runway3d.js`: `HM` (figure height), `SZ` (distance between looks), `LAMP_Y`, `STRIPW`; composition (`hFrac`, `feetY`, `fx0`, `vx`) in `layout()`. Resolution drops by itself on slow GPUs. Reduced motion: still the 3D room, but no ambient motion. Images and order: `js/data/show-looks.js`.
- **Hanging fabric on the product photo** (`js/features/cloth3d.js`, product page): pieces with `cloth: true` in `products.js` have their first (cut-out) photo drawn on a mesh pinned at the top — the hem sways, folds catch light, the mouse / a finger blows a gust and sends a ripple. Falls back to the normal `<img>` without WebGL, with reduced motion, or from `file://`.
- **Shake** (`js/features/shake.js`): every 2 s all headings on screen except the hero (h1, h2, feature and footer titles) and the "تسوّقي الإطلالة" link of Fatelle Show shake (`.shake` keyframes at the end of `css/motion/depth3d.css`; interval `EVERY`, selector `SEL` in the JS).
- **Ink sweep** (`css/motion/ink.css` + `js/features/ink.js`): every 2 s all headings change between black and a shade of the brand pink (`--pink-ink`, a pink/black mix so it stays readable), wiping in from the right; the short, thin, soft line under section titles (56×2 px, faded ends) takes the same colour as the word in the same wipe. Headings get a little extra padding on top (taken back from the top margin) so Arabic marks such as the tanween are not clipped by `background-clip:text`. One 4-second CSS loop (`--ft-p` on `<html>`); change the colour in `--ft-pink`, the timing in `@keyframes ft-p`.
The hero title and product names (the title on the product page) neither shake nor change colour. The shake is gentle and the same on every heading (±3 px, under 1°; keyframes `ft-shake` in `css/motion/depth3d.css`). All of it is skipped when the visitor has "reduce motion" turned on.

## Colour system & dark mode
- **One palette**: pink `#f6acc4`, green `#058059`, black `#151515`, sand `#e3c395`, cream `#f1eee5`. Every other tone in `css/base/tokens-and-reset.css` is a mix of these (`color-mix`). Pink stays on the hero, buttons and badges only; hover / focus / small accents use the brand green (`--primary-deep`).
- **Product photos** sit on neutral cream/sand tiles (`--tile`, `--tile-flat`, `--tile-glow`) — never pink, never tinted by the product colour.
- **Dark mode** (`css/base/dark.css` + `js/features/theme.js`): toggle in the header, remembered in `localStorage["ft-theme-v2"]`; the site always opens in light mode (it no longer follows the system). The Fatelle Show room is a bright blush studio in light mode and a dark theatre in dark mode. Dark tokens are defined once in `html[data-theme="dark"]`; product tiles stay cream so dark garments keep contrast.

## Desktop header (≥1025px)
A floating, see-through glass pill (`css/components/header.css`, last block) — the hero / pink title band runs underneath it (header `margin-bottom:-84px`; `rail-hero.js` pushes its stage down by the same overlap), so there is no empty strip above it: logo · links | search · wishlist · bag · theme · language. Every link has two icons built in `js/components/layout.js` (`NI`): outline = inactive, filled = active (CSS swaps them; active also gets bold text and a soft pink capsule). Phones/tablets keep their own compact pill and side menu.

## 3D silk butterfly colour picker (home page, under "وصل حديثًا")
`section#butterfly` in `pages/home.html` · `js/features/butterfly3d.js` (raw WebGL) · `css/components/butterfly.css` (class names keep the `rb-` prefix). A butterfly with four thin wings (fore + hind, pointed tip, scalloped margin, short tail), a furry body with eyes, antennae and six legs; the wings flap with the tips lagging behind, the shadow on the floor follows them, and it floats and sways on its own (drag / flick / arrow keys to turn it, light + dark theme). Pink on top, sand underneath; scales, branching veins, a dotted border and pale tip patches are painted in the shader. Under it: one dot per colour that really has products (from `COLORS` in `js/core/config.js` + `SHELF`); tapping a dot turns the butterfly that colour and shows a pill that opens `shop.html?color=<key>`; tapping it again returns to the brand pink + sand. No text on the section besides the pill. Wing size = `L`, flap speed = `FLAP`. No WebGL → the section removes itself; reduced motion → wings rest half open, no self-movement.
