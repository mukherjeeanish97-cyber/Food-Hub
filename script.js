// Food Hub v5
const FREE_ABOVE = 399, FEE = 40, TAX = 0.05;
const COUPONS = {
  WELCOME20: { label: "20% off (max ₹100)", min: 199, calc: s => Math.min(100, Math.round(s * 0.2)) },
  FREESHIP:  { label: "Free delivery", min: 149, freeShip: true }
};
const foods = [
  { id: 1, name: "Classic Burger", cat: "Fast Food", d: "Juicy patty, fresh lettuce and melted cheese.", price: 149, e: "🍔", veg: false, rating: 4.6, time: 15, pop: 95 },
  { id: 2, name: "Margherita Pizza", cat: "Pizza", d: "Wood-fired base, mozzarella and fresh basil.", price: 249, e: "🍕", veg: true, rating: 4.8, time: 20, pop: 100, tag: "Bestseller" },
  { id: 3, name: "Peri Peri Fries", cat: "Snacks", d: "Crispy golden fries with spicy peri peri dust.", price: 99, e: "🍟", veg: true, rating: 4.4, time: 10, pop: 80 },
  { id: 4, name: "Veg Club Sandwich", cat: "Snacks", d: "Grilled veggies and cheese between toasted bread.", price: 119, e: "🥪", veg: true, rating: 4.3, time: 12, pop: 60 },
  { id: 5, name: "Hakka Noodles", cat: "Chinese", d: "Wok-tossed noodles with crunchy vegetables.", price: 179, e: "🍜", veg: true, rating: 4.5, time: 18, pop: 85 },
  { id: 6, name: "Cold Coffee", cat: "Beverages", d: "Thick, chilled and creamy, topped with chocolate.", price: 89, e: "🥤", veg: true, rating: 4.7, time: 5, pop: 90 },
  { id: 7, name: "Chicken Biryani", cat: "Mains", d: "Fragrant basmati layered with tender spiced chicken.", price: 289, e: "🍛", veg: false, rating: 4.9, time: 28, pop: 98, tag: "Chef's pick" },
  { id: 8, name: "Paneer Tikka Wrap", cat: "Fast Food", d: "Smoky paneer, mint chutney and onions in a roll.", price: 159, e: "🌯", veg: true, rating: 4.5, time: 14, pop: 75 },
  { id: 9, name: "Chicken Momos", cat: "Chinese", d: "Steamed dumplings served with fiery red chutney.", price: 139, e: "🥟", veg: false, rating: 4.6, time: 16, pop: 88 },
  { id: 10, name: "Chocolate Lava Cake", cat: "Desserts", d: "Warm cake with a molten chocolate centre.", price: 129, e: "🍰", veg: true, rating: 4.8, time: 10, pop: 82, tag: "New" },
  { id: 11, name: "Fresh Lime Soda", cat: "Beverages", d: "Sweet, salty or mixed. Refreshing every time.", price: 69, e: "🍹", veg: true, rating: 4.2, time: 5, pop: 55 },
  { id: 12, name: "Butter Naan & Dal", cat: "Mains", d: "Slow-cooked dal makhani with soft butter naan.", price: 199, e: "🫓", veg: true, rating: 4.6, time: 22, pop: 70 }
];

const $ = id => document.getElementById(id);
const money = n => "₹" + n.toLocaleString("en-IN");
const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

let cart = {}; // id -> qty
const saved = store.get("fh-cart", {});
for (const id in saved) if (foods.some(f => f.id == id) && saved[id] > 0) cart[id] = Math.min(saved[id], 20);
let coupon = null, category = "All", lastFocus = null, tip = 0;
const favs = new Set(store.get("fh-fav", []));
let orders = store.get("fh-orders", []);

/* ---------- toast & theme ---------- */
let tt;
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2000); }
function setTheme(t) { document.documentElement.dataset.theme = t; $("theme-btn").textContent = t === "dark" ? "☀️" : "🌙"; store.set("fh-theme", t); }
setTheme(store.get("fh-theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("theme-btn").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

/* ---------- menu ---------- */
function renderChips() {
  const cats = ["All", "Favourites", ...new Set(foods.map(f => f.cat))];
  $("chips").innerHTML = cats.map(c => `<button class="chip" type="button" data-cat="${c}" aria-pressed="${c === category}">${c}</button>`).join("");
}
function actionHTML(f) {
  const q = cart[f.id] || 0;
  return q ? `<div class="step"><button data-act="dec" data-id="${f.id}" aria-label="Remove one ${f.name}">−</button><span>${q}</span><button data-act="inc" data-id="${f.id}" aria-label="Add one ${f.name}">+</button></div>`
           : `<button class="add" data-act="inc" data-id="${f.id}" aria-label="Add ${f.name} to cart">Add</button>`;
}
function renderMenu() {
  const term = $("search").value.toLowerCase().trim(), sort = $("sort").value, veg = $("veg-only").checked;
  const list = foods.filter(f => (category === "All" || (category === "Favourites" ? favs.has(f.id) : f.cat === category)) && (!veg || f.veg) &&
    (f.name + f.cat + f.d).toLowerCase().includes(term));
  list.sort({ popular: (a, b) => b.pop - a.pop, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rating: (a, b) => b.rating - a.rating }[sort]);
  $("grid").innerHTML = list.map(f => `
    <article class="card">
      <div class="thumb"><span aria-hidden="true">${f.e}</span>${f.tag ? `<span class="badge">${f.tag}</span>` : ""}<span class="dot ${f.veg ? "" : "nv"}" title="${f.veg ? "Vegetarian" : "Non-vegetarian"}"></span><button class="fav" type="button" data-fav="${f.id}" aria-pressed="${favs.has(f.id)}" aria-label="Favourite ${f.name}">${favs.has(f.id) ? "❤️" : "🤍"}</button></div>
      <div class="info"><h3>${f.name}</h3>
        <p class="meta">★ ${f.rating} · ${f.time} min · ${f.cat}</p>
        <p class="desc">${f.d}</p>
        <div class="row"><span class="price">${money(f.price)}</span><span data-slot="${f.id}">${actionHTML(f)}</span></div>
      </div>
    </article>`).join("");
  $("empty").hidden = list.length > 0;
}

/* ---------- totals ---------- */
function totals() {
  const sub = Object.entries(cart).reduce((s, [id, q]) => s + foods.find(f => f.id == id).price * q, 0);
  const c = coupon && COUPONS[coupon];
  const valid = c && sub >= c.min;
  const disc = valid && c.calc ? c.calc(sub) : 0;
  const fee = sub === 0 || sub >= FREE_ABOVE || (valid && c.freeShip) ? 0 : FEE;
  const tax = Math.round((sub - disc) * TAX);
  return { sub, disc, fee, tax, tip: sub ? tip : 0, total: sub - disc + fee + tax + (sub ? tip : 0), count: Object.values(cart).reduce((a, b) => a + b, 0), valid };
}

function renderCart() {
  const t = totals();
  if (coupon && !t.valid && t.sub > 0) { $("coupon-msg").className = "coupon-msg err"; $("coupon-msg").textContent = `${coupon} needs a minimum order of ${money(COUPONS[coupon].min)}.`; }
  const ids = Object.keys(cart);
  $("cart-items").innerHTML = ids.length ? ids.map(id => {
    const f = foods.find(x => x.id == id), q = cart[id];
    return `<div class="line"><div><strong>${f.e} ${f.name}</strong><br><small>${money(f.price)} × ${q} = ${money(f.price * q)}</small></div>
      <div class="step"><button data-act="dec" data-id="${id}" aria-label="Decrease ${f.name}">−</button><span>${q}</span><button data-act="inc" data-id="${id}" aria-label="Increase ${f.name}">+</button></div></div>`;
  }).join("") : `<div class="empty-cart"><span>🛒</span>Your cart is empty.<br>Add something tasty from the menu.</div>`;
  $("cart-footer").hidden = !ids.length;
  const rows = [["Subtotal", money(t.sub)]];
  if (t.disc) rows.push(["Coupon discount", "−" + money(t.disc), "save"]);
  rows.push(["Delivery", t.fee ? money(t.fee) : "FREE"], ["GST (5%)", money(t.tax)]);
  if (t.tip) rows.push(["Rider tip", money(t.tip)]);
  rows.push(["Total", money(t.total), "total"]);
  if (t.fee) rows.splice(2, 0, [`<small>Add ${money(FREE_ABOVE - t.sub)} more for free delivery</small>`, ""]);
  $("bill").innerHTML = rows.map(([a, b, c]) => `<div class="${c || ""}"><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  $("pay-total").textContent = money(t.total);
  const badge = $("cart-count");
  if (badge.textContent != t.count) { badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump"); }
  badge.textContent = t.count;
  const mb = $("mobile-cart");
  mb.hidden = !t.count || $("drawer").classList.contains("open");
  mb.textContent = `View cart · ${t.count} item${t.count > 1 ? "s" : ""} · ${money(t.total)}`;
  store.set("fh-cart", cart);
}

function change(id, delta) {
  const q = Math.max(0, Math.min(20, (cart[id] || 0) + delta));
  q ? cart[id] = q : delete cart[id];
  document.querySelectorAll(`[data-slot="${id}"]`).forEach(s => s.innerHTML = actionHTML(foods.find(f => f.id == id)));
  renderCart();
  if (delta > 0 && q === 1) toast(`${foods.find(f => f.id == id).name} added`);
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (b) change(Number(b.dataset.id), b.dataset.act === "inc" ? 1 : -1);
});

document.addEventListener("click", e => {
  const h = e.target.closest("[data-fav]");
  if (h) {
    const id = Number(h.dataset.fav);
    favs.has(id) ? favs.delete(id) : favs.add(id);
    store.set("fh-fav", [...favs]);
    h.textContent = favs.has(id) ? "❤️" : "🤍"; h.setAttribute("aria-pressed", favs.has(id));
    if (category === "Favourites") renderMenu();
    return;
  }
  const tp = e.target.closest("[data-tip]");
  if (tp) { tip = Number(tp.dataset.tip); document.querySelectorAll("[data-tip]").forEach(b => b.setAttribute("aria-pressed", b === tp)); renderCart(); return; }
  const ro = e.target.closest("[data-reorder]");
  if (ro) {
    const o = orders.find(x => x.id === ro.dataset.reorder);
    if (!o) return;
    o.items.forEach(([i, q]) => cart[i] = Math.min(20, (cart[i] || 0) + q));
    renderMenu(); renderCart(); show("cart"); toast("Items added to your cart");
  }
});

/* ---------- filters ---------- */
$("chips").onclick = e => { const c = e.target.closest(".chip"); if (!c) return; category = c.dataset.cat; renderChips(); renderMenu(); };
["search", "sort", "veg-only"].forEach(id => $(id).addEventListener(id === "search" ? "input" : "change", renderMenu));

/* ---------- drawer ---------- */
function show(panel) {
  ["cart", "form", "done", "orders"].forEach(p => $("panel-" + p).hidden = p !== panel);
  $("drawer-title").textContent = { cart: "Your cart", form: "Delivery details", done: "Order placed", orders: "My orders" }[panel];
}
function openDrawer() {
  lastFocus = document.activeElement; show("cart"); $("mobile-cart").hidden = true;
  $("overlay").hidden = false; requestAnimationFrame(() => $("overlay").classList.add("show"));
  $("drawer").classList.add("open"); $("drawer").setAttribute("aria-hidden", "false"); $("close-btn").focus();
}
function closeDrawer() {
  $("drawer").classList.remove("open"); $("drawer").setAttribute("aria-hidden", "true"); $("overlay").classList.remove("show");
  setTimeout(() => $("overlay").hidden = true, 300); lastFocus && lastFocus.focus(); renderCart();
}
$("cart-btn").onclick = openDrawer; $("close-btn").onclick = closeDrawer; $("overlay").onclick = closeDrawer;
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("drawer").classList.contains("open")) closeDrawer(); });
$("to-details").onclick = () => { if (!Object.keys(cart).length) return; show("form"); $("f-name").focus(); };
$("back-btn").onclick = () => show("cart");

$("coupon-form").onsubmit = e => {
  e.preventDefault();
  const code = $("coupon").value.trim().toUpperCase(), m = $("coupon-msg");
  if (!COUPONS[code]) { coupon = null; m.className = "coupon-msg err"; m.textContent = "Invalid coupon code."; }
  else if (totals().sub < COUPONS[code].min) { coupon = code; renderCart(); return; }
  else { coupon = code; m.className = "coupon-msg ok"; m.textContent = `${code} applied: ${COUPONS[code].label}`; }
  renderCart();
};

/* ---------- orders & tracking ---------- */
const STAGES = ["Confirmed", "Preparing", "On the way", "Delivered"];
const stageOf = o => Math.min(3, Math.floor((Date.now() - o.time) / 8000)); // demo speed: 8s per stage
const trackInner = o => { const n = stageOf(o); return `<ol class="track" aria-label="Order status: ${STAGES[n]}">${STAGES.map((x, i) => `<li class="${i <= n ? "on" : ""}">${x}</li>`).join("")}</ol>`; };
const trackHTML = o => `<div class="track-wrap" data-oid="${o.id}">${trackInner(o)}</div>`;
const itemsText = o => o.items.map(([i, q]) => `${q} × ${foods.find(f => f.id == i).name}`).join(", ");

function renderDone(o) {
  const eta = new Date(o.time + 35 * 60000).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const lines = o.items.map(([i, q]) => { const f = foods.find(x => x.id == i); return `<li><span>${q} × ${f.name}</span><span>${money(f.price * q)}</span></li>`; }).join("");
  $("panel-done").innerHTML = `<div class="tick">✅</div><h3>Thank you, ${esc(o.name)}!</h3>
    <p>Order <b>${o.id}</b> is confirmed. Estimated arrival: <b>${eta}</b></p>
    ${trackHTML(o)}<ul>${lines}</ul><p><b>Pay ${money(o.total)} on delivery by ${o.pay}</b></p>
    <small>Tracking moves quickly in this demo.</small>
    <button class="btn full" type="button" id="done-btn">Back to menu</button>`;
  $("done-btn").onclick = closeDrawer;
}
function renderOrders() {
  $("panel-orders").innerHTML = orders.length ? orders.map(o => `
    <div class="ocard"><div class="row"><strong>${o.id}</strong><span>${money(o.total)}</span></div>
      <p>${new Date(o.time).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${o.pay}</p>
      <p>${itemsText(o)}</p>${trackHTML(o)}
      <button class="btn ghost small" type="button" data-reorder="${o.id}">Reorder</button></div>`).join("")
    : '<div class="empty-cart"><span>🧾</span>No orders yet.<br>Your past orders will show up here.</div>';
}
setInterval(() => document.querySelectorAll(".track-wrap").forEach(w => { const o = orders.find(x => x.id === w.dataset.oid); if (o) w.innerHTML = trackInner(o); }), 2000);
$("orders-btn").onclick = () => { openDrawer(); renderOrders(); show("orders"); };
$("mobile-cart").onclick = openDrawer;

$("panel-form").onsubmit = e => {
  e.preventDefault();
  if (!Object.keys(cart).length) return;
  const t = totals();
  const o = { id: "FH" + Math.floor(100000 + Math.random() * 900000), time: Date.now(), name: $("f-name").value.trim(),
    pay: document.querySelector('input[name="pay"]:checked').value, total: t.total, items: Object.entries(cart).map(([i, q]) => [Number(i), q]) };
  orders = [o, ...orders].slice(0, 10); store.set("fh-orders", orders);
  cart = {}; coupon = null; tip = 0;
  $("coupon").value = ""; $("coupon-msg").textContent = "";
  document.querySelectorAll("[data-tip]").forEach(x => x.setAttribute("aria-pressed", x.dataset.tip === "0"));
  e.target.reset(); renderMenu(); renderCart(); renderDone(o); show("done");
};

renderChips(); renderMenu(); renderCart();
