(function () {
  const {
    BUSINESS,
    GALLERY_ITEMS,
    LINKS,
    MENU_CATEGORIES,
    buildWhatsAppOrderUrl,
  } = window.LengdonData;

const state = {
  activeCategory: "all",
  activeDiet: "all",
  cart: new Map(), // itemId -> qty
  orderType: "Dine-in",
  lightboxIndex: -1,
};

const allItems = MENU_CATEGORIES.flatMap((cat) =>
  cat.items.map((item) => ({ ...item, categoryId: cat.id, categoryTitle: cat.title }))
);
const itemById = new Map(allItems.map((item) => [item.id, item]));

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */

function getCartEntries() {
  const entries = [];
  for (const [id, qty] of state.cart.entries()) {
    const item = itemById.get(id);
    if (item && qty > 0) {
      entries.push({ item, qty });
    }
  }
  return entries;
}

function getCartSummary() {
  const entries = getCartEntries();
  const count = entries.reduce((sum, e) => sum + e.qty, 0);
  const total = entries.reduce((sum, e) => sum + e.item.price * e.qty, 0);
  return { entries, count, total };
}

function updateCartQty(itemId, delta) {
  const current = state.cart.get(itemId) || 0;
  const next = Math.max(0, Math.min(20, current + delta));
  if (next === 0) {
    state.cart.delete(itemId);
  } else {
    state.cart.set(itemId, next);
  }
  renderMenu();
  renderCartUI();
}

function matchesDiet(item, dietFilter) {
  if (dietFilter === "all") return true;
  if (dietFilter === "veg") return item.diet === "veg" || item.diet === "choice";
  if (dietFilter === "nonveg") return item.diet === "nonveg" || item.diet === "choice";
  return true;
}

function renderDietIndicator(diet) {
  if (diet === "veg") {
    return `<span class="diet-mark diet-mark--veg" title="Vegetarian" aria-label="Vegetarian"></span>`;
  }
  if (diet === "nonveg") {
    return `<span class="diet-mark diet-mark--nonveg" title="Non-vegetarian" aria-label="Non-vegetarian"></span>`;
  }
  return `<span class="diet-badge-choice" title="Available in Veg or Egg">Veg / Egg</span>`;
}

/* --------------------------------------------------------------------------
   Live IST Hours Indicator
   -------------------------------------------------------------------------- */

function updateOpenStatus() {
  const pill = document.getElementById("hours-status-pill");
  if (!pill) return;
  try {
    const now = new Date();
    const istHourStr = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hour12: false,
    }).format(now);
    const hour = Number.parseInt(istHourStr, 10);
    const isOpen = hour >= BUSINESS.openHour && hour < BUSINESS.closeHour;
    const dot = pill.querySelector(".status-dot");
    const label = pill.querySelector(".status-label");
    if (dot) dot.classList.toggle("is-closed", !isOpen);
    if (label) {
      label.textContent = isOpen
        ? "Open Now · 9 AM – 11 PM"
        : "Opens 9 AM · Daily 9 AM – 11 PM";
    }
  } catch {
    // Keep static hours label if Intl timezone is unavailable
  }
}

/* --------------------------------------------------------------------------
   Menu Rendering
   -------------------------------------------------------------------------- */

function renderMenu() {
  const container = document.getElementById("menu-groups");
  if (!container) return;

  const categoriesToShow =
    state.activeCategory === "all"
      ? MENU_CATEGORIES
      : MENU_CATEGORIES.filter((cat) => cat.id === state.activeCategory);

  const html = categoriesToShow
    .map((cat) => {
      const filtered = cat.items.filter((item) => matchesDiet(item, state.activeDiet));
      if (!filtered.length) return "";
      const cardsHtml = filtered
        .map((item) => {
          const qty = state.cart.get(item.id) || 0;
          const actionHtml =
            qty > 0
              ? `<div class="qty-control" aria-label="Quantity for ${item.name}">
                   <button type="button" class="qty-btn" data-qty-id="${item.id}" data-delta="-1" aria-label="Decrease ${item.name}">−</button>
                   <span class="qty-value">${qty}</span>
                   <button type="button" class="qty-btn" data-qty-id="${item.id}" data-delta="1" aria-label="Increase ${item.name}">+</button>
                 </div>`
              : `<button type="button" class="btn btn-secondary btn-sm" data-qty-id="${item.id}" data-delta="1">
                   + Add
                 </button>`;

          return `
            <article class="dish-card ${qty > 0 ? "is-selected" : ""}">
              <div class="dish-main">
                <div class="dish-thumb">
                  <img src="${item.image}" alt="${item.name}" width="96" height="96" loading="lazy" />
                </div>
                <div class="dish-content">
                  <div class="dish-top">
                    <div class="dish-title-row">
                      ${renderDietIndicator(item.diet)}
                      <h4 class="dish-name">${item.name}</h4>
                    </div>
                    <span class="dish-price">₹${item.price}</span>
                  </div>
                  <p class="dish-desc">${item.description}</p>
                </div>
              </div>
              <div class="dish-footer">
                <span class="dish-tag">${item.tag}</span>
                ${actionHtml}
              </div>
            </article>
          `;
        })
        .join("");

      const gridModifier = filtered.length % 3 !== 0 && filtered.length % 2 === 0 ? "menu-grid--even" : "";
      return `
        <div class="menu-group">
          <div class="menu-group-header">
            <h3 class="menu-group-title">${cat.title}</h3>
            <span class="menu-group-count">${filtered.length} ${filtered.length === 1 ? "item" : "items"}</span>
          </div>
          <div class="menu-grid ${gridModifier}">
            ${cardsHtml}
          </div>
        </div>
      `;
    })
    .join("");

  container.innerHTML =
    html ||
    `<p class="menu-disclaimer">No dishes match this filter. Try switching back to All.</p>`;
}

function setupMenuControls() {
  const tabsWrap = document.getElementById("category-tabs");
  const dietWrap = document.getElementById("diet-filters");
  const groupsWrap = document.getElementById("menu-groups");

  tabsWrap?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-category]");
    if (!btn) return;
    state.activeCategory = btn.dataset.category;
    tabsWrap.querySelectorAll("[data-category]").forEach((el) => {
      const active = el.dataset.category === state.activeCategory;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", String(active));
    });
    renderMenu();
  });

  dietWrap?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-diet]");
    if (!btn) return;
    state.activeDiet = btn.dataset.diet;
    dietWrap.querySelectorAll("[data-diet]").forEach((el) => {
      const active = el.dataset.diet === state.activeDiet;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", String(active));
    });
    renderMenu();
  });

  groupsWrap?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-qty-id]");
    if (!btn) return;
    updateCartQty(btn.dataset.qtyId, Number.parseInt(btn.dataset.delta, 10));
  });
}

/* --------------------------------------------------------------------------
   Cart Tray & Order Modal
   -------------------------------------------------------------------------- */

function renderCartUI() {
  const { entries, count, total } = getCartSummary();
  const tray = document.getElementById("order-tray");
  const trayCount = document.getElementById("tray-count");
  const trayTotal = document.getElementById("tray-total");
  const headerBadge = document.getElementById("header-wa-badge");
  const mobileWaLabel = document.getElementById("mobile-wa-label");

  if (tray) {
    tray.hidden = count === 0;
  }
  if (trayCount) {
    trayCount.textContent = `${count} ${count === 1 ? "item" : "items"} selected`;
  }
  if (trayTotal) {
    trayTotal.textContent = `Subtotal ₹${total} · Ready for WhatsApp`;
  }
  if (headerBadge) {
    headerBadge.textContent = count > 0 ? ` (${count})` : "";
  }
  if (mobileWaLabel) {
    mobileWaLabel.textContent = count > 0 ? `Order (${count})` : "WhatsApp";
  }

  // Update order modal if currently open
  const modal = document.getElementById("order-modal");
  if (modal && !modal.hidden) {
    renderOrderModalBody();
  }
}

function renderOrderModalBody() {
  const { entries, total } = getCartSummary();
  const list = document.getElementById("modal-order-list");
  const subtotalEl = document.getElementById("modal-subtotal");
  const sendLink = document.getElementById("modal-send-whatsapp");

  if (!list || !subtotalEl || !sendLink) return;

  if (!entries.length) {
    closeOrderModal();
    return;
  }

  list.innerHTML = entries
    .map(
      ({ item, qty }) => `
      <li class="order-item">
        <div>
          <div class="order-item-name">${item.name}</div>
          <div class="order-item-sub">₹${item.price} each · Line total ₹${item.price * qty}</div>
        </div>
        <div class="qty-control">
          <button type="button" class="qty-btn" data-modal-qty="${item.id}" data-delta="-1" aria-label="Remove one ${item.name}">−</button>
          <span class="qty-value">${qty}</span>
          <button type="button" class="qty-btn" data-modal-qty="${item.id}" data-delta="1" aria-label="Add one ${item.name}">+</button>
        </div>
      </li>
    `
    )
    .join("");

  subtotalEl.textContent = `₹${total}`;
  sendLink.href = buildWhatsAppOrderUrl(entries, state.orderType);
}

function openOrderModal() {
  const { count } = getCartSummary();
  if (count === 0) {
    window.open(LINKS.whatsappDefault, "_blank", "noopener,noreferrer");
    return;
  }
  const modal = document.getElementById("order-modal");
  if (!modal) return;
  renderOrderModalBody();
  modal.hidden = false;
  document.getElementById("modal-close-btn")?.focus();
}

function closeOrderModal() {
  const modal = document.getElementById("order-modal");
  if (modal) modal.hidden = true;
}

function setupCartModals() {
  document.getElementById("tray-review-btn")?.addEventListener("click", openOrderModal);
  document.getElementById("tray-clear-btn")?.addEventListener("click", () => {
    state.cart.clear();
    renderMenu();
    renderCartUI();
  });

  document.getElementById("modal-close-btn")?.addEventListener("click", closeOrderModal);
  document.getElementById("order-modal")?.addEventListener("click", (event) => {
    if (event.target.id === "order-modal") closeOrderModal();
  });

  document.getElementById("modal-order-list")?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-modal-qty]");
    if (!btn) return;
    updateCartQty(btn.dataset.modalQty, Number.parseInt(btn.dataset.delta, 10));
  });

  document.querySelectorAll("[data-order-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.orderType = btn.dataset.orderMode;
      document.querySelectorAll("[data-order-mode]").forEach((el) => {
        el.classList.toggle("is-active", el.dataset.orderMode === state.orderType);
      });
      renderOrderModalBody();
    });
  });

  // Mobile sticky bar WhatsApp button opens review modal if items exist, else direct WhatsApp
  document.getElementById("mobile-wa-btn")?.addEventListener("click", (event) => {
    const { count } = getCartSummary();
    if (count > 0) {
      event.preventDefault();
      openOrderModal();
    }
  });
}

/* --------------------------------------------------------------------------
   Gallery Lightbox
   -------------------------------------------------------------------------- */

function openLightbox(index) {
  const modal = document.getElementById("lightbox-modal");
  const img = document.getElementById("lightbox-img");
  const caption = document.getElementById("lightbox-caption");
  const item = GALLERY_ITEMS[index];
  if (!modal || !img || !caption || !item) return;

  state.lightboxIndex = index;
  img.src = item.src;
  img.alt = item.title;
  caption.textContent = `${item.title} — ${item.subtitle}`;
  modal.hidden = false;
  document.getElementById("lightbox-close-btn")?.focus();
}

function closeLightbox() {
  const modal = document.getElementById("lightbox-modal");
  if (modal) modal.hidden = true;
  state.lightboxIndex = -1;
}

function setupGalleryLightbox() {
  document.querySelectorAll("[data-gallery-index]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLightbox(Number.parseInt(btn.dataset.galleryIndex, 10));
    });
  });

  document.getElementById("lightbox-close-btn")?.addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev-btn")?.addEventListener("click", () => {
    const next = (state.lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    openLightbox(next);
  });
  document.getElementById("lightbox-next-btn")?.addEventListener("click", () => {
    const next = (state.lightboxIndex + 1) % GALLERY_ITEMS.length;
    openLightbox(next);
  });
  document.getElementById("lightbox-modal")?.addEventListener("click", (event) => {
    if (event.target.id === "lightbox-modal") closeLightbox();
  });
}

/* --------------------------------------------------------------------------
   Mobile Nav, Copy Address & Scroll Spy
   -------------------------------------------------------------------------- */

function setupNavigation() {
  const toggle = document.getElementById("nav-toggle");
  const drawer = document.getElementById("mobile-nav");
  if (toggle && drawer) {
    const setOpen = (open) => {
      drawer.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    };
    toggle.addEventListener("click", () => setOpen(drawer.hidden));
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (drawer && !drawer.hidden) {
        drawer.hidden = true;
        toggle?.setAttribute("aria-expanded", "false");
      }
      closeOrderModal();
      closeLightbox();
    }
  });

  // Scroll spy for desktop nav links
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === id);
            });
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
}

function setupCopyAddress() {
  const btn = document.getElementById("copy-address-btn");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    const defaultLabel = "Copy Address";
    try {
      await navigator.clipboard.writeText(BUSINESS.address);
      btn.textContent = "Address Copied";
    } catch {
      btn.textContent = "Sessa T.E, Rawomari Gaon 786007";
    }
    window.setTimeout(() => {
      btn.textContent = defaultLabel;
    }, 2200);
  });
}

/* --------------------------------------------------------------------------
   Init
   -------------------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  updateOpenStatus();
  renderMenu();
  renderCartUI();
  setupMenuControls();
  setupCartModals();
  setupGalleryLightbox();
  setupNavigation();
  setupCopyAddress();
});
})();
