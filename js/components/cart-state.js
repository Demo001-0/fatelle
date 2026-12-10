/* js/components/cart-state.js — Cart state and persistence.
   A cart line is { id, qty, size? }. The same piece in two sizes is two lines (key = id|size). */
const byId = id => PRODUCTS.find(p => p.id === id);
const ck = i => i.id + "|" + (i.size || "");
let cart = store.get("fatelle_cart", []).filter(i => i && byId(i.id) && i.qty > 0);
const saveCart = () => { store.set("fatelle_cart", cart); renderCart(); };
