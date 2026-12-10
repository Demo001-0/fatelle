# Fatelle

Static storefront for Fatelle (hijabi fashion: hijabs, abayas, khimars, sets). No build step — open `home.html` or serve the folder with any static server. Arabic-first (RTL, IBM Plex Sans Arabic font (self-hosted in assets/fonts, weights 400/500/600)), light theme only. Arabic category labels live in `js/core/config.js`; page texts are in the HTML files and `js/pages/`.

## Structure
```
fatelle/
├── index.html · home.html · shop.html · product.html · info.html
├── assets/images/        logo.png (brand logo), pattern.webp, hero/ (cut-out side + front images of the pieces on the hero rail), products/ (put product photos here)
├── css/main.css          manifest of @imports
│   ├── base/             brand colour tokens + reset
│   ├── components/       header, hero, sections, product grid, cart, search, footer …
│   ├── responsive/       mobile.css
│   └── motion/           reveal.css (gentle fade-up)
└── js/
    ├── data/products.js  product catalogue — edit here
    ├── data/rail-products.js  pieces on the hero rail — edit here
    ├── core/ · components/ · pages/ · features/reveal.js
```

## Brand colours (css/base/tokens-and-reset.css)
`--pink #f6acc4` (**primary** — buttons, accents, soft backgrounds; aliases `--primary`, `--primary-hover`, `--primary-deep`, `--on-primary`) · `--green #058059` (secondary) · `--green-deep #005947` (headings, text on pink) · `--sand #e3c395` · `--cream #f1eee5`

## Adding real products
1. Put the photo in `assets/images/products/` (portrait 4:5 works best).
2. In `js/data/products.js` set `img: "assets/images/products/your-photo.jpg"` and edit name, price, category, description.
Products without `img` show a neutral Fatelle placeholder, and are **hidden from the storefront** while `SHOW_PRODUCTS_WITHOUT_PHOTO = false` (js/core/config.js). Set it to `true` to show the sample products again.

Language: the site opens in Arabic. The globe button in the header switches to English (Cormorant Garamond + Assistant, self-hosted) and remembers the choice. English strings live in `js/core/lang.js`.

## Hero rail (home.html)
The hero shows the pieces in `js/data/rail-products.js`: each hangs from the rail in side view, turns to the front on hover, and opens a quick view (front / side) on click.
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
