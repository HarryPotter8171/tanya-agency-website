/* Tanya Agency — Interactive Wholesale UI Logic
 * - Staggered hero, IntersectionObserver scroll-reveal & scroll-progress bar
 * - Sliding active pill indicator on filter tabs + real-time EN/HI quick search
 * - Live IST Open/Closed status badge (Asia/Kolkata, 8 AM - 8 PM)
 * - Multi-product Wholesale Order List drawer (localStorage + combined WhatsApp)
 * - Single-product Quick Enquiry modal with Pack Size, Qty, Shop Name & GPS
 * - Editable announcement strip, vCard (.vcf) contact download & copy toasts
 */

(function () {
  "use strict";

  const CONFIG = window.TANYA_CONFIG || {};
  const BRANDS = window.TANYA_BRANDS || [];
  const PRODUCTS = window.TANYA_PRODUCTS || [];
  const WAREHOUSE = window.TANYA_WAREHOUSE || [];
  const I18N = window.TANYA_I18N || {};

  const FILTER_KEYS = ["all", "coca-cola", "red-bull", "trimurti"];
  const FILTER_COLORS = {
    all: "#111827",
    "coca-cola": "#c90000",
    "red-bull": "#071d52",
    trimurti: "#0b6d43",
  };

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

  function loadStorage(key, useSession) {
    try {
      return (useSession ? sessionStorage : localStorage).getItem(key) || "";
    } catch {
      return "";
    }
  }

  function saveStorage(key, value, useSession) {
    try {
      (useSession ? sessionStorage : localStorage).setItem(key, value);
    } catch {
      // ignore storage quota / privacy mode errors
    }
  }

  function loadOrderList() {
    try {
      const raw = localStorage.getItem("tanyaOrderList");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && PRODUCTS.some((p) => p.id === item.productId))
        .map((item) => {
          const product = getProductById(item.productId);
          const maxIdx = Math.max(0, (product.packSizes || []).length - 1);
          const packIndex = Number.isInteger(item.packIndex) ? Math.min(Math.max(0, item.packIndex), maxIdx) : 0;
          const qty = Math.max(1, parseInt(item.qty, 10) || 1);
          return { productId: item.productId, packIndex, qty };
        });
    } catch {
      return [];
    }
  }

  function saveOrderList() {
    try {
      localStorage.setItem("tanyaOrderList", JSON.stringify(state.orderList));
    } catch {
      // ignore storage errors
    }
  }

  let state = {
    lang: loadStorage("tanyaLang") === "hi" ? "hi" : "en",
    filter: "all",
    searchQuery: "",
    activeProduct: null,
    selectedPackIndex: 0,
    gpsLink: "",
    gpsState: "idle", // idle | fetching | ok | denied | unsupported
    lastTriggerEl: null,
    lastDrawerTriggerEl: null,
    orderList: loadOrderList(),
    openFaqIndex: 0,
  };

  let toastTimer = null;
  let filterSwitchTimer = null;

  function getProductById(id) {
    return PRODUCTS.find((p) => p.id === id) || null;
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

  function createFallbackTile(tag, accent) {
    const div = document.createElement("div");
    div.className = "catalog-thumb-fallback";
    div.style.background = accent || "#c90000";
    div.setAttribute("aria-hidden", "true");
    div.textContent = tag || "TA";
    return div;
  }

  /* ---------------- Floating Toast Notification ---------------- */
  const toastEl = document.getElementById("toast");
  function showToast(message) {
    if (!toastEl || !message) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  /* ---------------- Editable Top Announcement Strip ---------------- */
  function renderAnnouncement() {
    const bar = document.getElementById("announcementBar");
    const textEl = document.getElementById("announcementText");
    const ctaEl = document.getElementById("announcementCta");
    if (!bar || !textEl || !ctaEl) return;

    const ann = CONFIG.announcement;
    const festive = getFestiveConfig();
    const dismissed = loadStorage("tanyaAnnouncementDismissed", true) === "1";

    if (festive.enabled) {
      if (dismissed) {
        bar.hidden = true;
        return;
      }
      const bannerTpl = t("festive.bannerText") || "Merry Christmas & Happy New Year {year}!";
      textEl.textContent = `🎄 ${bannerTpl.replace("{year}", festive.yearLabel)}`;
      const ctaText = t("festive.bannerCta") || "Book Bulk Orders";
      ctaEl.textContent = ctaText;
      ctaEl.href = (ann && ann.ctaTarget) || "#products";
      ctaEl.hidden = false;
      bar.hidden = false;
      return;
    }

    if (!ann || !ann.enabled || dismissed) {
      bar.hidden = true;
      return;
    }

    const isHi = state.lang === "hi";
    textEl.textContent = isHi ? ann.textHi : ann.textEn;
    const ctaText = isHi ? ann.ctaHi : ann.ctaEn;
    if (ctaText) {
      ctaEl.textContent = ctaText;
      ctaEl.href = ann.ctaTarget || "#products";
      ctaEl.hidden = false;
    } else {
      ctaEl.hidden = true;
    }
    bar.hidden = false;
  }

  /* ---------------- Classy Christmas & New Year Festive Theme ---------------- */
  const SANTA_HAT_SVG =
    '<svg viewBox="0 0 80 64" fill="none" aria-hidden="true">' +
    '<path d="M12 48 C14 22, 34 8, 56 14 C65 16, 70 23, 66 28 C61 23, 52 24, 48 31 C56 36, 60 44, 58 48 Z" fill="#d90429" stroke="#8d0016" stroke-width="1.5"/>' +
    '<path d="M22 36 C26 24, 38 17, 50 18" stroke="rgba(255,255,255,0.28)" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="7" y="45" width="56" height="12" rx="6" fill="#ffffff" stroke="#e5e7eb" stroke-width="1.5"/>' +
    '<circle cx="67" cy="27" r="7.5" fill="#ffffff" stroke="#e5e7eb" stroke-width="1.5"/>' +
    '</svg>';

  const HOLLY_SVG =
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
    '<path d="M24 26 C16 14, 6 16, 4 24 C10 26, 12 34, 24 28 Z" fill="#0b6d43" stroke="#064e30" stroke-width="1.2"/>' +
    '<path d="M24 26 C32 14, 42 16, 44 24 C38 26, 36 34, 24 28 Z" fill="#15803d" stroke="#064e30" stroke-width="1.2"/>' +
    '<circle cx="24" cy="25" r="4" fill="#d90429"/>' +
    '<circle cx="19" cy="29" r="3.5" fill="#ef233c"/>' +
    '<circle cx="29" cy="29" r="3.5" fill="#ef233c"/>' +
    '<circle cx="23" cy="23.8" r="1" fill="rgba(255,255,255,0.7)"/>' +
    '</svg>';

  const SPARKLE_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.1 6.4L20.5 10l-6.4 2.1L12 18.5l-2.1-6.4L3.5 10l6.4-1.6L12 2z"/></svg>';

  function getFestiveConfig() {
    const raw = CONFIG.festiveTheme || {};
    return {
      enabled: Boolean(raw.enabled),
      snowfall: raw.snowfall !== false,
      santaAccents: raw.santaAccents !== false,
      festiveLights: raw.festiveLights !== false,
      yearLabel: String(raw.yearLabel || "2027"),
    };
  }

  function clearFestiveNodes() {
    document.querySelectorAll(".festive-lights, .festive-snow-layer, .festive-santa-hat-nav, .festive-santa-hat-badge, .festive-holly-accent, .festive-hero-pill, .festive-footer-wish").forEach((el) => el.remove());
    const brandLink = document.querySelector("header .brand");
    if (brandLink) brandLink.classList.remove("festive-logo-wrap");
  }

  function renderFestiveTheme() {
    const cfg = getFestiveConfig();
    document.documentElement.classList.toggle("festive-active", cfg.enabled);
    clearFestiveNodes();
    if (!cfg.enabled) return;

    // 1. Twinkling warm fairy lights along bottom edge of sticky header
    const header = document.getElementById("siteHeader");
    if (cfg.festiveLights && header) {
      const lights = document.createElement("div");
      lights.className = "festive-lights";
      lights.setAttribute("aria-hidden", "true");
      const palette = ["gold", "red", "frost", "green"];
      const count = window.innerWidth <= 560 ? 12 : 24;
      for (let i = 0; i < count; i++) {
        const bulb = document.createElement("span");
        bulb.className = `festive-bulb ${palette[i % palette.length]}`;
        bulb.style.animationDelay = `${((i * 0.27) % 2.6).toFixed(2)}s`;
        bulb.style.animationDuration = `${(2.1 + (i % 4) * 0.35).toFixed(2)}s`;
        lights.appendChild(bulb);
      }
      header.appendChild(lights);
    }

    // 2. Classy Santa hat & holly accents + New Year greeting pill
    if (cfg.santaAccents) {
      const brandLink = document.querySelector("header .brand");
      if (brandLink) {
        brandLink.classList.add("festive-logo-wrap");
        const hat = document.createElement("span");
        hat.className = "festive-santa-hat-nav";
        hat.setAttribute("aria-hidden", "true");
        hat.innerHTML = SANTA_HAT_SVG;
        brandLink.appendChild(hat);
      }

      const heroCard = document.querySelector(".hero-badge-card");
      if (heroCard) {
        const bigHat = document.createElement("span");
        bigHat.className = "festive-santa-hat-badge";
        bigHat.setAttribute("aria-hidden", "true");
        bigHat.innerHTML = SANTA_HAT_SVG;
        heroCard.appendChild(bigHat);

        const holly = document.createElement("span");
        holly.className = "festive-holly-accent";
        holly.setAttribute("aria-hidden", "true");
        holly.innerHTML = HOLLY_SVG;
        heroCard.appendChild(holly);
      }

      const heroCopy = document.querySelector(".hero-copy");
      if (heroCopy) {
        const pill = document.createElement("div");
        pill.className = "festive-hero-pill hero-stagger hero-s1";
        const text = (t("festive.heroPill") || "Happy New Year {year}").replace("{year}", cfg.yearLabel);
        pill.innerHTML = `${SPARKLE_SVG}<span>${escapeHtml(text)}</span>`;
        heroCopy.insertBefore(pill, heroCopy.firstChild);
      }
    }

    // 3. Subtle festive greeting line in footer
    const footerBrandText = document.querySelector(".footer-brand > div");
    if (footerBrandText) {
      const wish = document.createElement("p");
      wish.className = "festive-footer-wish";
      const wishText = (t("festive.footerWish") || "Happy New Year {year}!").replace("{year}", cfg.yearLabel);
      wish.textContent = `✨ ${wishText}`;
      footerBrandText.appendChild(wish);
    }

    // 4. Lightweight GPU-composited snowfall overlay (disabled on reduced motion)
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (cfg.snowfall && !reducedMotion) {
      const snow = document.createElement("div");
      snow.className = "festive-snow-layer";
      snow.setAttribute("aria-hidden", "true");
      const flakes = window.innerWidth <= 560 ? 14 : 24;
      for (let i = 0; i < flakes; i++) {
        const f = document.createElement("span");
        const isGlyph = i % 6 === 0;
        f.className = `snowflake${isGlyph ? " glyph" : ""}`;
        if (isGlyph) f.textContent = "❄";
        const x = ((i * 37 + 9) % 98) + 1;
        const size = isGlyph ? 10 + (i % 3) * 3 : 4 + (i % 4) * 1.6;
        const dur = 11 + (i % 7) * 2.2;
        const delay = -((i * 1.7) % 16);
        const drift = (i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 10);
        const alpha = (0.36 + (i % 4) * 0.12).toFixed(2);
        f.style.setProperty("--x", `${x}%`);
        f.style.setProperty("--size", `${size}px`);
        f.style.setProperty("--dur", `${dur}s`);
        f.style.setProperty("--delay", `${delay.toFixed(1)}s`);
        f.style.setProperty("--drift", `${drift}px`);
        f.style.setProperty("--alpha", alpha);
        snow.appendChild(f);
      }
      document.body.appendChild(snow);
    }
  }

  const announcementClose = document.getElementById("announcementClose");
  if (announcementClose) {
    announcementClose.addEventListener("click", () => {
      saveStorage("tanyaAnnouncementDismissed", "1", true);
      const bar = document.getElementById("announcementBar");
      if (bar) bar.hidden = true;
    });
  }

  /* ---------------- Live IST Open / Closed Status Badge ---------------- */
  function getISTHour() {
    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(new Date());
      const h = parseInt((parts.find((p) => p.type === "hour") || {}).value, 10);
      return Number.isNaN(h) ? new Date().getHours() : h;
    } catch {
      const utc = Date.now() + new Date().getTimezoneOffset() * 60000;
      return new Date(utc + 5.5 * 3600000).getHours();
    }
  }

  function updateLiveStatus() {
    const openH = (CONFIG.hours && Number.isInteger(CONFIG.hours.openHourIST)) ? CONFIG.hours.openHourIST : 8;
    const closeH = (CONFIG.hours && Number.isInteger(CONFIG.hours.closeHourIST)) ? CONFIG.hours.closeHourIST : 20;
    const istHour = getISTHour();
    const isOpen = istHour >= openH && istHour < closeH;
    const label = isOpen ? t("status.openNow") : t("status.closedOpensSoon");

    ["heroStatusBadge", "contactStatusBadge"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle("is-closed", !isOpen);
      const text = el.querySelector(".status-text");
      if (text && label) text.textContent = label;
    });
  }

  /* ---------------- Static Text & Privacy-Safe Contact Rendering ---------------- */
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
    const mapIframe = document.getElementById("googleMapEmbed");

    if (contactAddress && CONFIG.address) {
      contactAddress.textContent = state.lang === "hi" ? CONFIG.address.fullHi : CONFIG.address.fullEn;
    }
    if (contactHours && CONFIG.hours) {
      contactHours.textContent = state.lang === "hi" ? CONFIG.hours.hi : CONFIG.hours.en;
    }
    if (mapIframe) {
      const mapTitle = t("contact.mapTitle");
      if (mapTitle) mapIframe.title = mapTitle;
    }

    const emailValue = typeof CONFIG.email === "string" ? CONFIG.email.trim() : "";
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

    const ldEl = document.querySelector('script[type="application/ld+json"]');
    if (ldEl && emailValue) {
      try {
        const schema = JSON.parse(ldEl.textContent);
        if (schema.email !== emailValue) {
          schema.email = emailValue;
          ldEl.textContent = JSON.stringify(schema, null, 2);
        }
      } catch {
        // leave static JSON-LD unchanged on parse failure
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

    grid.querySelectorAll("img").forEach((img) => {
      img.addEventListener("error", () => {
        if (img.classList.contains("brand-watermark")) {
          img.style.display = "none";
        } else if (img.parentElement) {
          img.parentElement.style.display = "none";
        }
      });
    });

    bindJumpFilters(grid);
  }

  /* ---------------- Sliding Pill Filter Tabs + Quick Search ---------------- */
  function positionFilterIndicator(instant) {
    const bar = document.getElementById("filterTabs");
    const indicator = document.getElementById("filterPillIndicator");
    if (!bar || !indicator) return;
    const activeTab = bar.querySelector(".filter-tab.active");
    if (!activeTab) return;

    if (instant) indicator.style.transition = "none";
    indicator.style.width = `${activeTab.offsetWidth}px`;
    indicator.style.transform = `translate3d(${activeTab.offsetLeft}px, 0, 0)`;
    indicator.style.backgroundColor = FILTER_COLORS[state.filter] || FILTER_COLORS.all;

    if (instant) {
      void indicator.offsetWidth;
      indicator.style.transition = "";
    }
  }

  function renderFilterTabs(instantIndicator) {
    const bar = document.getElementById("filterTabs");
    if (!bar) return;

    let indicator = document.getElementById("filterPillIndicator");
    if (!indicator) {
      indicator = document.createElement("span");
      indicator.id = "filterPillIndicator";
      indicator.className = "filter-pill-indicator";
      indicator.setAttribute("aria-hidden", "true");
    }

    const labels = {
      all: t("catalog.tabAll") || "All",
      "coca-cola": t("catalog.tabCoca") || "Coca-Cola",
      "red-bull": t("catalog.tabRedBull") || "Red Bull",
      trimurti: t("catalog.tabTrimurti") || "Trimurti",
    };

    // Preserve indicator element while updating tab buttons cleanly
    bar.querySelectorAll(".filter-tab").forEach((n) => n.remove());
    if (!indicator.parentElement) bar.appendChild(indicator);

    FILTER_KEYS.forEach((key) => {
      const count = key === "all" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === key).length;
      const isActive = state.filter === key;
      const tab = document.createElement("button");
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.id = `tab-${key}`;
      tab.className = `filter-tab${isActive ? " active" : ""}`;
      tab.dataset.filter = key;
      tab.setAttribute("aria-selected", String(isActive));
      tab.setAttribute("aria-controls", "catalogGrid");
      tab.setAttribute("tabindex", isActive ? "0" : "-1");
      tab.innerHTML = `<span>${escapeHtml(labels[key])}</span><span class="tab-count">${count}</span>`;
      bar.appendChild(tab);
    });

    const tabs = Array.from(bar.querySelectorAll(".filter-tab"));
    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => setFilter(tab.dataset.filter, true));
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const nextIdx = e.key === "ArrowRight" ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        setFilter(tabs[nextIdx].dataset.filter, true);
      });
    });

    requestAnimationFrame(() => positionFilterIndicator(Boolean(instantIndicator)));
  }

  function getFilteredProducts() {
    const q = state.searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (state.filter !== "all" && p.category !== state.filter) return false;
      if (!q) return true;
      const haystack = [
        p.name,
        p.nameHi,
        p.brandLabelEn,
        p.brandLabelHi,
        p.category,
        ...(p.packSizes || []).flatMap((pk) => [pk.label, pk.labelHi]),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function isInOrderList(productId) {
    return state.orderList.some((item) => item.productId === productId);
  }

  function renderCatalog(animateCards) {
    const grid = document.getElementById("catalogGrid");
    const status = document.getElementById("catalogStatus");
    if (!grid) return;

    const isHi = state.lang === "hi";
    const items = getFilteredProducts();

    if (status) {
      const template = t("catalog.showingLabel") || "Showing {count} of {total} products";
      status.textContent = template
        .replace("{count}", String(items.length))
        .replace("{total}", String(PRODUCTS.length));
    }

    grid.setAttribute("aria-labelledby", `tab-${state.filter}`);
    grid.innerHTML = "";

    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "catalog-empty";
      empty.innerHTML = `
        <h3>${escapeHtml(t("catalog.emptyTitle") || "No matching products found")}</h3>
        <p>${escapeHtml(t("catalog.emptySub") || "")}</p>
        <button type="button" class="btn brand-solid sm" id="emptyResetBtn">${escapeHtml(t("catalog.emptyReset") || "Clear search & filters")}</button>
      `;
      grid.appendChild(empty);
      const resetBtn = empty.querySelector("#emptyResetBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.searchQuery = "";
          const searchInput = document.getElementById("catalogSearch");
          const clearBtn = document.getElementById("catalogSearchClear");
          if (searchInput) searchInput.value = "";
          if (clearBtn) clearBtn.hidden = true;
          setFilter("all", true);
        });
      }
      return;
    }

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    items.forEach((p, idx) => {
      const card = document.createElement("article");
      card.className = `catalog-card${!reducedMotion && animateCards ? " card-enter" : ""}`;
      card.dataset.category = p.category;
      card.dataset.productId = p.id;
      if (!reducedMotion && animateCards) {
        card.style.transitionDelay = `${Math.min(idx * 32, 240)}ms`;
      }

      const displayName = isHi ? p.nameHi : p.name;
      const brandLabel = isHi ? p.brandLabelHi : p.brandLabelEn;
      const segmentText = p.segment === "building" ? t("catalog.segmentBuilding") : t("catalog.segmentBeverage");
      const packHtml = (p.packSizes || [])
        .map((pk) => `<span class="pack-badge">${escapeHtml(isHi ? pk.labelHi : pk.label)}</span>`)
        .join("");
      const added = isInOrderList(p.id);
      const addLabel = added ? t("catalog.addedBtn") : t("catalog.addBtn");
      const addAria = (added ? t("catalog.removeAria") : t("catalog.addAria") || "").replace("{name}", displayName);

      card.innerHTML = `
        <button type="button" class="catalog-card-main" aria-label="${escapeHtml(displayName)} — ${escapeHtml(t("catalog.enquireBtn") || "Quick Enquiry")}">
          <div class="catalog-thumb-wrap">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">
          </div>
          <div class="catalog-meta-row">
            <span class="brand-chip ${escapeHtml(p.category)}">${escapeHtml(brandLabel)}</span>
            <span class="segment-mini">${escapeHtml(segmentText || "")}</span>
          </div>
          <h3 class="catalog-title">${escapeHtml(displayName)}</h3>
          <div class="pack-list">${packHtml}</div>
        </button>
        <div class="catalog-card-actions">
          <button type="button" class="card-enquire-btn">${escapeHtml(t("catalog.enquireBtn") || "Quick Enquiry")} →</button>
          <button type="button" class="add-list-btn${added ? " is-added" : ""}" aria-pressed="${added}" aria-label="${escapeHtml(addAria)}" data-add-id="${escapeHtml(p.id)}">${escapeHtml(addLabel)}</button>
        </div>
      `;

      const img = card.querySelector("img");
      img.addEventListener("error", () => {
        const wrap = card.querySelector(".catalog-thumb-wrap");
        if (wrap) {
          wrap.innerHTML = "";
          wrap.appendChild(createFallbackTile(p.fallbackTag, p.accent));
        }
      });

      const mainBtn = card.querySelector(".catalog-card-main");
      const enquireBtn = card.querySelector(".card-enquire-btn");
      const addBtn = card.querySelector(".add-list-btn");

      mainBtn.addEventListener("click", () => openProductModal(p, mainBtn));
      enquireBtn.addEventListener("click", () => openProductModal(p, enquireBtn));
      addBtn.addEventListener("click", () => toggleOrderItemQuick(p.id));

      grid.appendChild(card);
    });

    if (!reducedMotion && animateCards) {
      requestAnimationFrame(() => {
        grid.querySelectorAll(".card-enter").forEach((c) => {
          c.classList.add("in-view");
          setTimeout(() => {
            c.classList.remove("card-enter", "in-view");
            c.style.transitionDelay = "";
          }, 650);
        });
      });
    }
  }

  function updateCardAddButtons() {
    const isHi = state.lang === "hi";
    document.querySelectorAll(".add-list-btn[data-add-id]").forEach((btn) => {
      const p = getProductById(btn.dataset.addId);
      if (!p) return;
      const added = isInOrderList(p.id);
      const displayName = isHi ? p.nameHi : p.name;
      btn.classList.toggle("is-added", added);
      btn.setAttribute("aria-pressed", String(added));
      btn.textContent = added ? t("catalog.addedBtn") : t("catalog.addBtn");
      btn.setAttribute(
        "aria-label",
        (added ? t("catalog.removeAria") : t("catalog.addAria") || "").replace("{name}", displayName)
      );
    });
  }

  function setFilter(key, animateTransition) {
    if (!FILTER_KEYS.includes(key)) key = "all";
    const changed = state.filter !== key;
    state.filter = key;
    renderFilterTabs(false);

    const activeTab = document.getElementById(`tab-${key}`);
    if (activeTab && typeof activeTab.scrollIntoView === "function") {
      const bar = document.getElementById("filterTabs");
      if (bar && bar.scrollWidth > bar.clientWidth) {
        activeTab.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
      }
    }

    const grid = document.getElementById("catalogGrid");
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animateTransition && changed && grid && !reducedMotion) {
      grid.classList.add("is-switching");
      if (filterSwitchTimer) clearTimeout(filterSwitchTimer);
      filterSwitchTimer = setTimeout(() => {
        renderCatalog(true);
        grid.classList.remove("is-switching");
      }, 150);
    } else {
      renderCatalog(animateTransition);
    }
  }

  function bindJumpFilters(root) {
    root.querySelectorAll("[data-jump-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setFilter(btn.dataset.jumpFilter, true);
        const target = document.getElementById("products");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  const catalogSearch = document.getElementById("catalogSearch");
  const catalogSearchClear = document.getElementById("catalogSearchClear");
  if (catalogSearch) {
    catalogSearch.addEventListener("input", () => {
      state.searchQuery = catalogSearch.value;
      if (catalogSearchClear) catalogSearchClear.hidden = !state.searchQuery;
      renderCatalog(false);
    });
  }
  if (catalogSearchClear) {
    catalogSearchClear.addEventListener("click", () => {
      state.searchQuery = "";
      if (catalogSearch) {
        catalogSearch.value = "";
        catalogSearch.focus();
      }
      catalogSearchClear.hidden = true;
      renderCatalog(false);
    });
  }

  /* ---------------- Warehouse, FAQ & Service Areas ---------------- */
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
    const items = t("faq.items") || [];

    list.innerHTML = items
      .map((item, idx) => {
        const isOpen = idx === state.openFaqIndex;
        return `
        <div class="faq-item${isOpen ? " is-open" : ""} reveal in-view">
          <button type="button" class="faq-trigger" aria-expanded="${isOpen}" aria-controls="faq-panel-${idx}" id="faq-trigger-${idx}">
            <span>${escapeHtml(item.q)}</span>
            <span class="faq-plus" aria-hidden="true">+</span>
          </button>
          <div class="faq-panel" id="faq-panel-${idx}" role="region" aria-labelledby="faq-trigger-${idx}">
            <div class="faq-panel-inner">
              <p class="faq-answer">${escapeHtml(item.a)}</p>
            </div>
          </div>
        </div>`;
      })
      .join("");

    list.querySelectorAll(".faq-trigger").forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const wasOpen = state.openFaqIndex === idx;
        state.openFaqIndex = wasOpen ? -1 : idx;
        list.querySelectorAll(".faq-item").forEach((item, itemIdx) => {
          const openNow = itemIdx === state.openFaqIndex;
          item.classList.toggle("is-open", openNow);
          const trigger = item.querySelector(".faq-trigger");
          if (trigger) trigger.setAttribute("aria-expanded", String(openNow));
        });
      });
    });
  }

  function renderServiceAreas() {
    const wrap = document.getElementById("serviceAreasTags");
    if (!wrap || !CONFIG.serviceAreas) return;
    const isHi = state.lang === "hi";
    wrap.innerHTML = CONFIG.serviceAreas
      .map((area) => `<span class="area-tag">${escapeHtml(isHi ? area.hi : area.en)}</span>`)
      .join("");
  }

  /* ---------------- Shared GPS Helper ---------------- */
  function requestGPSLocation() {
    if (!navigator.geolocation) {
      state.gpsState = "unsupported";
      state.gpsLink = "";
      syncAllLocationUIs();
      return;
    }

    state.gpsState = "fetching";
    syncAllLocationUIs();

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        state.gpsLink = `https://www.google.com/maps?q=${lat},${lng}`;
        state.gpsState = "ok";
        syncAllLocationUIs();
      },
      () => {
        state.gpsState = "denied";
        state.gpsLink = "";
        syncAllLocationUIs();
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 300000 }
    );
  }

  function clearGPSLocation() {
    state.gpsLink = "";
    state.gpsState = "idle";
    syncAllLocationUIs();
  }

  function updateOneLocationUI(btn, labelEl, clearBtn, statusEl) {
    if (!btn || !labelEl || !clearBtn || !statusEl) return;
    if (state.gpsState === "ok" && state.gpsLink) {
      btn.classList.add("attached");
      labelEl.textContent = t("modal.locationAttachedBtn") || "Location Attached";
      clearBtn.hidden = false;
      statusEl.textContent = t("modal.locationHintOk") || "";
    } else if (state.gpsState === "fetching") {
      btn.classList.remove("attached");
      labelEl.textContent = t("modal.locationHintFetching") || "Getting location…";
      clearBtn.hidden = true;
      statusEl.textContent = t("modal.locationHintFetching") || "";
    } else if (state.gpsState === "denied") {
      btn.classList.remove("attached");
      labelEl.textContent = t("modal.locationBtn") || "Attach My Location";
      clearBtn.hidden = true;
      statusEl.textContent = t("modal.locationHintDenied") || "";
    } else if (state.gpsState === "unsupported") {
      btn.classList.remove("attached");
      labelEl.textContent = t("modal.locationBtn") || "Attach My Location";
      clearBtn.hidden = true;
      statusEl.textContent = t("modal.locationHintUnsupported") || "";
    } else {
      btn.classList.remove("attached");
      labelEl.textContent = t("modal.locationBtn") || "Attach My Location";
      clearBtn.hidden = true;
      statusEl.textContent = t("modal.locationHintIdle") || "";
    }
  }

  function syncAllLocationUIs() {
    updateOneLocationUI(locationBtn, locationBtnLabel, locationClearBtn, locationStatus);
    updateOneLocationUI(orderLocationBtn, orderLocationBtnLabel, orderLocationClearBtn, orderLocationStatus);
    if (state.activeProduct) syncWhatsAppLinkAndPreview();
    syncOrderWhatsAppAndPreview();
  }

  /* ---------------- Single-Product Quick Enquiry Modal ---------------- */
  const modal = document.getElementById("productModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalThumbWrap = document.getElementById("modalThumbWrap");
  const modalBrandChip = document.getElementById("modalBrandChip");
  const modalTitle = document.getElementById("productModalTitle");
  const modalSegmentLabel = document.getElementById("modalSegmentLabel");
  const modalDescription = document.getElementById("productModalDescription");
  const modalPackPills = document.getElementById("modalPackPills");
  const modalAddToListBtn = document.getElementById("modalAddToListBtn");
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
        ? (isHi ? "बोरे" : "Bags")
        : (isHi ? "क्रेट/केस" : "Crates");
    qtyUnitBadge.textContent = pack ? (isHi ? pack.unitHi : pack.unitEn) : fallbackUnit;
    approxQtyInput.placeholder = t("modal.qtyPlaceholderPrefix") || "e.g. 10";
  }

  function syncModalAddBtn() {
    if (!modalAddToListBtn || !state.activeProduct) return;
    const exists = isInOrderList(state.activeProduct.id);
    modalAddToListBtn.textContent = exists ? t("modal.updateListBtn") : t("modal.addToListBtn");
    modalAddToListBtn.classList.toggle("brand-solid", exists);
    modalAddToListBtn.classList.toggle("light", !exists);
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
    if (pack) lines.push(`${t("modal.waPackSize")}: ${pack.label}`);
    if (qtyRaw) {
      const hasLetters = /[a-zA-Z\u0900-\u097F]/.test(qtyRaw);
      lines.push(`${t("modal.waQuantity")}: ${hasLetters ? qtyRaw : `${qtyRaw} ${unit}`}`);
    }
    lines.push(`${t("modal.waName")}: ${name || t("modal.defaultCustomer")}`);
    if (shop) lines.push(`${t("modal.waShop")}: ${shop}`);
    if (state.gpsLink) lines.push(`${t("modal.waLocation")}: ${state.gpsLink}`);
    lines.push("", t("modal.waClosing"));
    return lines.join("\n");
  }

  function syncWhatsAppLinkAndPreview() {
    const msg = buildWhatsAppMessage();
    msgPreviewText.textContent = msg;
    const phone = CONFIG.whatsappNumber || "919557495828";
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
    syncModalAddBtn();
    updateOneLocationUI(locationBtn, locationBtnLabel, locationClearBtn, locationStatus);
    syncWhatsAppLinkAndPreview();
  }

  function openProductModal(product, triggerEl) {
    state.activeProduct = product;
    const existing = state.orderList.find((x) => x.productId === product.id);
    state.selectedPackIndex = existing ? existing.packIndex : 0;
    state.lastTriggerEl = triggerEl || null;

    const savedName = loadStorage("tanyaCustomerName");
    const savedShop = loadStorage("tanyaShopName");
    if (savedName) customerNameInput.value = savedName;
    if (savedShop) shopNameInput.value = savedShop;
    approxQtyInput.value = existing ? String(existing.qty) : "";

    populateModalContent();

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closeProductModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = orderDrawer.classList.contains("open") ? "hidden" : "";
    if (state.lastTriggerEl && typeof state.lastTriggerEl.focus === "function") {
      state.lastTriggerEl.focus();
    }
  }

  modalAddToListBtn.addEventListener("click", () => {
    const p = state.activeProduct;
    if (!p) return;
    const isHi = state.lang === "hi";
    const packIdx = state.selectedPackIndex >= 0 ? state.selectedPackIndex : 0;
    const qtyVal = Math.max(1, parseInt(approxQtyInput.value.replace(/\D/g, ""), 10) || 1);
    const existing = state.orderList.find((x) => x.productId === p.id);
    if (existing) {
      existing.packIndex = packIdx;
      existing.qty = qtyVal;
      showToast((t("toast.updatedInList") || "Updated").replace("{name}", isHi ? p.nameHi : p.name));
    } else {
      state.orderList.push({ productId: p.id, packIndex: packIdx, qty: qtyVal });
      showToast((t("toast.addedToList") || "Added").replace("{name}", isHi ? p.nameHi : p.name));
    }
    saveOrderList();
    syncModalAddBtn();
    updateCardAddButtons();
    renderOrderFab();
    renderOrderDrawerItems();
  });

  locationBtn.addEventListener("click", requestGPSLocation);
  locationClearBtn.addEventListener("click", clearGPSLocation);

  /* ---------------- Multi-Product Wholesale Order List Drawer ---------------- */
  const orderFab = document.getElementById("orderFab");
  const orderFabCount = document.getElementById("orderFabCount");
  const orderFabLabel = document.getElementById("orderFabLabel");
  const orderDrawer = document.getElementById("orderDrawer");
  const orderDrawerClose = document.getElementById("orderDrawerClose");
  const orderItemsList = document.getElementById("orderItemsList");
  const orderBuyerFields = document.getElementById("orderBuyerFields");
  const orderDrawerFooter = document.getElementById("orderDrawerFooter");
  const orderNameInput = document.getElementById("orderNameInput");
  const orderShopInput = document.getElementById("orderShopInput");
  const orderLocationBtn = document.getElementById("orderLocationBtn");
  const orderLocationBtnLabel = document.getElementById("orderLocationBtnLabel");
  const orderLocationClearBtn = document.getElementById("orderLocationClearBtn");
  const orderLocationStatus = document.getElementById("orderLocationStatus");
  const orderPreviewText = document.getElementById("orderPreviewText");
  const orderClearBtn = document.getElementById("orderClearBtn");
  const orderWhatsApp = document.getElementById("orderWhatsApp");

  function toggleOrderItemQuick(productId) {
    const p = getProductById(productId);
    if (!p) return;
    const isHi = state.lang === "hi";
    const name = isHi ? p.nameHi : p.name;
    const idx = state.orderList.findIndex((x) => x.productId === productId);
    if (idx >= 0) {
      state.orderList.splice(idx, 1);
      showToast((t("toast.removedFromList") || "Removed").replace("{name}", name));
    } else {
      state.orderList.push({ productId, packIndex: 0, qty: 1 });
      showToast((t("toast.addedToList") || "Added").replace("{name}", name));
    }
    saveOrderList();
    updateCardAddButtons();
    renderOrderFab();
    renderOrderDrawerItems();
  }

  function renderOrderFab() {
    if (!orderFab) return;
    const count = state.orderList.length;
    orderFabCount.textContent = String(count);
    const label =
      count === 1
        ? t("orderList.fabSingle") || "1 Item in Order List"
        : (t("orderList.fabMulti") || "{count} Items in Order List").replace("{count}", String(count));
    orderFabLabel.textContent = label;

    if (count > 0) {
      orderFab.hidden = false;
      document.body.classList.add("has-order-fab");
      requestAnimationFrame(() => orderFab.classList.add("is-visible"));
    } else {
      orderFab.classList.remove("is-visible");
      document.body.classList.remove("has-order-fab");
      setTimeout(() => {
        if (state.orderList.length === 0) orderFab.hidden = true;
      }, 240);
    }
  }

  function formatUnit(pk, qty, isHi) {
    if (!pk) return "";
    if (isHi) return pk.unitHi;
    const n = Number(qty);
    if (n === 1 && pk.unitEn.endsWith("s")) return pk.unitEn.slice(0, -1);
    return pk.unitEn;
  }

  function buildOrderListMessage() {
    if (state.orderList.length === 0) return "";
    const isHi = state.lang === "hi";
    const lines = [t("orderList.waGreeting"), t("orderList.waIntro"), ""];

    state.orderList.forEach((entry, idx) => {
      const p = getProductById(entry.productId);
      if (!p) return;
      const pk = (p.packSizes || [])[entry.packIndex] || (p.packSizes || [])[0];
      const unit = formatUnit(pk, entry.qty, isHi);
      const nameStr = isHi && p.nameHi !== p.name ? `${p.name} (${p.nameHi})` : p.name;
      const packStr = pk ? pk.label : "";
      lines.push(`${idx + 1}. ${nameStr}${packStr ? ` — ${packStr}` : ""} × ${entry.qty}${unit ? ` ${unit}` : ""}`);
    });

    const name = orderNameInput.value.trim();
    const shop = orderShopInput.value.trim();
    lines.push("", `${t("orderList.waName")}: ${name || t("modal.defaultCustomer")}`);
    if (shop) lines.push(`${t("orderList.waShop")}: ${shop}`);
    if (state.gpsLink) lines.push(`${t("orderList.waLocation")}: ${state.gpsLink}`);
    lines.push("", t("orderList.waClosing"));
    return lines.join("\n");
  }

  function syncOrderWhatsAppAndPreview() {
    const msg = buildOrderListMessage();
    if (orderPreviewText) orderPreviewText.textContent = msg;
    const phone = CONFIG.whatsappNumber || "919557495828";
    if (orderWhatsApp) {
      orderWhatsApp.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg || "Hello Tanya Agency")}`;
    }
  }

  function renderOrderDrawerItems() {
    if (!orderItemsList) return;
    const isHi = state.lang === "hi";

    if (state.orderList.length === 0) {
      orderItemsList.innerHTML = `
        <div class="order-empty-state">
          <h3>${escapeHtml(t("orderList.emptyTitle") || "Your order list is empty")}</h3>
          <p>${escapeHtml(t("orderList.emptySub") || "")}</p>
        </div>`;
      if (orderBuyerFields) orderBuyerFields.hidden = true;
      if (orderDrawerFooter) orderDrawerFooter.hidden = true;
      syncOrderWhatsAppAndPreview();
      return;
    }

    if (orderBuyerFields) orderBuyerFields.hidden = false;
    if (orderDrawerFooter) orderDrawerFooter.hidden = false;

    orderItemsList.innerHTML = "";
    state.orderList.forEach((entry, idx) => {
      const p = getProductById(entry.productId);
      if (!p) return;
      const pk = (p.packSizes || [])[entry.packIndex] || (p.packSizes || [])[0];
      const unitText = formatUnit(pk, entry.qty, isHi);
      const displayName = isHi ? p.nameHi : p.name;
      const brandLabel = isHi ? p.brandLabelHi : p.brandLabelEn;

      const optionsHtml = (p.packSizes || [])
        .map(
          (pack, pIdx) =>
            `<option value="${pIdx}"${pIdx === entry.packIndex ? " selected" : ""}>${escapeHtml(isHi ? pack.labelHi : pack.label)}</option>`
        )
        .join("");

      const row = document.createElement("div");
      row.className = "order-item-row";
      row.innerHTML = `
        <div class="order-item-thumb">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">
        </div>
        <div>
          <div class="order-item-top">
            <div>
              <span class="brand-chip ${escapeHtml(p.category)}">${escapeHtml(brandLabel)}</span>
              <h3 class="order-item-title">${escapeHtml(displayName)}</h3>
            </div>
            <button type="button" class="order-remove-btn" aria-label="${escapeHtml(t("orderList.removeAria") || "Remove item")}">×</button>
          </div>
          <div class="order-item-controls">
            <select class="order-pack-select" aria-label="${escapeHtml(t("orderList.packLabel") || "Pack")}">${optionsHtml}</select>
            <div class="qty-stepper">
              <button type="button" class="qty-step-btn" data-step="-1" aria-label="${escapeHtml(t("orderList.qtyDecreaseAria") || "Decrease quantity")}">−</button>
              <input type="text" inputmode="numeric" class="qty-step-input" value="${entry.qty}" aria-label="${escapeHtml(t("orderList.qtyLabel") || "Qty")}">
              <button type="button" class="qty-step-btn" data-step="1" aria-label="${escapeHtml(t("orderList.qtyIncreaseAria") || "Increase quantity")}">+</button>
            </div>
            <span class="order-unit-tag">${escapeHtml(unitText)}</span>
          </div>
        </div>
      `;

      const img = row.querySelector("img");
      img.addEventListener("error", () => {
        const wrap = row.querySelector(".order-item-thumb");
        if (wrap) {
          wrap.innerHTML = "";
          wrap.appendChild(createFallbackTile(p.fallbackTag, p.accent));
        }
      });

      row.querySelector(".order-remove-btn").addEventListener("click", () => {
        state.orderList.splice(idx, 1);
        saveOrderList();
        updateCardAddButtons();
        renderOrderFab();
        renderOrderDrawerItems();
        showToast((t("toast.removedFromList") || "Removed").replace("{name}", displayName));
      });

      row.querySelector(".order-pack-select").addEventListener("change", (e) => {
        entry.packIndex = parseInt(e.target.value, 10) || 0;
        const nextPk = (p.packSizes || [])[entry.packIndex];
        row.querySelector(".order-unit-tag").textContent = formatUnit(nextPk, entry.qty, isHi);
        saveOrderList();
        syncOrderWhatsAppAndPreview();
      });

      const qtyInput = row.querySelector(".qty-step-input");
      row.querySelectorAll(".qty-step-btn").forEach((sBtn) => {
        sBtn.addEventListener("click", () => {
          const delta = parseInt(sBtn.dataset.step, 10);
          entry.qty = Math.max(1, (parseInt(entry.qty, 10) || 1) + delta);
          qtyInput.value = String(entry.qty);
          row.querySelector(".order-unit-tag").textContent = formatUnit((p.packSizes || [])[entry.packIndex], entry.qty, isHi);
          saveOrderList();
          syncOrderWhatsAppAndPreview();
        });
      });

      qtyInput.addEventListener("input", () => {
        const clean = parseInt(qtyInput.value.replace(/\D/g, ""), 10);
        entry.qty = Math.max(1, clean || 1);
        row.querySelector(".order-unit-tag").textContent = formatUnit((p.packSizes || [])[entry.packIndex], entry.qty, isHi);
        saveOrderList();
        syncOrderWhatsAppAndPreview();
      });

      qtyInput.addEventListener("blur", () => {
        qtyInput.value = String(entry.qty);
      });

      orderItemsList.appendChild(row);
    });

    syncOrderWhatsAppAndPreview();
  }

  function openOrderDrawer() {
    state.lastDrawerTriggerEl = document.activeElement;
    const savedName = loadStorage("tanyaCustomerName");
    const savedShop = loadStorage("tanyaShopName");
    if (savedName) orderNameInput.value = savedName;
    if (savedShop) orderShopInput.value = savedShop;

    renderOrderDrawerItems();
    updateOneLocationUI(orderLocationBtn, orderLocationBtnLabel, orderLocationClearBtn, orderLocationStatus);
    orderDrawer.classList.add("open");
    orderDrawer.setAttribute("aria-hidden", "false");
    orderFab.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    orderDrawerClose.focus();
  }

  function closeOrderDrawer() {
    orderDrawer.classList.remove("open");
    orderDrawer.setAttribute("aria-hidden", "true");
    orderFab.setAttribute("aria-expanded", "false");
    document.body.style.overflow = modal.classList.contains("open") ? "hidden" : "";
    if (state.lastDrawerTriggerEl && typeof state.lastDrawerTriggerEl.focus === "function") {
      state.lastDrawerTriggerEl.focus();
    }
  }

  orderFab.addEventListener("click", openOrderDrawer);
  orderDrawerClose.addEventListener("click", closeOrderDrawer);
  orderDrawer.addEventListener("click", (e) => {
    if (e.target === orderDrawer) closeOrderDrawer();
  });
  orderLocationBtn.addEventListener("click", requestGPSLocation);
  orderLocationClearBtn.addEventListener("click", clearGPSLocation);

  orderClearBtn.addEventListener("click", () => {
    state.orderList = [];
    saveOrderList();
    updateCardAddButtons();
    renderOrderFab();
    renderOrderDrawerItems();
    showToast(t("toast.listCleared") || "Order List cleared");
  });

  // Sync shared customer/shop inputs across modal & drawer
  [
    [customerNameInput, "tanyaCustomerName"],
    [shopNameInput, "tanyaShopName"],
    [orderNameInput, "tanyaCustomerName"],
    [orderShopInput, "tanyaShopName"],
  ].forEach(([input, key]) => {
    if (!input) return;
    input.addEventListener("input", () => {
      const val = input.value;
      saveStorage(key, val.trim());
      if (key === "tanyaCustomerName") {
        if (input !== customerNameInput) customerNameInput.value = val;
        if (input !== orderNameInput) orderNameInput.value = val;
      } else {
        if (input !== shopNameInput) shopNameInput.value = val;
        if (input !== orderShopInput) orderShopInput.value = val;
      }
      syncWhatsAppLinkAndPreview();
      syncOrderWhatsAppAndPreview();
    });
  });

  approxQtyInput.addEventListener("input", syncWhatsAppLinkAndPreview);

  whatsappLink.addEventListener("click", () => {
    saveStorage("tanyaCustomerName", customerNameInput.value.trim());
    saveStorage("tanyaShopName", shopNameInput.value.trim());
    syncWhatsAppLinkAndPreview();
  });

  orderWhatsApp.addEventListener("click", () => {
    saveStorage("tanyaCustomerName", orderNameInput.value.trim());
    saveStorage("tanyaShopName", orderShopInput.value.trim());
    syncOrderWhatsAppAndPreview();
  });

  modalCloseBtn.addEventListener("click", closeProductModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeProductModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modal.classList.contains("open")) closeProductModal();
    else if (orderDrawer.classList.contains("open")) closeOrderDrawer();
  });

  /* ---------------- Copy Buttons & Save Contact (.vcf vCard) ---------------- */
  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(successMsg);
    } catch {
      showToast(t("toast.copyFailed") || "Could not copy.");
    }
  }

  const copyPhoneBtn = document.getElementById("copyPhoneBtn");
  const copyAddressBtn = document.getElementById("copyAddressBtn");
  const saveContactBtn = document.getElementById("saveContactBtn");

  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener("click", () => {
      copyText(CONFIG.phoneDisplay || "9557495828", t("toast.phoneCopied") || "Phone number copied!");
    });
  }
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", () => {
      const addr =
        CONFIG.address
          ? (state.lang === "hi" ? CONFIG.address.fullHi : CONFIG.address.fullEn)
          : "Amanpur Road, near PR Inter College, Sidhpura, Kasganj, UP - 207246";
      copyText(addr, t("toast.addressCopied") || "Address copied!");
    });
  }
  if (saveContactBtn) {
    saveContactBtn.addEventListener("click", () => {
      const addr = CONFIG.address || {};
      const vcard = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        "N:Agency;Tanya;;;",
        "FN:Tanya Agency",
        "ORG:Tanya Agency",
        "TITLE:Wholesale Distributor - Coca-Cola, Red Bull & Trimurti",
        "TEL;TYPE=WORK,VOICE,CELL:+919557495828",
        `ADR;TYPE=WORK:;;${addr.street || "Amanpur Road, near PR Inter College"};${addr.locality || "Sidhpura"};${addr.region || "Uttar Pradesh"};${addr.postalCode || "207246"};India`,
        `URL:${CONFIG.siteUrl || "https://tanya-agency-website.vercel.app/"}`,
        "NOTE:Wholesale Distribution (Coca-Cola, Red Bull & Trimurti). Open Monday-Sunday, 8:00 AM - 8:00 PM.",
        "END:VCARD",
      ].join("\r\n");

      const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Tanya-Agency-Sidhpura.vcf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(t("toast.contactSaved") || "Contact saved (Tanya-Agency-Sidhpura.vcf)");
    });
  }

  /* ---------------- Language Switcher ---------------- */
  function setLanguage(lang) {
    state.lang = lang === "hi" ? "hi" : "en";
    saveStorage("tanyaLang", state.lang);
    applyStaticTranslations();
    renderFestiveTheme();
    renderAnnouncement();
    updateLiveStatus();
    renderTrustStrip();
    renderBrands();
    renderFilterTabs(true);
    renderCatalog(false);
    renderWarehouse();
    renderFaq();
    renderServiceAreas();
    renderOrderFab();
    renderOrderDrawerItems();
    if (state.activeProduct) populateModalContent();
    syncAllLocationUIs();
    // Re-position sliding indicator once Devanagari fonts settle
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => positionFilterIndicator(true));
    }
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });

  /* ---------------- 60fps Scroll Progress, Reveal & Stat Counters ---------------- */
  function initEffects() {
    const header = document.getElementById("siteHeader");
    const progress = document.getElementById("scrollProgress");
    let ticking = false;

    const updateScrollUI = () => {
      ticking = false;
      const y = window.scrollY || 0;
      if (header) header.classList.toggle("scrolled", y > 28);
      if (progress) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, y / max));
        progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollUI);
      }
    };
    updateScrollUI();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => {
      positionFilterIndicator(true);
      onScroll();
    }, { passive: true });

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
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    // Animate 25 & 6 only — never count up 4-digit calendar year 2026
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
          const duration = 900;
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
      { threshold: 0.6 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  }

  /* ---------------- Boot ---------------- */
  bindJumpFilters(document);
  setLanguage(state.lang);
  initEffects();
  setInterval(updateLiveStatus, 60000);
})();
