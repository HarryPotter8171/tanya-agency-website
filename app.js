/* Tanya Agency — Interactive UI Logic
 * Filterable catalog, EN/हिंदी toggle, Warehouse cards, FAQ accordion,
 * and upgraded WhatsApp enquiry modal with Pack Size, Qty, Shop Name & GPS.
 */

(function () {
  "use strict";

  const CONFIG = window.TANYA_CONFIG;
  const BRANDS = window.TANYA_BRANDS || [];
  const PRODUCTS = window.TANYA_PRODUCTS || [];
  const WAREHOUSE = window.TANYA_WAREHOUSE || [];
  const I18N = window.TANYA_I18N || {};

  const FILTER_KEYS = ["all", "coca-cola", "red-bull", "trimurti"];

  const WAREHOUSE_ICONS = {
    warehouse:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-6h6v6"/><path d="M3 12h18"/></svg>',
    crates:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/></svg>',
    truck:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="4" width="15" height="13" rx="1.5"/><path d="M16 8h4l3 3v6h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    shield:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    cans:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="12" height="16" rx="3"/><path d="M6 8h12M6 16h12M10 4l2-2 2 2"/></svg>',
    bags:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/><path d="M9 13h6"/></svg>',
  };

  let state = {
    lang: loadStorage("tanyaLang") === "hi" ? "hi" : "en",
    filter: "all",
    activeProduct: null,
    selectedPackIndex: 0,
    gpsLink: "",
    gpsState: "idle", // idle | fetching | ok | denied | unsupported
    lastTriggerEl: null,
  };

  function loadStorage(key) {
    try {
      return localStorage.getItem(key) || "";
    } catch {
      return "";
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // ignore private-mode storage errors
    }
  }

  function t(path) {
    const dict = I18N[state.lang] || I18N.en;
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function createFallbackTile(tag, accent, sizeClass) {
    const div = document.createElement("div");
    div.className = sizeClass || "catalog-thumb-fallback";
    div.style.background = accent || "#c90000";
    div.setAttribute("aria-hidden", "true");
    div.textContent = tag || "TA";
    return div;
  }

  /* ---------------- Static Text Translation ---------------- */
  function applyStaticTranslations() {
    document.documentElement.lang = state.lang;
    const title = t("pageTitle");
    if (title) document.title = title;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = t(el.dataset.i18n);
      if (typeof val === "string") el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const val = t(el.dataset.i18nHtml);
      if (typeof val === "string") el.innerHTML = val;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const val = t(el.dataset.i18nAria);
      if (typeof val === "string") el.setAttribute("aria-label", val);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const val = t(el.dataset.i18nPlaceholder);
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const isActive = btn.dataset.lang === state.lang;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    const contactAddress = document.getElementById("contactAddress");
    const contactHours = document.getElementById("contactHours");
    const contactGrid = document.getElementById("contactGrid");
    const contactEmailCard = document.getElementById("contactEmailCard");
    const contactEmailLink = document.getElementById("contactEmailLink");
    if (contactAddress && CONFIG) {
      contactAddress.textContent = state.lang === "hi" ? CONFIG.address.fullHi : CONFIG.address.fullEn;
    }
    if (contactHours && CONFIG) {
      contactHours.textContent = state.lang === "hi" ? CONFIG.hours.hi : CONFIG.hours.en;
    }
    const emailValue = CONFIG && typeof CONFIG.email === "string" ? CONFIG.email.trim() : "";
    if (contactEmailCard && contactEmailLink) {
      if (emailValue) {
        contactEmailLink.textContent = emailValue;
        contactEmailLink.href = `mailto:${emailValue}`;
        contactEmailCard.hidden = false;
        if (contactGrid) contactGrid.classList.remove("is-three");
      } else {
        contactEmailCard.hidden = true;
        contactEmailLink.textContent = "";
        contactEmailLink.removeAttribute("href");
        if (contactGrid) contactGrid.classList.add("is-three");
      }
    }
    // Keep JSON-LD email synchronized only when a dedicated business email is set
    const ldEl = document.querySelector('script[type="application/ld+json"]');
    if (ldEl && emailValue) {
      try {
        const schema = JSON.parse(ldEl.textContent);
        if (schema.email !== emailValue) {
          schema.email = emailValue;
          ldEl.textContent = JSON.stringify(schema, null, 2);
        }
      } catch {
        // leave static schema untouched if parse fails
      }
    }
  }

  /* ---------------- Dynamic Section Renderers ---------------- */
  function renderTrustStrip() {
    const container = document.getElementById("trustStrip");
    if (!container) return;
    const items = t("trust") || [];
    container.innerHTML = items
      .map(
        (item) => `
      <div class="trust-item reveal in-view">
        <b>${escapeHtml(item.title)}</b>
        <span>${escapeHtml(item.sub)}</span>
      </div>`
      )
      .join("");
  }

  function renderBrands() {
    const grid = document.getElementById("brandsGrid");
    if (!grid) return;

    grid.innerHTML = BRANDS.map((b) => {
      const isHi = state.lang === "hi";
      return `
      <article class="brand-card ${escapeHtml(b.theme)} reveal in-view">
        <img class="brand-watermark ${escapeHtml(b.watermarkClass)}" src="${escapeHtml(b.watermarkUrl)}" alt="" aria-hidden="true" loading="lazy">
        <div class="brand-card-top">
          <div class="brand-logo-row">
            <span class="brand-logo-badge">
              <img src="${escapeHtml(b.logoUrl)}" alt="${escapeHtml(b.logoAlt)}" loading="lazy">
            </span>
            <div class="brand-stat-pill">
              <strong>${escapeHtml(b.statValue)}${escapeHtml(b.statSuffix)}</strong>
              <span>${escapeHtml(isHi ? b.statLabelHi : b.statLabelEn)}</span>
            </div>
          </div>
          <span class="eyebrow">${escapeHtml(isHi ? b.eyebrowHi : b.eyebrowEn)}</span>
          <h3>${escapeHtml(isHi ? b.titleHi : b.titleEn)}</h3>
          <span class="brand-segment-tag">${escapeHtml(isHi ? b.segmentHi : b.segmentEn)}</span>
          <p>${escapeHtml(isHi ? b.descriptionHi : b.descriptionEn)}</p>
        </div>
        <div class="brand-card-bottom">
          <span class="brand-count">${escapeHtml(isHi ? b.countHi : b.countEn)}</span>
          <button type="button" class="btn light sm" data-jump-filter="${escapeHtml(b.filterKey)}">
            ${escapeHtml(isHi ? b.ctaHi : b.ctaEn)} →
          </button>
        </div>
      </article>`;
    }).join("");

    // Graceful hide for any broken external watermark/logo
    grid.querySelectorAll("img").forEach((img) => {
      img.addEventListener("error", () => {
        if (img.classList.contains("brand-watermark")) {
          img.style.display = "none";
        } else {
          const parent = img.parentElement;
          if (parent) parent.style.display = "none";
        }
      });
    });

    bindJumpFilters(grid);
  }

  function renderFilterTabs() {
    const bar = document.getElementById("filterTabs");
    if (!bar) return;

    const labels = {
      all: t("catalog.tabAll") || "All",
      "coca-cola": t("catalog.tabCoca") || "Coca-Cola",
      "red-bull": t("catalog.tabRedBull") || "Red Bull",
      trimurti: t("catalog.tabTrimurti") || "Trimurti",
    };

    bar.innerHTML = FILTER_KEYS.map((key) => {
      const count = key === "all" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === key).length;
      const isActive = state.filter === key;
      return `
      <button
        type="button"
        role="tab"
        id="tab-${escapeHtml(key)}"
        class="filter-tab${isActive ? " active" : ""}"
        data-filter="${escapeHtml(key)}"
        aria-selected="${isActive}"
        aria-controls="catalogGrid"
        tabindex="${isActive ? "0" : "-1"}"
      >
        <span>${escapeHtml(labels[key])}</span>
        <span class="tab-count">${count}</span>
      </button>`;
    }).join("");

    const tabs = Array.from(bar.querySelectorAll(".filter-tab"));
    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        setFilter(tab.dataset.filter);
      });
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const nextIdx = e.key === "ArrowRight" ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        setFilter(tabs[nextIdx].dataset.filter);
      });
    });
  }

  function renderCatalog() {
    const grid = document.getElementById("catalogGrid");
    const status = document.getElementById("catalogStatus");
    if (!grid) return;

    const isHi = state.lang === "hi";
    const items =
      state.filter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === state.filter);

    if (status) {
      const template = t("catalog.showingLabel") || "Showing {count} of {total} products";
      status.textContent = template
        .replace("{count}", String(items.length))
        .replace("{total}", String(PRODUCTS.length));
    }

    grid.setAttribute("aria-labelledby", `tab-${state.filter}`);
    grid.innerHTML = "";

    items.forEach((p, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "catalog-card";
      btn.dataset.category = p.category;
      btn.dataset.productId = p.id;
      btn.style.animationDelay = `${Math.min(idx * 25, 220)}ms`;

      const displayName = isHi ? p.nameHi : p.name;
      const brandLabel = isHi ? p.brandLabelHi : p.brandLabelEn;
      const segmentText = p.segment === "building" ? t("catalog.segmentBuilding") : t("catalog.segmentBeverage");
      const packHtml = (p.packSizes || [])
        .map((pk) => `<span class="pack-badge">${escapeHtml(isHi ? pk.labelHi : pk.label)}</span>`)
        .join("");

      btn.innerHTML = `
        <div class="catalog-thumb-wrap">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">
        </div>
        <div class="catalog-meta-row">
          <span class="brand-chip ${escapeHtml(p.category)}">${escapeHtml(brandLabel)}</span>
          <span class="segment-mini">${escapeHtml(segmentText || "")}</span>
        </div>
        <h3 class="catalog-title">${escapeHtml(displayName)}</h3>
        <div class="pack-list">${packHtml}</div>
        <span class="catalog-card-footer">
          <span>${escapeHtml(t("catalog.enquireBtn") || "Enquire / Pack Sizes")}</span>
          <span aria-hidden="true">→</span>
        </span>
      `;

      const img = btn.querySelector("img");
      img.addEventListener("error", () => {
        const wrap = btn.querySelector(".catalog-thumb-wrap");
        if (wrap) {
          wrap.innerHTML = "";
          wrap.appendChild(createFallbackTile(p.fallbackTag, p.accent));
        }
      });

      btn.addEventListener("click", () => openProductModal(p, btn));
      grid.appendChild(btn);
    });
  }

  function renderWarehouse() {
    const grid = document.getElementById("warehouseGrid");
    if (!grid) return;
    const isHi = state.lang === "hi";

    grid.innerHTML = WAREHOUSE.map((item) => {
      const statTag = isHi ? item.statTagHi : item.statTagEn;
      const mediaHtml = item.photoSrc
        ? `<img src="${escapeHtml(item.photoSrc)}" alt="${escapeHtml(isHi ? item.titleHi : item.titleEn)}" loading="lazy">`
        : `<div class="warehouse-placeholder" style="background:linear-gradient(145deg, ${escapeHtml(item.accent)}, #111827)">
             <span class="warehouse-icon-circle">${WAREHOUSE_ICONS[item.icon] || WAREHOUSE_ICONS.warehouse}</span>
             ${statTag ? `<span class="warehouse-tag-pill">${escapeHtml(statTag)}</span>` : ""}
           </div>`;

      return `
      <article class="warehouse-card reveal in-view">
        <div class="warehouse-media">
          <span class="warehouse-badge">${escapeHtml(isHi ? item.badgeHi : item.badgeEn)}</span>
          ${mediaHtml}
        </div>
        <div class="warehouse-body">
          <h3>${escapeHtml(isHi ? item.titleHi : item.titleEn)}</h3>
          <p>${escapeHtml(isHi ? item.captionHi : item.captionEn)}</p>
        </div>
      </article>`;
    }).join("");
  }

  function renderFaq() {
    const list = document.getElementById("faqList");
    if (!list) return;
    const openIndexes = new Set(
      Array.from(list.querySelectorAll("details"))
        .map((d, i) => (d.open ? i : -1))
        .filter((i) => i >= 0)
    );
    const items = t("faq.items") || [];
    list.innerHTML = items
      .map(
        (item, idx) => `
      <details class="faq-item reveal in-view"${openIndexes.has(idx) || (openIndexes.size === 0 && idx === 0) ? " open" : ""}>
        <summary>
          <span>${escapeHtml(item.q)}</span>
          <span class="faq-plus" aria-hidden="true">+</span>
        </summary>
        <p class="faq-answer">${escapeHtml(item.a)}</p>
      </details>`
      )
      .join("");
  }

  function renderServiceAreas() {
    const wrap = document.getElementById("serviceAreasTags");
    if (!wrap || !CONFIG) return;
    const isHi = state.lang === "hi";
    wrap.innerHTML = CONFIG.serviceAreas
      .map((area) => `<span class="area-tag">${escapeHtml(isHi ? area.hi : area.en)}</span>`)
      .join("");
  }

  function setFilter(key) {
    if (!FILTER_KEYS.includes(key)) key = "all";
    state.filter = key;
    renderFilterTabs();
    renderCatalog();
  }

  function bindJumpFilters(root) {
    root.querySelectorAll("[data-jump-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.jumpFilter;
        setFilter(key);
        const target = document.getElementById("products");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* ---------------- Upgraded WhatsApp Enquiry Modal ---------------- */
  const modal = document.getElementById("productModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalThumbWrap = document.getElementById("modalThumbWrap");
  const modalBrandChip = document.getElementById("modalBrandChip");
  const modalTitle = document.getElementById("productModalTitle");
  const modalSegmentLabel = document.getElementById("modalSegmentLabel");
  const modalDescription = document.getElementById("productModalDescription");
  const modalPackPills = document.getElementById("modalPackPills");
  const customerNameInput = document.getElementById("customerName");
  const approxQtyInput = document.getElementById("approxQty");
  const qtyUnitBadge = document.getElementById("qtyUnitBadge");
  const shopNameInput = document.getElementById("shopName");
  const locationBtn = document.getElementById("locationBtn");
  const locationBtnLabel = document.getElementById("locationBtnLabel");
  const locationClearBtn = document.getElementById("locationClearBtn");
  const locationStatus = document.getElementById("locationStatus");
  const msgPreviewText = document.getElementById("msgPreviewText");
  const whatsappLink = document.getElementById("productWhatsApp");

  function getSelectedPack() {
    const p = state.activeProduct;
    if (!p || !Array.isArray(p.packSizes) || state.selectedPackIndex < 0) return null;
    return p.packSizes[state.selectedPackIndex] || null;
  }

  function updateQtyUnitUI() {
    const isHi = state.lang === "hi";
    const pack = getSelectedPack();
    const fallbackUnit =
      state.activeProduct && state.activeProduct.segment === "building"
        ? isHi
          ? "बोरे"
          : "Bags"
        : isHi
          ? "क्रेट/केस"
          : "Crates";
    const unit = pack ? (isHi ? pack.unitHi : pack.unitEn) : fallbackUnit;
    qtyUnitBadge.textContent = unit;
    approxQtyInput.placeholder = `${t("modal.qtyPlaceholderPrefix") || "e.g. 10"}`;
  }

  function updateLocationUI() {
    if (state.gpsState === "ok" && state.gpsLink) {
      locationBtn.classList.add("attached");
      locationBtnLabel.textContent = t("modal.locationAttachedBtn") || "Location Attached";
      locationClearBtn.hidden = false;
      locationStatus.textContent = t("modal.locationHintOk") || "";
    } else if (state.gpsState === "fetching") {
      locationBtn.classList.remove("attached");
      locationBtnLabel.textContent = t("modal.locationHintFetching") || "Getting location…";
      locationClearBtn.hidden = true;
      locationStatus.textContent = t("modal.locationHintFetching") || "";
    } else if (state.gpsState === "denied") {
      locationBtn.classList.remove("attached");
      locationBtnLabel.textContent = t("modal.locationBtn") || "Attach My Location";
      locationClearBtn.hidden = true;
      locationStatus.textContent = t("modal.locationHintDenied") || "";
    } else if (state.gpsState === "unsupported") {
      locationBtn.classList.remove("attached");
      locationBtnLabel.textContent = t("modal.locationBtn") || "Attach My Location";
      locationClearBtn.hidden = true;
      locationStatus.textContent = t("modal.locationHintUnsupported") || "";
    } else {
      locationBtn.classList.remove("attached");
      locationBtnLabel.textContent = t("modal.locationBtn") || "Attach My Location";
      locationClearBtn.hidden = true;
      locationStatus.textContent = t("modal.locationHintIdle") || "";
    }
  }

  function buildWhatsAppMessage() {
    const p = state.activeProduct;
    if (!p) return "";
    const isHi = state.lang === "hi";
    const pack = getSelectedPack();
    const qtyRaw = approxQtyInput.value.trim();
    const unit = qtyUnitBadge.textContent.trim();
    const name = customerNameInput.value.trim();
    const shop = shopNameInput.value.trim();

    const lines = [t("modal.waGreeting"), t("modal.waIntro"), ""];
    const productDisplay = isHi && p.nameHi !== p.name ? `${p.name} (${p.nameHi})` : p.name;
    lines.push(`${t("modal.waProduct")}: ${productDisplay}`);

    if (pack) {
      lines.push(`${t("modal.waPackSize")}: ${pack.label}`);
    }
    if (qtyRaw) {
      const hasLetters = /[a-zA-Z\u0900-\u097F]/.test(qtyRaw);
      lines.push(`${t("modal.waQuantity")}: ${hasLetters ? qtyRaw : `${qtyRaw} ${unit}`}`);
    }
    lines.push(`${t("modal.waName")}: ${name || t("modal.defaultCustomer")}`);
    if (shop) {
      lines.push(`${t("modal.waShop")}: ${shop}`);
    }
    if (state.gpsLink) {
      lines.push(`${t("modal.waLocation")}: ${state.gpsLink}`);
    }
    lines.push("", t("modal.waClosing"));
    return lines.join("\n");
  }

  function syncWhatsAppLinkAndPreview() {
    const msg = buildWhatsAppMessage();
    msgPreviewText.textContent = msg;
    const phone = (CONFIG && CONFIG.whatsappNumber) || "919557495828";
    whatsappLink.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  }

  function renderPackPills() {
    const p = state.activeProduct;
    if (!p) return;
    const isHi = state.lang === "hi";
    modalPackPills.innerHTML = (p.packSizes || [])
      .map((pk, idx) => {
        const selected = idx === state.selectedPackIndex;
        return `<button type="button" class="pack-pill-btn${selected ? " selected" : ""}" role="radio" aria-checked="${selected}" data-cat="${escapeHtml(p.category)}" data-pack-idx="${idx}">${escapeHtml(isHi ? pk.labelHi : pk.label)}</button>`;
      })
      .join("");

    modalPackPills.querySelectorAll(".pack-pill-btn").forEach((pill) => {
      pill.addEventListener("click", () => {
        const idx = parseInt(pill.dataset.packIdx, 10);
        // Clicking the already-selected pill toggles it off (pack size is optional)
        state.selectedPackIndex = state.selectedPackIndex === idx ? -1 : idx;
        renderPackPills();
        updateQtyUnitUI();
        syncWhatsAppLinkAndPreview();
      });
    });
  }

  function populateModalContent() {
    const p = state.activeProduct;
    if (!p) return;
    const isHi = state.lang === "hi";

    modalThumbWrap.innerHTML = "";
    const img = document.createElement("img");
    img.src = p.image;
    img.alt = p.name;
    img.addEventListener("error", () => {
      modalThumbWrap.innerHTML = "";
      modalThumbWrap.appendChild(createFallbackTile(p.fallbackTag, p.accent));
    });
    modalThumbWrap.appendChild(img);

    modalBrandChip.className = `brand-chip ${p.category}`;
    modalBrandChip.textContent = isHi ? p.brandLabelHi : p.brandLabelEn;
    modalTitle.textContent = isHi ? p.nameHi : p.name;
    modalSegmentLabel.textContent =
      p.segment === "building" ? t("catalog.segmentBuilding") : t("catalog.segmentBeverage");
    modalDescription.textContent = isHi ? p.modalDescHi : p.modalDescEn;

    renderPackPills();
    updateQtyUnitUI();
    updateLocationUI();
    syncWhatsAppLinkAndPreview();
  }

  function openProductModal(product, triggerEl) {
    state.activeProduct = product;
    state.selectedPackIndex = 0; // pre-select first typical pack size
    state.lastTriggerEl = triggerEl || null;

    const savedName = loadStorage("tanyaCustomerName");
    const savedShop = loadStorage("tanyaShopName");
    if (savedName && !customerNameInput.value) customerNameInput.value = savedName;
    if (savedShop && !shopNameInput.value) shopNameInput.value = savedShop;
    approxQtyInput.value = "";

    populateModalContent();

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closeProductModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (state.lastTriggerEl && typeof state.lastTriggerEl.focus === "function") {
      state.lastTriggerEl.focus();
    }
  }

  locationBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      state.gpsState = "unsupported";
      state.gpsLink = "";
      updateLocationUI();
      syncWhatsAppLinkAndPreview();
      return;
    }

    state.gpsState = "fetching";
    updateLocationUI();

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        state.gpsLink = `https://www.google.com/maps?q=${lat},${lng}`;
        state.gpsState = "ok";
        updateLocationUI();
        syncWhatsAppLinkAndPreview();
      },
      () => {
        state.gpsState = "denied";
        state.gpsLink = "";
        updateLocationUI();
        syncWhatsAppLinkAndPreview();
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 300000 }
    );
  });

  locationClearBtn.addEventListener("click", () => {
    state.gpsLink = "";
    state.gpsState = "idle";
    updateLocationUI();
    syncWhatsAppLinkAndPreview();
  });

  [customerNameInput, shopNameInput, approxQtyInput].forEach((input) => {
    input.addEventListener("input", () => {
      if (input === customerNameInput) saveStorage("tanyaCustomerName", input.value.trim());
      if (input === shopNameInput) saveStorage("tanyaShopName", input.value.trim());
      syncWhatsAppLinkAndPreview();
    });
  });

  whatsappLink.addEventListener("click", () => {
    saveStorage("tanyaCustomerName", customerNameInput.value.trim());
    saveStorage("tanyaShopName", shopNameInput.value.trim());
    syncWhatsAppLinkAndPreview();
  });

  modalCloseBtn.addEventListener("click", closeProductModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeProductModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeProductModal();
  });

  /* ---------------- Language Switcher ---------------- */
  function setLanguage(lang) {
    state.lang = lang === "hi" ? "hi" : "en";
    saveStorage("tanyaLang", state.lang);
    applyStaticTranslations();
    renderTrustStrip();
    renderBrands();
    renderFilterTabs();
    renderCatalog();
    renderWarehouse();
    renderFaq();
    renderServiceAreas();
    if (state.activeProduct) populateModalContent();
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });

  /* ---------------- Scroll Effects & Stat Counters ---------------- */
  function initEffects() {
    const header = document.getElementById("siteHeader");
    const onScroll = () => {
      if (header) header.classList.toggle("scrolled", window.scrollY > 28);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealEls = document.querySelectorAll(".reveal");

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("in-view"));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    const counterEls = document.querySelectorAll(".stats strong[data-count]");
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10) || 0;
          if (target >= 1900) {
            el.textContent = String(target);
            counterObserver.unobserve(el);
            return;
          }
          const duration = 950;
          const start = performance.now();
          const tick = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(target * eased));
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = String(target);
          };
          requestAnimationFrame(tick);
          counterObserver.unobserve(el);
        });
      },
      { threshold: 0.7 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  }

  /* ---------------- Boot ---------------- */
  bindJumpFilters(document);
  setLanguage(state.lang);
  initEffects();
})();
