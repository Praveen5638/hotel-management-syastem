const WHATSAPP_NUMBER = "919794356050";

// 1. Dynamic Client Personalization via ?hotel=Name
const params = new URLSearchParams(window.location.search);
const customHotel = params.get("hotel");
if (customHotel && customHotel.trim()) {
  const cleanName = customHotel.trim();
  document.querySelectorAll("[data-brand-name]").forEach((el) => {
    el.textContent = cleanName;
  });
  const initial = cleanName.charAt(0).toUpperCase();
  const mark1 = document.getElementById("brandMark");
  const mark2 = document.getElementById("footerBrandMark");
  if (mark1) mark1.textContent = initial;
  if (mark2) mark2.textContent = initial;
  document.title = `${cleanName} — Luxury Stays & Direct Reservations`;
}

// 2. Sticky Navbar Shadow + Scroll Reveal
const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => {
  if (window.scrollY > 20) navbar.classList.add("scrolled");
  else navbar.classList.remove("scrolled");
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// 3. Mobile Menu Toggle
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => navLinks.classList.toggle("active"));
  navLinks.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => navLinks.classList.remove("active"));
  });
}

// 4. Booking Modal Logic
const modal = document.getElementById("bookingModal");
const modalPackage = document.getElementById("modalPackage");
const modalDate = document.getElementById("modalDate");
const modalGuests = document.getElementById("modalGuests");
const qbCheckin = document.getElementById("qbCheckin");

const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const defaultDate = tomorrow.toISOString().split("T")[0];
if (qbCheckin) qbCheckin.value = defaultDate;
if (modalDate) modalDate.value = defaultDate;

function openBookingModal(packageName, dateValue, guestsValue) {
  modalPackage.value = packageName || "VIP Direct Reservation";
  if (dateValue) modalDate.value = dateValue;
  if (guestsValue) modalGuests.value = guestsValue;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeBookingModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeBookingModal();
});

const quickBookForm = document.getElementById("quickBookForm");
if (quickBookForm) {
  quickBookForm.addEventListener("submit", (e) => {
    e.preventDefault();
    openBookingModal(
      document.getElementById("qbType").value,
      document.getElementById("qbCheckin").value,
      document.getElementById("qbGuests").value
    );
  });
}

const modalBookingForm = document.getElementById("modalBookingForm");
if (modalBookingForm) {
  modalBookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("guestName").value.trim();
    const phone = document.getElementById("guestPhone").value.trim();
    const date = modalDate.value;
    const guests = modalGuests.value.trim();
    const pkg = modalPackage.value;
    const brand = document.querySelector("[data-brand-name]").textContent;

    const message =
      `Hello ${brand} Team! Direct booking inquiry:\n` +
      `• Name: ${name}\n` +
      `• Phone: ${phone}\n` +
      `• Experience: ${pkg}\n` +
      `• Date: ${date}\n` +
      `• Guests: ${guests}\n` +
      `Please share availability and direct tariff.`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    closeBookingModal();
  });
}

// 5. Interactive Package Estimator
let currentEstType = "stay";
let currentBase = 5499;
const estCount = document.getElementById("estCount");
const estCountVal = document.getElementById("estCountVal");
const estCountLabel = document.getElementById("estCountLabel");
const estTier = document.getElementById("estTier");
const estPrice = document.getElementById("estPrice");
const estNote = document.getElementById("estNote");
const estLockBtn = document.getElementById("estLockBtn");

function updateEstimate() {
  const count = Number(estCount.value);
  const multiplier = Number(estTier.value);

  if (currentEstType === "stay") {
    estCountVal.textContent = `${count} Night${count > 1 ? "s" : ""}`;
    const total = Math.round(currentBase * count * multiplier);
    estPrice.textContent = `₹${total.toLocaleString("en-IN")}`;
    estNote.textContent = "Includes complimentary breakfast & zero portal commission.";
  } else {
    const guests = count * 50;
    estCountVal.textContent = `${guests} Guests`;
    const total = Math.round(currentBase * guests * multiplier);
    estPrice.textContent = `₹${total.toLocaleString("en-IN")}`;
    estNote.textContent = "Includes venue, multi-cuisine catering & basic lighting.";
  }
}

document.querySelectorAll("#estTypeGroup .pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#estTypeGroup .pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentEstType = btn.dataset.type;
    currentBase = Number(btn.dataset.base);
    if (currentEstType === "stay") {
      estCountLabel.textContent = "Number of Nights";
      estCount.min = 1;
      estCount.max = 10;
      estCount.value = 2;
    } else {
      estCountLabel.textContent = "Estimated Guest Count";
      estCount.min = 2;
      estCount.max = 20;
      estCount.value = 6;
    }
    updateEstimate();
  });
});

if (estCount && estTier) {
  estCount.addEventListener("input", updateEstimate);
  estTier.addEventListener("change", updateEstimate);
  updateEstimate();
}

if (estLockBtn) {
  estLockBtn.addEventListener("click", () => {
    const label = `${currentEstType.toUpperCase()} Estimate (${estCountVal.textContent} — ${estPrice.textContent})`;
    openBookingModal(label, defaultDate, estCountVal.textContent);
  });
}

// 6. Gallery Filter & Lightbox
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const filter = btn.dataset.filter;
    document.querySelectorAll(".gallery-item").forEach((item) => {
      if (filter === "all" || item.dataset.cat === filter) item.classList.remove("hidden");
      else item.classList.add("hidden");
    });
  });
});

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => {
    lightboxImg.src = item.dataset.src;
    lightboxCaption.textContent = item.dataset.caption;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  });
});

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
}

if (lightbox) {
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}
