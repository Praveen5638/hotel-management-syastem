const WHATSAPP_NUMBER = "919794356050";
const PMS_KEY = "aurelia_hotel_pms_v1";

// 1. Live ?hotel= Personalization
const params = new URLSearchParams(window.location.search);
const customHotel = params.get("hotel");
if (customHotel && customHotel.trim()) {
  const cleanName = customHotel.trim();
  document.querySelectorAll("[data-brand-name]").forEach((el) => (el.textContent = cleanName));
  const initial = cleanName.charAt(0).toUpperCase();
  document.getElementById("brandMark").textContent = initial;
  document.getElementById("footerBrandMark").textContent = initial;
  document.title = `${cleanName} — Luxury Resort & Hotel PMS`;
}

// 2. Mode Switcher (Guest Site <-> Hotel Manager PMS)
document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".app-mode").forEach((m) => m.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.mode).classList.add("active");
    renderPMS();
  });
});

// 3. Mobile Menu
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => navLinks.classList.toggle("active"));
}

// 4. Generic Modal Helpers
function closeModal(id) { document.getElementById(id).classList.remove("open"); }

const modalDate = document.getElementById("modalDate");
const qbCheckin = document.getElementById("qbCheckin");
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const defaultDate = tomorrow.toISOString().split("T")[0];
if (qbCheckin) qbCheckin.value = defaultDate;
if (modalDate) modalDate.value = defaultDate;

function openBookingModal(packageName, dateValue, guestsValue) {
  document.getElementById("modalPackage").value = packageName || "VIP Direct Reservation";
  if (dateValue) modalDate.value = dateValue;
  if (guestsValue) document.getElementById("modalGuests").value = guestsValue;
  document.getElementById("bookingModal").classList.add("open");
}

document.getElementById("quickBookForm").addEventListener("submit", (e) => {
  e.preventDefault();
  openBookingModal(
    document.getElementById("qbType").value,
    document.getElementById("qbCheckin").value,
    document.getElementById("qbGuests").value
  );
});

document.getElementById("modalBookingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("guestName").value.trim();
  const phone = document.getElementById("guestPhone").value.trim();
  const date = modalDate.value;
  const guests = document.getElementById("modalGuests").value.trim();
  const pkg = document.getElementById("modalPackage").value;
  const brand = document.querySelector("[data-brand-name]").textContent;
  const msg = `Hello ${brand} Team! Direct booking inquiry:\n• Name: ${name}\n• Phone: ${phone}\n• Experience: ${pkg}\n• Date: ${date}\n• Guests: ${guests}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  closeModal("bookingModal");
});

// 5. Estimator
let currentEstType = "stay";
let currentBase = 5499;
const estCount = document.getElementById("estCount");
const estTier = document.getElementById("estTier");

function updateEstimate() {
  const count = Number(estCount.value);
  const mult = Number(estTier.value);
  if (currentEstType === "stay") {
    document.getElementById("estCountVal").textContent = `${count} Night${count > 1 ? "s" : ""}`;
    document.getElementById("estPrice").textContent = `₹${Math.round(currentBase * count * mult).toLocaleString("en-IN")}`;
    document.getElementById("estNote").textContent = "Includes complimentary breakfast & zero OTA commission.";
  } else {
    const guests = count * 50;
    document.getElementById("estCountVal").textContent = `${guests} Guests`;
    document.getElementById("estPrice").textContent = `₹${Math.round(currentBase * guests * mult).toLocaleString("en-IN")}`;
    document.getElementById("estNote").textContent = "Includes venue, multi-cuisine catering & basic lighting.";
  }
}

document.querySelectorAll("#estTypeGroup .pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#estTypeGroup .pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentEstType = btn.dataset.type;
    currentBase = Number(btn.dataset.base);
    if (currentEstType === "stay") { estCount.min = 1; estCount.max = 10; estCount.value = 2; }
    else { estCount.min = 2; estCount.max = 20; estCount.value = 6; }
    updateEstimate();
  });
});
estCount.addEventListener("input", updateEstimate);
estTier.addEventListener("change", updateEstimate);
updateEstimate();

document.getElementById("estLockBtn").addEventListener("click", () => {
  openBookingModal(`${currentEstType.toUpperCase()} (${document.getElementById("estCountVal").textContent} — ${document.getElementById("estPrice").textContent})`, defaultDate);
});

// 6. Gallery & Lightbox
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    document.querySelectorAll(".gallery-item").forEach((i) => i.classList.toggle("hidden", f !== "all" && i.dataset.cat !== f));
  });
});

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.getElementById("lightboxImg").src = item.dataset.src;
    document.getElementById("lightboxCaption").textContent = item.dataset.caption;
    document.getElementById("lightbox").classList.add("open");
  });
});
function closeLightbox() { document.getElementById("lightbox").classList.remove("open"); }

// ================= HOTEL & BANQUET PMS DATA =================
const DEFAULT_ROOMS = [
  { num: 101, cat: "Deluxe Garden", rate: 5499, status: "occupied", guest: "Rohan Sharma", phone: "9811001101", nights: 2 },
  { num: 102, cat: "Deluxe Garden", rate: 5499, status: "available", guest: "", phone: "", nights: 0 },
  { num: 103, cat: "Deluxe Garden", rate: 5499, status: "dirty", guest: "", phone: "", nights: 0 },
  { num: 104, cat: "Deluxe Garden", rate: 5499, status: "available", guest: "", phone: "", nights: 0 },
  { num: 201, cat: "Poolside Villa", rate: 8999, status: "occupied", guest: "Vikram Malhotra", phone: "9811002201", nights: 3 },
  { num: 202, cat: "Poolside Villa", rate: 8999, status: "available", guest: "", phone: "", nights: 0 },
  { num: 203, cat: "Poolside Villa", rate: 8999, status: "available", guest: "", phone: "", nights: 0 },
  { num: 204, cat: "Poolside Villa", rate: 8999, status: "occupied", guest: "Ananya Verma", phone: "9811002204", nights: 1 },
  { num: 301, cat: "Presidential Suite", rate: 12500, status: "available", guest: "", phone: "", nights: 0 },
  { num: 302, cat: "Presidential Suite", rate: 12500, status: "available", guest: "", phone: "", nights: 0 },
  { num: 303, cat: "Presidential Suite", rate: 12500, status: "dirty", guest: "", phone: "", nights: 0 },
  { num: 304, cat: "Presidential Suite", rate: 12500, status: "available", guest: "", phone: "", nights: 0 }
];

const DEFAULT_BANQUETS = [
  { date: "2026-12-05", host: "Kapoor Family Wedding", venue: "Imperial Lawn", guests: 650, total: 550000, advance: 200000 },
  { date: "2026-12-12", host: "TechCorp Annual Gala", venue: "Crystal Banquet", guests: 280, total: 240000, advance: 120000 }
];

const DEFAULT_SERVICES = [
  { id: 1, room: 101, text: "2x Masala Chai, 1x Club Sandwich", status: "Pending" },
  { id: 2, room: 201, text: "Extra Towels & Poolside Mocktails", status: "Pending" }
];

let pmsData = JSON.parse(localStorage.getItem(PMS_KEY) || "null") || {
  rooms: structuredClone(DEFAULT_ROOMS),
  banquets: structuredClone(DEFAULT_BANQUETS),
  services: structuredClone(DEFAULT_SERVICES)
};

function savePMS() { localStorage.setItem(PMS_KEY, JSON.stringify(pmsData)); }

document.querySelectorAll(".pms-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".pms-tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".pms-panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.pmstab).classList.add("active");
  });
});

function renderPMS() {
  const occRooms = pmsData.rooms.filter((r) => r.status === "occupied");
  const availRooms = pmsData.rooms.filter((r) => r.status === "available");
  const dirtyRooms = pmsData.rooms.filter((r) => r.status === "dirty");
  const roomRev = occRooms.reduce((s, r) => s + r.rate * r.nights, 0);
  const banqAdv = pmsData.banquets.reduce((s, b) => s + b.advance, 0);

  document.getElementById("heroLiveAvail").textContent = availRooms.length;
  document.getElementById("pmsRev").textContent = `₹${(roomRev + banqAdv).toLocaleString("en-IN")}`;
  document.getElementById("pmsOcc").textContent = `${occRooms.length} / ${pmsData.rooms.length}`;
  document.getElementById("pmsAvail").textContent = availRooms.length;
  document.getElementById("pmsDirty").textContent = dirtyRooms.length;

  document.getElementById("roomRackGrid").innerHTML = pmsData.rooms
    .map(
      (r) => `
      <button class="room-tile ${r.status}" onclick="handleRoomClick(${r.num})">
        <div class="rt-top"><span>Room ${r.num}</span><span>&#8377;${r.rate}</span></div>
        <div class="rt-cat">${r.cat}</div>
        <div class="rt-guest">${r.status === "occupied" ? r.guest : r.status === "dirty" ? "Needs Cleaning" : "Available"}</div>
      </button>`
    )
    .join("");

  document.getElementById("banquetTableBody").innerHTML = pmsData.banquets
    .map(
      (b) => `
      <tr>
        <td><strong>${b.date}</strong></td>
        <td>${b.host}</td>
        <td>${b.venue}</td>
        <td>${b.guests}</td>
        <td>&#8377;${b.total.toLocaleString("en-IN")} (Adv: &#8377;${b.advance.toLocaleString("en-IN")})</td>
        <td><strong>&#8377;${(b.total - b.advance).toLocaleString("en-IN")}</strong></td>
      </tr>`
    )
    .join("");

  document.getElementById("serviceList").innerHTML = pmsData.services.length
    ? pmsData.services
        .map(
          (s) => `
        <div class="service-item">
          <div><strong>Room ${s.room}</strong> &mdash; ${s.text}</div>
          <button class="btn btn-gold btn-sm" onclick="completeService(${s.id})">Mark Delivered &#10003;</button>
        </div>`
        )
        .join("")
    : `<p style="color:#64748b;font-size:0.9rem;">All guest requests completed!</p>`;
}

function openWalkinModal(roomNum) {
  const avail = pmsData.rooms.filter((r) => r.status === "available");
  document.getElementById("wiRoom").innerHTML = avail.map((r) => `<option value="${r.num}">Room ${r.num} — ${r.cat} (₹${r.rate}/nt)</option>`).join("");
  if (roomNum) document.getElementById("wiRoom").value = roomNum;
  document.getElementById("walkinModal").classList.add("open");
}

document.getElementById("walkinForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const num = Number(document.getElementById("wiRoom").value);
  const r = pmsData.rooms.find((x) => x.num === num);
  if (r) {
    r.status = "occupied";
    r.guest = document.getElementById("wiName").value.trim();
    r.phone = document.getElementById("wiPhone").value.trim();
    r.nights = Number(document.getElementById("wiNights").value);
    savePMS();
    closeModal("walkinModal");
    renderPMS();
  }
});

function handleRoomClick(num) {
  const r = pmsData.rooms.find((x) => x.num === num);
  if (!r) return;
  if (r.status === "available") { openWalkinModal(num); return; }

  const body = document.getElementById("roomActionBody");
  if (r.status === "dirty") {
    body.innerHTML = `
      <h3>Room ${r.num} — Housekeeping</h3>
      <p class="modal-sub">${r.cat} needs cleaning before next check-in.</p>
      <button class="btn btn-gold btn-block" onclick="markRoomClean(${r.num})">Mark Clean &amp; Available &#10003;</button>`;
  } else {
    const bill = r.rate * r.nights;
    body.innerHTML = `
      <h3>Room ${r.num} — ${r.guest}</h3>
      <p class="modal-sub">${r.cat} &bull; ${r.nights} Night(s) &bull; Phone: ${r.phone}</p>
      <p style="font-size:0.95rem;margin-bottom:16px;">Total Room Bill: <strong>&#8377;${bill.toLocaleString("en-IN")}</strong></p>
      <button class="btn btn-gold btn-block" onclick="checkOutRoom(${r.num})">Settle Bill &amp; Check-Out</button>`;
  }
  document.getElementById("roomActionModal").classList.add("open");
}

function markRoomClean(num) {
  const r = pmsData.rooms.find((x) => x.num === num);
  if (r) { r.status = "available"; savePMS(); closeModal("roomActionModal"); renderPMS(); }
}

function checkOutRoom(num) {
  const r = pmsData.rooms.find((x) => x.num === num);
  if (r) { r.status = "dirty"; r.guest = ""; r.phone = ""; r.nights = 0; savePMS(); closeModal("roomActionModal"); renderPMS(); }
}

function openBanquetModal() { document.getElementById("banquetModal").classList.add("open"); }
document.getElementById("banquetForm").addEventListener("submit", (e) => {
  e.preventDefault();
  pmsData.banquets.unshift({
    date: document.getElementById("bqDate").value,
    host: document.getElementById("bqHost").value.trim(),
    venue: "Imperial Lawn",
    guests: Number(document.getElementById("bqGuests").value),
    total: Number(document.getElementById("bqTotal").value),
    advance: Number(document.getElementById("bqAdv").value)
  });
  savePMS();
  closeModal("banquetModal");
  renderPMS();
});

function completeService(id) {
  pmsData.services = pmsData.services.filter((s) => s.id !== id);
  savePMS();
  renderPMS();
}

document.getElementById("exportHotelCsvBtn").addEventListener("click", () => {
  const rows = [["Room", "Category", "Status", "Guest", "Phone", "Nights", "Rate"]];
  pmsData.rooms.forEach((r) => rows.push([r.num, r.cat, r.status, r.guest, r.phone, r.nights, r.rate]));
  const csv = rows.map((row) => row.map((v) => `"${v}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "hotel-room-register.csv";
  a.click();
});

renderPMS();
