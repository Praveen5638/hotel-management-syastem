const urlParams = new URLSearchParams(window.location.search);
const hotelName = urlParams.get("hotel") || urlParams.get("name");
if (hotelName && hotelName.trim()) {
  document.querySelectorAll("[data-hotel-name]").forEach((el) => (el.textContent = hotelName.trim()));
  document.title = `${hotelName.trim()} — Table QR & Kitchen Suite`;
}

const STORAGE_KEY = "dineflow_hotel_qr_v3";
const TOTAL_TABLES = 8;

const DEFAULT_MENU = [
  { id: 1, name: "Paneer Tikka Platter", cat: "starters", price: 320, time: "12 mins", badge: "Bestseller", available: true, img: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=700&q=80", desc: "Char-grilled cottage cheese cubes with mint chutney." },
  { id: 2, name: "Crispy Corn & Pepper", cat: "starters", price: 240, time: "10 mins", badge: "", available: true, img: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=700&q=80", desc: "Wok-tossed sweet corn with bell peppers and herbs." },
  { id: 3, name: "Dal Makhani Royal", cat: "mains", price: 360, time: "15 mins", badge: "Chef Special", available: true, img: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80", desc: "Slow-simmered black lentils finished with cream & butter." },
  { id: 4, name: "Kadhai Paneer Masala", cat: "mains", price: 380, time: "15 mins", badge: "Family Fav", available: true, img: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=700&q=80", desc: "Fresh paneer cooked with roasted coriander & capsicum." },
  { id: 5, name: "Butter Garlic Naan (2 pcs)", cat: "breads", price: 110, time: "8 mins", badge: "", available: true, img: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80", desc: "Tandoor-baked naan brushed with roasted garlic butter." },
  { id: 6, name: "Subz Dum Biryani", cat: "breads", price: 340, time: "18 mins", badge: "Bestseller", available: true, img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=80", desc: "Fragrant basmati rice layered with spiced vegetables & raita." },
  { id: 7, name: "Fresh Lime & Mint Cooler", cat: "drinks", price: 140, time: "5 mins", badge: "", available: true, img: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80", desc: "Refreshing crushed mint & lemon fizz." },
  { id: 8, name: "Sizzling Brownie Sundae", cat: "drinks", price: 220, time: "8 mins", badge: "Kids Love It", available: true, img: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=80", desc: "Warm walnut brownie with vanilla bean ice cream." }
];

let saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
let menu = saved?.menu || structuredClone(DEFAULT_MENU);
let orders = saved?.orders || [];
let cart = [];
let activeCat = "all";
let searchQuery = "";

function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify({ menu, orders })); }
function closeModal(id) { document.getElementById(id).classList.remove("open"); }

// Role Tabs
document.querySelectorAll(".role-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".role-tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.view).classList.add("active");
    renderAll();
  });
});

// Manager Sub-Tabs
document.querySelectorAll(".mgr-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".mgr-tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".mgr-panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.mgr).classList.add("active");
  });
});

// Table Selector
const tableSelect = document.getElementById("tableSelect");
function updateTableLabels() {
  const num = String(tableSelect.value).padStart(2, "0");
  document.getElementById("activeTableLabel").textContent = `Table ${num}`;
  document.getElementById("cartTableNum").textContent = num;
  renderGuestTracker();
}
tableSelect.addEventListener("change", updateTableLabels);

// Guest Live Order Tracker
function renderGuestTracker() {
  const table = Number(tableSelect.value);
  const active = orders.filter((o) => o.table === table && o.status !== "served");
  const box = document.getElementById("guestTracker");
  if (!active.length) { box.style.display = "none"; return; }
  box.style.display = "block";
  box.innerHTML = active
    .map((o) => `<div>Live Status for Table ${String(table).padStart(2, "0")}: <strong>${o.status.toUpperCase()}</strong> (${o.items.length} items &bull; &#8377;${o.total})</div>`)
    .join("");
}

// Search & Category Filter
document.getElementById("menuSearch").addEventListener("input", (e) => { searchQuery = e.target.value.trim().toLowerCase(); renderMenu(); });
document.querySelectorAll(".cat-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".cat-pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeCat = pill.dataset.cat;
    renderMenu();
  });
});

function renderMenu() {
  const filtered = menu.filter((m) => (activeCat === "all" || m.cat === activeCat) && (!searchQuery || m.name.toLowerCase().includes(searchQuery)));
  document.getElementById("menuGrid").innerHTML = filtered
    .map(
      (item) => `
      <div class="dish-card ${item.available ? "" : "sold-out"}">
        <div class="dish-img" style="background-image:url('${item.img}')">
          ${item.badge ? `<span class="dish-badge">${item.badge}</span>` : ""}
          <span class="dish-time">${item.time}</span>
        </div>
        <div class="dish-body">
          <div class="dish-top"><h4>${item.name}</h4><span class="veg-dot"></span></div>
          <p class="dish-desc">${item.desc}</p>
          <div class="dish-bottom">
            <span class="dish-price">&#8377;${item.price}</span>
            ${item.available ? `<button class="btn btn-outline btn-sm" onclick="addToCart(${item.id})">+ Add</button>` : `<span style="font-size:0.78rem;font-weight:700;color:#dc2626;">Sold Out</span>`}
          </div>
        </div>
      </div>`
    )
    .join("");
}

function addToCart(id) {
  const item = menu.find((m) => m.id === id);
  if (!item || !item.available) return;
  const ex = cart.find((c) => c.id === id);
  if (ex) ex.qty += 1;
  else cart.push({ ...item, qty: 1 });
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((c) => c.id !== id);
  renderCart();
}

function getTotals() {
  const sub = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const gst = Math.round(sub * 0.05);
  return { sub, gst, grand: sub + gst };
}

function renderCart() {
  const container = document.getElementById("cartItems");
  const btn = document.getElementById("placeOrderBtn");
  if (!cart.length) {
    container.innerHTML = `<div class="empty-cart"><p>Your tray is empty</p><span>Tap <strong>+ Add</strong> on any dish to order.</span></div>`;
    document.getElementById("subTotal").textContent = "₹0";
    document.getElementById("gstTotal").textContent = "₹0";
    document.getElementById("grandTotal").textContent = "₹0";
    btn.disabled = true;
    return;
  }
  container.innerHTML = cart
    .map(
      (c) => `
      <div class="cart-row">
        <div><strong>${c.name}</strong><div style="font-size:0.76rem;color:#64748b;">&#8377;${c.price} &times; ${c.qty}</div></div>
        <div class="qty-box"><button class="qty-btn" onclick="changeQty(${c.id}, -1)">-</button><span>${c.qty}</span><button class="qty-btn" onclick="changeQty(${c.id}, 1)">+</button></div>
      </div>`
    )
    .join("");
  const { sub, gst, grand } = getTotals();
  document.getElementById("subTotal").textContent = `₹${sub}`;
  document.getElementById("gstTotal").textContent = `₹${gst}`;
  document.getElementById("grandTotal").textContent = `₹${grand}`;
  btn.disabled = false;
}

function finalizeOrder(payMode) {
  const table = Number(tableSelect.value);
  const note = document.getElementById("orderNote").value.trim();
  const { grand } = getTotals();
  orders.unshift({
    id: Date.now(),
    table,
    items: cart.map((c) => ({ name: c.name, qty: c.qty, price: c.price })),
    note,
    payMode,
    total: grand,
    status: "pending",
    paid: payMode === "UPI Paid",
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  persist();
  cart = [];
  document.getElementById("orderNote").value = "";
  renderCart();
  renderAll();
  const toast = document.getElementById("orderToast");
  toast.textContent = `Order sent to Kitchen for Table ${String(table).padStart(2, "0")}!`;
  setTimeout(() => (toast.textContent = ""), 4500);
}

document.getElementById("placeOrderBtn").addEventListener("click", () => {
  if (!cart.length) return;
  const payMode = document.querySelector('input[name="payMode"]:checked').value;
  if (payMode === "UPI Paid") {
    document.getElementById("upiAmountLabel").textContent = `₹${getTotals().grand}`;
    document.getElementById("upiModal").classList.add("open");
  } else finalizeOrder(payMode);
});

document.getElementById("confirmUpiBtn").addEventListener("click", () => {
  closeModal("upiModal");
  finalizeOrder("UPI Paid");
});

// Kitchen Dashboard
function updateOrderStatus(id, nextStatus) {
  const o = orders.find((x) => x.id === id);
  if (o) { o.status = nextStatus; persist(); renderAll(); }
}

function renderKitchen() {
  const activeOrders = orders.filter((o) => o.status !== "served");
  document.getElementById("kitchenBadge").textContent = activeOrders.length;
  document.getElementById("kdsPendingCount").textContent = activeOrders.filter((o) => o.status === "pending").length;
  document.getElementById("kdsPrepCount").textContent = activeOrders.filter((o) => o.status === "preparing").length;
  document.getElementById("kdsReadyCount").textContent = activeOrders.filter((o) => o.status === "ready").length;

  const grid = document.getElementById("kdsGrid");
  if (!activeOrders.length) {
    grid.innerHTML = `<div class="kot-card"><p class="empty-cart">No active kitchen orders. Place an order from "1. Table QR Menu" or click "+ Simulate Rush Orders".</p></div>`;
    return;
  }
  grid.innerHTML = activeOrders
    .map((o) => {
      const btn =
        o.status === "pending"
          ? `<button class="btn btn-primary btn-sm" onclick="updateOrderStatus(${o.id}, 'preparing')">Start Preparing</button>`
          : o.status === "preparing"
          ? `<button class="btn btn-primary btn-sm" style="background:#16a34a;" onclick="updateOrderStatus(${o.id}, 'ready')">Mark Ready</button>`
          : `<button class="btn btn-outline btn-sm" onclick="updateOrderStatus(${o.id}, 'served')">Mark Served</button>`;
      return `
      <div class="kot-card ${o.status}">
        <div class="kot-head"><span class="kot-table">Table ${String(o.table).padStart(2, "0")}</span><span class="status-pill ${o.status}">${o.status}</span></div>
        <div class="kot-meta">${o.time} &bull; ${o.payMode} &bull; &#8377;${o.total}</div>
        <ul class="kot-items">${o.items.map((i) => `<li><strong>${i.qty}&times;</strong> ${i.name}</li>`).join("")}</ul>
        ${o.note ? `<div class="kot-note">Note: ${o.note}</div>` : ""}
        <div>${btn}</div>
      </div>`;
    })
    .join("");
}

// Manager Dashboard
let activeBillTable = null;
function openBillModal(tableNum) {
  activeBillTable = tableNum;
  const tOrders = orders.filter((o) => o.table === tableNum && (!o.paid || o.status !== "served"));
  const items = tOrders.flatMap((o) => o.items);
  const total = tOrders.reduce((s, o) => s + o.total, 0);
  document.getElementById("billTitle").textContent = `Table ${String(tableNum).padStart(2, "0")} — Summary`;
  document.getElementById("billBody").innerHTML =
    items.map((i) => `<div class="bill-row"><span>${i.qty}&times; ${i.name}</span><strong>&#8377;${i.qty * i.price}</strong></div>`).join("") +
    `<hr style="border:none;border-top:1px dashed #cbd5e1;margin:8px 0;">` +
    `<div class="bill-row" style="font-size:1.05rem;"><strong>Total (incl. 5% GST)</strong><strong>&#8377;${total}</strong></div>`;
  document.getElementById("billModal").classList.add("open");
}

function settleTable(tableNum) {
  orders.forEach((o) => { if (o.table === tableNum) { o.paid = true; o.status = "served"; } });
  persist();
  renderAll();
}
document.getElementById("billSettleBtn").addEventListener("click", () => { if (activeBillTable) settleTable(activeBillTable); closeModal("billModal"); });

function toggleDishStock(id) {
  const d = menu.find((x) => x.id === id);
  if (d) { d.available = !d.available; persist(); renderMenu(); renderManager(); }
}

document.getElementById("addDishForm").addEventListener("submit", (e) => {
  e.preventDefault();
  menu.unshift({
    id: Date.now(),
    name: document.getElementById("newDishName").value.trim(),
    cat: document.getElementById("newDishCat").value,
    price: Number(document.getElementById("newDishPrice").value),
    time: "12 mins",
    badge: "New",
    available: true,
    img: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80",
    desc: "Freshly prepared chef special."
  });
  e.target.reset();
  persist();
  renderMenu();
  renderManager();
});

function renderManager() {
  const rev = orders.reduce((s, o) => s + o.total, 0);
  const activeTables = new Set(orders.filter((o) => !o.paid || o.status !== "served").map((o) => o.table)).size;
  document.getElementById("kpiRevenue").textContent = `₹${rev.toLocaleString("en-IN")}`;
  document.getElementById("kpiActiveTables").textContent = `${activeTables} / ${TOTAL_TABLES}`;
  document.getElementById("kpiKitchen").textContent = orders.filter((o) => o.status !== "served").length;
  document.getElementById("kpiPaid").textContent = orders.filter((o) => o.paid).length;

  let tHtml = "";
  for (let t = 1; t <= TOTAL_TABLES; t++) {
    const tOrders = orders.filter((o) => o.table === t && (!o.paid || o.status !== "served"));
    const bill = tOrders.reduce((s, o) => s + o.total, 0);
    const occ = tOrders.length > 0;
    tHtml += `
      <div class="table-card ${occ ? "occupied" : ""}">
        <div class="kot-head"><strong>Table ${String(t).padStart(2, "0")}</strong><span class="status-pill ${occ ? "preparing" : "ready"}">${occ ? "Active" : "Free"}</span></div>
        <div class="kot-meta">${tOrders.length} active order(s) &bull; Bill: <strong>&#8377;${bill}</strong></div>
        ${occ ? `<div class="table-actions"><button class="btn btn-outline btn-sm" onclick="openBillModal(${t})">Bill</button><button class="btn btn-primary btn-sm" onclick="settleTable(${t})">Settle</button></div>` : `<span style="font-size:0.78rem;color:#64748b;">Ready for guests</span>`}
      </div>`;
  }
  document.getElementById("tablesGrid").innerHTML = tHtml;

  document.getElementById("mgrMenuBody").innerHTML = menu
    .map(
      (m) => `
      <tr>
        <td><strong>${m.name}</strong></td>
        <td>${m.cat}</td>
        <td>&#8377;${m.price}</td>
        <td><button class="btn ${m.available ? "btn-outline" : "btn-primary"} btn-sm" onclick="toggleDishStock(${m.id})">${m.available ? "In Stock (Click to Mark Out)" : "Sold Out (Restock)"}</button></td>
      </tr>`
    )
    .join("");

  let qrHtml = "";
  for (let t = 1; t <= TOTAL_TABLES; t++) {
    const qrData = encodeURIComponent(`${window.location.origin}${window.location.pathname}?table=${t}`);
    qrHtml += `<div class="qr-card"><strong>Table ${String(t).padStart(2, "0")}</strong><img src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${qrData}" alt="Table ${t}" /><span style="color:#64748b;font-size:0.76rem;">Scan to Order</span></div>`;
  }
  document.getElementById("qrGrid").innerHTML = qrHtml;
}

document.getElementById("seedDemoBtn").addEventListener("click", () => {
  orders.unshift(
    { id: Date.now() + 1, table: 2, items: [{ name: "Paneer Tikka Platter", qty: 2, price: 320 }], note: "Less spicy", payMode: "UPI Paid", total: 672, status: "pending", paid: true, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
    { id: Date.now() + 2, table: 5, items: [{ name: "Dal Makhani Royal", qty: 1, price: 360 }, { name: "Butter Garlic Naan (2 pcs)", qty: 3, price: 110 }], note: "Extra butter", payMode: "Pay at Counter", total: 725, status: "preparing", paid: false, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }
  );
  persist();
  renderAll();
});

document.getElementById("exportSalesBtn").addEventListener("click", () => {
  const rows = [["Order ID", "Table", "Time", "Payment", "Status", "Total"]];
  orders.forEach((o) => rows.push([o.id, o.table, o.time, o.payMode, o.status, o.total]));
  const csv = rows.map((r) => r.join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "hotel-dining-sales.csv";
  a.click();
});

document.getElementById("resetDemoBtn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  menu = structuredClone(DEFAULT_MENU);
  orders = [];
  renderMenu();
  renderAll();
});

function renderAll() {
  renderGuestTracker();
  renderKitchen();
  renderManager();
}

const qrTable = urlParams.get("table");
if (qrTable && Number(qrTable) >= 1 && Number(qrTable) <= TOTAL_TABLES) tableSelect.value = Number(qrTable);

updateTableLabels();
renderMenu();
renderCart();
renderAll();
