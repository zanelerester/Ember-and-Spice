/* ===== Ember & Spice – JavaScript ===== */
"use strict";

/* ---------- Data ---------- */
const MENU = [
    { id: "samoosas", name: "Spiced Samoosas", cat: "starters", icon: "🥟", price: 65, veg: true, hot: false, desc: "Four crisp pastries filled with potato, peas and roasted cumin. Served with mint chutney." },
    { id: "chilli-bites", name: "Chilli Bites", cat: "starters", icon: "🌶️", price: 55, veg: true, hot: true, desc: "Durban-style chickpea fritters with fresh coriander and green chilli." },
    { id: "prawns", name: "Peri-Peri Prawns", cat: "starters", icon: "🦐", price: 145, veg: false, hot: true, desc: "Six queen prawns flame-grilled in our house peri-peri butter." },
    { id: "bunny", name: "Mutton Bunny Chow", cat: "mains", icon: "🍞", price: 155, veg: false, hot: true, desc: "The Durban classic: slow-cooked mutton curry in a hollowed-out half loaf." },
    { id: "butter-chicken", name: "Butter Chicken", cat: "mains", icon: "🍛", price: 140, veg: false, hot: false, desc: "Tandoor-smoked chicken in a silky tomato and cashew sauce, with basmati rice." },
    { id: "lamb-potjie", name: "Lamb Potjie", cat: "mains", icon: "🥘", price: 189, veg: false, hot: false, desc: "Lamb shank slow-cooked over coals for six hours with root vegetables." },
    { id: "veg-curry", name: "Paneer & Pea Curry", cat: "mains", icon: "🧀", price: 125, veg: true, hot: false, desc: "Homemade paneer in a fragrant fenugreek gravy, with garlic naan." },
    { id: "fish", name: "Line Fish of the Day", cat: "mains", icon: "🐟", price: 175, veg: false, hot: false, desc: "Fresh catch grilled with lemon, garlic and Cape Malay spices." },
    { id: "naan", name: "Garlic Naan", cat: "sides", icon: "🫓", price: 35, veg: true, hot: false, desc: "Hand-stretched and baked in the tandoor, brushed with garlic butter." },
    { id: "sambals", name: "Sambal Trio", cat: "sides", icon: "🥗", price: 40, veg: true, hot: true, desc: "Tomato-onion, carrot-chilli and cooling cucumber raita." },
    { id: "malva", name: "Malva Pudding", cat: "desserts", icon: "🍮", price: 75, veg: true, hot: false, desc: "Warm apricot sponge with custard and a scoop of vanilla ice cream." },
    { id: "kulfi", name: "Pistachio Kulfi", cat: "desserts", icon: "🍨", price: 65, veg: true, hot: false, desc: "Traditional frozen dessert with cardamom and crushed pistachio." },
    { id: "chai", name: "Masala Chai", cat: "drinks", icon: "☕", price: 38, veg: true, hot: false, desc: "Black tea brewed with milk, ginger, cardamom and cinnamon." },
    { id: "lassi", name: "Mango Lassi", cat: "drinks", icon: "🥭", price: 48, veg: true, hot: false, desc: "Blended yoghurt, ripe mango and a pinch of saffron." }
];
const CATEGORIES = { all: "All", starters: "Starters", mains: "Mains", sides: "Sides", desserts: "Desserts", drinks: "Drinks" };

/* Opening hours: [open, close] in 24h, null = closed. Index 0 = Sunday */
const HOURS = [[12, 21], null, [17, 22], [17, 22], [17, 22], [12, 23], [12, 23]];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DELIVERY_FEE = 35;
const FREE_DELIVERY_FROM = 400;
const CART_KEY = "emberSpiceCart";

/* ---------- Helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const rand = (n) => "R" + n.toFixed(2);
function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
}
function showToast(msg) {
    let t = $(".toast");
    if (!t) { t = el("div", "toast"); t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => t.classList.remove("show"), 2400);
}
function fmtHour(h) { return String(h).padStart(2, "0") + ":00"; }

/* ---------- Navigation & reveal ---------- */
function initNav() {
    const toggle = $(".menu-toggle"), links = $(".nav-links");
    if (!toggle) return;
    toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", String(links.classList.toggle("open"))));
}
function initReveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window)) { items.forEach(i => i.classList.add("visible")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    items.forEach(i => io.observe(i));
}

/* ---------- Cart ---------- */
let cart = loadCart();
function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
        return Object.fromEntries(Object.entries(saved).filter(([id, q]) => MENU.some(m => m.id === id) && Number.isInteger(q) && q > 0));
    } catch (e) { return {}; }
}
function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* storage unavailable */ } }
function cartQty() { return Object.values(cart).reduce((a, b) => a + b, 0); }

function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    if (cart[id] > 20) cart[id] = 20;
    saveCart();
    renderCart();
    const c = $(".cart-count");
    c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
    showToast(MENU.find(m => m.id === id).name + " added to your order");
}
function changeQty(id, delta) {
    cart[id] = (cart[id] || 0) + delta;
    if (cart[id] <= 0) delete cart[id];
    if (cart[id] > 20) cart[id] = 20;
    saveCart();
    renderCart();
}

function renderCart() {
    $$(".cart-count").forEach(c => { c.textContent = cartQty(); });
    const list = $("#cart-items");
    if (!list) return;
    list.replaceChildren();
    const ids = Object.keys(cart);
    if (!ids.length) list.appendChild(el("p", "hint", "Your order is empty. Add something delicious from the menu!"));
    let subtotal = 0;
    ids.forEach(id => {
        const item = MENU.find(m => m.id === id);
        const line = item.price * cart[id];
        subtotal += line;
        const row = el("div", "cart-item");
        const info = el("div");
        info.append(el("strong", "", item.icon + " " + item.name), el("br"), el("small", "", rand(item.price) + " each · " + rand(line)));
        const qty = el("div", "qty");
        const minus = el("button", "", "−"); minus.type = "button"; minus.setAttribute("aria-label", "Remove one " + item.name);
        const plus = el("button", "", "+"); plus.type = "button"; plus.setAttribute("aria-label", "Add one " + item.name);
        minus.addEventListener("click", () => changeQty(id, -1));
        plus.addEventListener("click", () => changeQty(id, 1));
        qty.append(minus, el("span", "", String(cart[id])), plus);
        row.append(info, qty);
        list.appendChild(row);
    });
    const delivery = $("input[name='order-type']:checked")?.value === "delivery";
    const fee = delivery && subtotal > 0 && subtotal < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
    $("#cart-subtotal").textContent = rand(subtotal);
    $("#cart-delivery").textContent = delivery ? (fee ? rand(fee) : "Free") : "—";
    $("#cart-total").textContent = rand(subtotal + fee);
    $("#cart-note").textContent = delivery && subtotal > 0 && subtotal < FREE_DELIVERY_FROM
        ? "Add " + rand(FREE_DELIVERY_FROM - subtotal) + " more for free delivery." : "";
    $("#checkout-btn").disabled = !ids.length;
}

function initCart() {
    const drawer = $("#cart-drawer"), overlay = $("#overlay");
    if (!drawer) return;
    const open = () => { drawer.classList.add("open"); overlay.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); $(".icon-btn", drawer).focus(); };
    const close = () => { drawer.classList.remove("open"); overlay.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); };
    $$(".cart-btn").forEach(b => b.addEventListener("click", open));
    $(".icon-btn", drawer).addEventListener("click", close);
    overlay.addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    $$("input[name='order-type']").forEach(r => r.addEventListener("change", renderCart));
    $("#checkout-btn").addEventListener("click", () => {
        const ref = "ES-" + Math.floor(1000 + Math.random() * 9000);
        const type = $("input[name='order-type']:checked").value;
        const total = $("#cart-total").textContent;
        cart = {}; saveCart(); renderCart(); close();
        showToast("Order " + ref + " placed! " + total + " · ready for " + type + " in about 35 minutes");
    });
    renderCart();
}

/* ---------- Menu page ---------- */
function buildDish(item) {
    const card = el("article", "dish");
    const icon = el("div", "dish-icon", item.icon); icon.setAttribute("aria-hidden", "true");
    const info = el("div");
    info.append(el("h3", "", item.name), el("p", "", item.desc));
    const tags = el("div", "dish-tags");
    tags.appendChild(el("span", "tag", CATEGORIES[item.cat]));
    if (item.veg) tags.appendChild(el("span", "tag veg", "🌱 Vegetarian"));
    if (item.hot) tags.appendChild(el("span", "tag hot", "🔥 Spicy"));
    info.appendChild(tags);
    const side = el("div", "dish-side");
    side.appendChild(el("span", "dish-price", "R" + item.price));
    const btn = el("button", "btn btn-primary btn-small", "Add +");
    btn.type = "button";
    btn.setAttribute("aria-label", "Add " + item.name + " to order");
    btn.addEventListener("click", () => addToCart(item.id));
    side.appendChild(btn);
    card.append(icon, info, side);
    return card;
}

function initMenu() {
    const grid = $("#menu-grid");
    if (!grid) return;
    let cat = "all";
    const vegOnly = $("#veg-only"), noSpice = $("#no-spice"), search = $("#menu-search"), count = $("#menu-count");
    const hash = window.location.hash.replace("#", "");
    if (CATEGORIES[hash]) cat = hash;

    function render() {
        const q = search.value.trim().toLowerCase();
        const items = MENU.filter(m => (cat === "all" || m.cat === cat) && (!vegOnly.checked || m.veg) &&
            (!noSpice.checked || !m.hot) && (m.name + " " + m.desc).toLowerCase().includes(q));
        grid.replaceChildren(...(items.length ? items.map(buildDish) : [el("p", "empty", "No dishes match those filters.")]));
        count.textContent = items.length + " dish" + (items.length === 1 ? "" : "es") + " shown";
    }
    $$(".tab").forEach(t => {
        t.classList.toggle("active", t.dataset.cat === cat);
        t.setAttribute("aria-pressed", String(t.dataset.cat === cat));
        t.addEventListener("click", () => {
            cat = t.dataset.cat;
            $$(".tab").forEach(x => { x.classList.toggle("active", x === t); x.setAttribute("aria-pressed", String(x === t)); });
            render();
        });
    });
    [vegOnly, noSpice].forEach(c => c.addEventListener("change", render));
    search.addEventListener("input", render);
    render();
}

function initSpecials() {
    const wrap = $("#chef-specials");
    if (!wrap) return;
    ["bunny", "lamb-potjie", "prawns"].forEach(id => wrap.appendChild(buildDish(MENU.find(m => m.id === id))));
}

/* ---------- Opening hours ---------- */
function initHours() {
    const now = new Date();
    const day = now.getDay();
    const h = now.getHours() + now.getMinutes() / 60;
    const today = HOURS[day];
    const isOpen = today && h >= today[0] && h < today[1];
    $$(".status").forEach(s => {
        s.classList.add(isOpen ? "open" : "closed");
        if (isOpen) s.textContent = "Open now · until " + fmtHour(today[1]);
        else {
            let next = day, label = "";
            for (let i = 0; i < 7; i++) {
                const d = (day + i) % 7;
                if (HOURS[d] && (i > 0 || h < HOURS[d][0])) { next = d; label = i === 0 ? "today" : i === 1 ? "tomorrow" : DAY_NAMES[d]; break; }
            }
            s.textContent = "Closed · opens " + label + " at " + fmtHour(HOURS[next][0]);
        }
    });
    const table = $("#hours-table");
    if (table) {
        [1, 2, 3, 4, 5, 6, 0].forEach(d => {
            const tr = el("tr", d === day ? "today" : "");
            tr.append(el("td", "", DAY_NAMES[d]), el("td", "", HOURS[d] ? fmtHour(HOURS[d][0]) + " – " + fmtHour(HOURS[d][1]) : "Closed"));
            table.appendChild(tr);
        });
    }
}

/* ---------- Validation ---------- */
const RULES = {
    name: v => !v ? "Please enter your name." : !/^[A-Za-zÀ-ÿ' -]{2,60}$/.test(v) ? "Use 2–60 letters, spaces, hyphens or apostrophes." : "",
    email: v => !v ? "Please enter your email address." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Enter a valid email, e.g. name@example.com." : "",
    phone: v => !v ? "Please enter your phone number." : !/^(\+27|0)[6-8][0-9]\s?\d{3}\s?\d{4}$/.test(v) ? "Use a South African mobile number, e.g. 082 123 4567." : ""
};
function setState(input, msg) {
    const g = input.closest(".form-group");
    if (g) { g.classList.toggle("invalid", !!msg); g.classList.toggle("valid", !msg); const e = $(".error", g); if (e) e.textContent = msg || ""; }
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
}
function liveValidate(form) {
    $$("input, select, textarea", form).forEach(i => i.addEventListener("blur", () => { if (RULES[i.id]) setState(i, RULES[i.id](i.value.trim())); }));
}

/* ---------- Reservations ---------- */
function initReservation() {
    const form = $("#reservation-form");
    if (!form) return;
    const date = $("#res-date"), slotsWrap = $("#slots"), timeInput = $("#res-time"), guests = $("#guests");
    const toISO = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split("T")[0];
    const today = new Date();
    date.min = toISO(today);
    date.max = toISO(new Date(today.getTime() + 60 * 86400000));

    function renderSlots() {
        slotsWrap.replaceChildren();
        timeInput.value = "";
        if (!date.value) { slotsWrap.appendChild(el("p", "hint", "Choose a date to see available times.")); return; }
        const d = new Date(date.value + "T00:00");
        const hours = HOURS[d.getDay()];
        if (!hours) { slotsWrap.appendChild(el("p", "hint", "We're closed on " + DAY_NAMES[d.getDay()] + "s. Please choose another day.")); return; }
        const isToday = date.value === toISO(new Date());
        const nowH = new Date().getHours() + new Date().getMinutes() / 60;
        // simple, repeatable "fully booked" pattern so some slots look taken
        const seed = d.getDate() + d.getMonth();
        for (let t = hours[0]; t <= hours[1] - 1.5; t += 0.5) {
            const label = String(Math.floor(t)).padStart(2, "0") + ":" + (t % 1 ? "30" : "00");
            const b = el("button", "slot", label);
            b.type = "button";
            const booked = (Math.round(t * 2) + seed) % 5 === 0;
            const past = isToday && t <= nowH + 1;
            if (booked || past) { b.disabled = true; b.title = past ? "Too soon to book" : "Fully booked"; }
            b.addEventListener("click", () => {
                $$(".slot", slotsWrap).forEach(s => s.classList.remove("selected"));
                b.classList.add("selected");
                timeInput.value = label;
                setState(timeInput, "");
            });
            slotsWrap.appendChild(b);
        }
    }
    date.addEventListener("change", renderSlots);
    renderSlots();
    liveValidate(form);

    form.addEventListener("submit", e => {
        e.preventDefault();
        let ok = true;
        let dMsg = "";
        if (!date.value) dMsg = "Please choose a date.";
        else if (date.value < date.min || date.value > date.max) dMsg = "Bookings are open for the next 60 days.";
        else if (!HOURS[new Date(date.value + "T00:00").getDay()]) dMsg = "We're closed on that day.";
        ok = setState(date, dMsg) && ok;
        ok = setState(timeInput, timeInput.value ? "" : "Please pick a time slot.") && ok;
        const g = parseInt(guests.value, 10);
        ok = setState(guests, g >= 1 && g <= 12 ? "" : "Choose 1–12 guests (call us for bigger groups).") && ok;
        ["name", "email", "phone"].forEach(f => { const i = $("#" + f, form); ok = setState(i, RULES[f](i.value.trim())) && ok; });
        const alert = $("#res-alert");
        if (!ok) { alert.classList.remove("show"); const first = $(".form-group.invalid input, .form-group.invalid select", form); if (first) first.focus(); return; }
        const when = new Date(date.value + "T00:00").toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" });
        const seating = $("#seating").value;
        alert.replaceChildren(
            el("strong", "", "Table reserved! Reference ES-R" + Math.floor(1000 + Math.random() * 9000)),
            el("p", "", "Thank you, " + $("#name").value.trim() + ". We've booked a table for " + g + " (" + seating.toLowerCase() + ") on " + when +
                " at " + timeInput.value + ". A confirmation will be sent to " + $("#email").value.trim() + ".")
        );
        alert.classList.add("show");
        alert.scrollIntoView({ behavior: "smooth", block: "center" });
        form.reset();
        renderSlots();
        $$(".form-group", form).forEach(x => x.classList.remove("valid"));
        showToast("See you soon! 🔥");
    });
}

/* ---------- Contact ---------- */
function initContact() {
    const form = $("#contact-form");
    if (!form) return;
    liveValidate(form);
    form.addEventListener("submit", e => {
        e.preventDefault();
        let ok = true;
        ["name", "email"].forEach(f => { const i = $("#" + f, form); ok = setState(i, RULES[f](i.value.trim())) && ok; });
        const msg = $("#message");
        const len = msg.value.trim().length;
        ok = setState(msg, len < 10 ? "Please write at least 10 characters." : len > 500 ? "Keep it under 500 characters." : "") && ok;
        const alert = $("#contact-alert");
        if (!ok) { alert.classList.remove("show"); return; }
        alert.textContent = "Thanks, " + $("#name").value.trim() + "! We've received your message and will reply within 24 hours.";
        alert.classList.add("show");
        form.reset();
        $$(".form-group", form).forEach(x => x.classList.remove("valid"));
    });
}

function initYear() { $$(".year").forEach(y => { y.textContent = new Date().getFullYear(); }); }

document.addEventListener("DOMContentLoaded", () => {
    initNav();
    initReveal();
    initCart();
    initMenu();
    initSpecials();
    initHours();
    initReservation();
    initContact();
    initYear();
});
