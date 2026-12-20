import {
  PRODUCTS,
  SIZE_GUIDE,
  SERIES_PACKS,
  WORKSHOPS,
  SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  VOLUME_DISCOUNTS,
} from "./data/products.js";

function getVolumeDiscount(totalUnits) {
  for (const tier of VOLUME_DISCOUNTS) {
    if (totalUnits >= tier.minQty) return tier;
  }
  return null;
}

function getNextVolumeTier(totalUnits) {
  const asc = [...VOLUME_DISCOUNTS].reverse();
  return asc.find((t) => t.minQty > totalUnits) || null;
}

const state = {
  lineFilter: "all",
  shapeFilter: "all",
  sortBy: "featured",
  activeSizeTab: "cuadrada",
  cart: JSON.parse(localStorage.getItem("maison_reverie_cart") || "[]"),
  modalProduct: null,
  modalQty: 1,
};

const formatPrice = (num) => `${num.toFixed(2).replace(".", ",")} €`;

function getProductBasePrice(product) {
  if (product.isPack && product.customVariants) {
    return Math.min(...product.customVariants.map((v) => v.price));
  }
  const shapeGroup = SIZE_GUIDE[product.shape];
  const prices = product.availableSizes
    .map((id) => shapeGroup.sizes.find((s) => s.id === id))
    .filter(Boolean)
    .map((s) => s.price);
  return prices.length ? Math.min(...prices) : 19.5;
}

function getSizeObj(shape, sizeId) {
  return SIZE_GUIDE[shape]?.sizes.find((s) => s.id === sizeId);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2800);
}

// =========================================================================
// 1. RENDER CATALOG
// =========================================================================
function renderCatalog() {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("resultsCount");

  let filtered = PRODUCTS.filter((p) => {
    const matchLine = state.lineFilter === "all" || p.line === state.lineFilter;
    const matchShape = state.shapeFilter === "all" || p.shape === state.shapeFilter;
    return matchLine && matchShape;
  });

  if (state.sortBy === "price-asc") {
    filtered.sort((a, b) => getProductBasePrice(a) - getProductBasePrice(b));
  } else if (state.sortBy === "price-desc") {
    filtered.sort((a, b) => getProductBasePrice(b) - getProductBasePrice(a));
  } else {
    filtered.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "pieza" : "piezas"}`;

  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 48px 0; color: var(--ink-secondary);">
      No hay piezas que coincidan con esta combinación de filtros. Prueba a seleccionar "Todos".
    </div>`;
    return;
  }

  const shapeSingular = {
    cuadrada: "Cuadrada",
    rectangular: "Rectangular",
    redonda: "Redonda",
  };

  grid.innerHTML = filtered
    .map((p) => {
      const basePrice = getProductBasePrice(p);
      const badgeClass =
        p.line === "serie" && p.isPack
          ? "badge-pack"
          : p.line === "evento"
          ? "badge-event"
          : "";
      const shapeText = p.isPack
        ? "Set combinable · -15%"
        : `${shapeSingular[p.shape]} · ${p.availableSizes.length} ${
            p.availableSizes.length === 1 ? "medida" : "medidas"
          }`;

      const priceHtml = p.isPack
        ? `<span class="old-price">${formatPrice(p.originalPackPrice)}</span><span class="sale-price">Desde ${formatPrice(basePrice)}</span>`
        : p.availableSizes.length > 1
        ? `Desde ${formatPrice(basePrice)}`
        : formatPrice(basePrice);

      const mainCoverClass = p.image.endsWith(".jpg") ? "is-photo-cover" : "";
      const hoverCoverClass = p.hoverImage && p.hoverImage.endsWith(".jpg") ? "is-photo-cover" : "";

      return `
        <article class="product-card" data-product-id="${p.id}">
          <div class="product-media" data-open-modal="${p.id}">
            <span class="product-badge ${badgeClass}">${p.badge}</span>
            <img src="${p.image}" alt="${p.name}" class="img-main ${mainCoverClass}" loading="lazy" />
            ${
              p.hoverImage
                ? `<img src="${p.hoverImage}" alt="${p.name} vista alternativa" class="img-hover ${hoverCoverClass}" loading="lazy" />`
                : ""
            }
            <button type="button" class="product-quick-btn" data-open-modal="${p.id}">
              ${p.isPack ? "Elegir pack" : p.personalizable ? "Personalizar inicial" : "Elegir medida"}
            </button>
          </div>
          <div class="product-info">
            <span class="product-shape-meta">${shapeText}</span>
            <h3 class="product-title" data-open-modal="${p.id}">${p.name}</h3>
            <div class="product-price">${priceHtml}</div>
          </div>
        </article>
      `;
    })
    .join("");
}

// =========================================================================
// 2. RENDER SERIES PACKS
// =========================================================================
function renderPacks() {
  const grid = document.getElementById("packsGrid");
  grid.innerHTML = SERIES_PACKS.map(
    (pack) => `
    <article class="pack-card">
      <div class="pack-card-media">
        <span class="product-badge badge-pack">Ahorra ${pack.discount}</span>
        <img src="${pack.image}" alt="${pack.name}" loading="lazy" style="object-fit: contain; padding: 14px;" />
      </div>
      <div class="pack-card-body">
        <span class="pack-tag">${pack.tag}</span>
        <h3>${pack.name}</h3>
        <p>${pack.subtitle}</p>
        <div class="pack-card-footer">
          <div class="pack-pricing">
            <span class="old">${formatPrice(pack.originalPrice)}</span>
            <span class="now">${formatPrice(pack.price)}</span>
          </div>
          <button type="button" class="btn btn-pine" style="padding: 10px 18px;" data-add-pack="${pack.id}">
            Añadir pack
          </button>
        </div>
      </div>
    </article>
  `
  ).join("");
}

// =========================================================================
// 3. RENDER WORKSHOPS (TALLERES)
// =========================================================================
function renderWorkshops() {
  const datesList = document.getElementById("workshopDatesList");
  datesList.innerHTML = WORKSHOPS.upcomingDates
    .map(
      (d) => `
      <div class="workshop-date-row">
        <div class="workshop-date-main">
          <strong>${d.date}</strong>
          <span>${d.time} · ${d.location}</span>
        </div>
        <span class="workshop-spots">${d.spots} plazas</span>
      </div>
    `
    )
    .join("");

  const modGrid = document.getElementById("workshopModalitiesGrid");
  modGrid.innerHTML = WORKSHOPS.modalities
    .map(
      (m) => `
      <article class="modality-card">
        <span class="eyebrow">${m.eyebrow}</span>
        <h3>${m.title}</h3>
        <p>${m.desc}</p>
        <div class="modality-footer">
          <div class="modality-price">${m.price ? formatPrice(m.price) : "A medida"}</div>
          <button type="button" class="btn ${m.action === "cart" ? "btn-primary" : "btn-outline"} btn-full" style="padding: 11px 14px;" data-modality-id="${m.id}">
            ${m.cta}
          </button>
        </div>
      </article>
    `
    )
    .join("");

  const select = document.getElementById("workshopDateSelect");
  select.innerHTML = WORKSHOPS.upcomingDates
    .map((d) => `<option value="${d.id}">${d.date} (${d.time}) — ${d.spots} plazas libres</option>`)
    .join("");
}

function openWorkshopModal(isPrivate = false) {
  const title = document.getElementById("workshopModalTitle");
  const subtitle = document.getElementById("workshopModalSubtitle");
  const dateField = document.getElementById("workshopDateField");
  const confirmBtn = document.getElementById("confirmWorkshopBtn");

  if (isPrivate) {
    title.textContent = "Talleres Privados y Empresas";
    subtitle.textContent = "Cuéntanos cuántas personas seréis y organizaremos una sesión a medida en el atelier o en vuestra oficina.";
    dateField.style.display = "none";
    confirmBtn.textContent = "Enviar solicitud de grupo";
    confirmBtn.dataset.mode = "private";
  } else {
    title.textContent = "Reserva tu plaza en el Taller";
    subtitle.textContent = "Selecciona la fecha que mejor encaje contigo. Incluye todos los materiales, 2 piezas de cristal y merienda artesanal.";
    dateField.style.display = "block";
    confirmBtn.textContent = "Añadir reserva a la cesta";
    confirmBtn.dataset.mode = "booking";
  }

  openOverlay();
  document.getElementById("workshopModal").classList.add("open");
}

// =========================================================================
// 4. RENDER VISUAL SIZE GUIDE
// =========================================================================
function renderSizeGuide() {
  const stage = document.getElementById("sizeStage");
  const group = SIZE_GUIDE[state.activeSizeTab];
  const isRound = state.activeSizeTab === "redonda";
  const pxPerCm = 4.6;

  const itemsHtml = group.sizes
    .map((s) => {
      const boxW = Math.round(s.w * pxPerCm);
      const boxH = Math.round(s.h * pxPerCm);
      return `
        <div class="size-visual-item">
          <div class="size-shape-box ${isRound ? "is-round" : ""} ${!s.available ? "is-soon" : ""}"
               style="width: ${boxW}px; height: ${boxH}px;">
            <span>${s.id}</span>
          </div>
          <div>
            <div class="size-visual-label">${s.label}</div>
            ${
              !s.available
                ? `<span class="size-soon-pill">${s.note}</span>`
                : `<div class="size-visual-price">${formatPrice(s.price)}</div>`
            }
          </div>
          <p class="size-visual-use">${s.use}</p>
        </div>
      `;
    })
    .join("");

  stage.innerHTML = `
    <div style="text-align: center; margin-bottom: 28px;">
      <p style="font-family: var(--font-display); font-size: 1.45rem; font-style: italic; color: var(--ink-secondary);">
        ${group.subtitle}
      </p>
    </div>
    <div class="size-cards-row">${itemsHtml}</div>
    <div class="size-guide-note">
      ${
        isRound
          ? "Nota del atelier: la medida redonda de Ø 12 cm está actualmente en búsqueda de proveedor de cristal y llegará próximamente."
          : "Descuentos automáticos por varias unidades: 5+ uds (-5%) · 10+ uds (-7,5%) · 25+ uds (-10%) · 50+ uds (-15%) · 90+ uds (-25%)."
      }
    </div>
  `;
}

// =========================================================================
// 5. PRODUCT DETAIL MODAL (PDP)
// =========================================================================
function openProductModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  state.modalProduct = product;
  state.modalQty = 1;

  document.getElementById("modalEyebrow").textContent = product.lineLabel;
  document.getElementById("modalTitle").textContent = product.name;
  document.getElementById("modalDesc").textContent = product.description;
  document.getElementById("modalCare").textContent = product.care;
  document.getElementById("modalQtyVal").textContent = "1";

  const mainImg = document.getElementById("modalMainImg");
  const thumbs = document.getElementById("modalThumbs");
  let images = product.gallery ? [...product.gallery] : [product.image];
  if (!product.gallery && product.hoverImage) images.push(product.hoverImage);

  mainImg.src = images[0];
  mainImg.alt = product.name;
  mainImg.style.objectFit = images[0].endsWith(".jpg") ? "cover" : "contain";

  thumbs.innerHTML =
    images.length > 1
      ? images
          .map(
            (src, idx) =>
              `<img src="${src}" alt="${product.name} vista ${idx + 1}" class="modal-thumb ${
                idx === 0 ? "active" : ""
              }" data-thumb-src="${src}" style="object-fit: ${src.endsWith(".jpg") ? "cover" : "contain"}; background: var(--bg-studio);" />`
          )
          .join("")
      : "";

  const select = document.getElementById("modalSizeSelect");
  const labelEl = document.getElementById("modalSizeLabel");
  if (product.isPack && product.customVariants) {
    labelEl.textContent = "Selecciona la composición del pack";
    select.innerHTML = product.customVariants
      .map(
        (v) =>
          `<option value="${v.id}" data-price="${v.price}">${v.label} — ${formatPrice(v.price)}</option>`
      )
      .join("");
  } else {
    labelEl.textContent = `Selecciona la medida (${SIZE_GUIDE[product.shape].label})`;
    select.innerHTML = product.availableSizes
      .map((sizeId) => {
        const sObj = getSizeObj(product.shape, sizeId);
        const selected = sizeId === product.defaultSize ? "selected" : "";
        return `<option value="${sizeId}" data-price="${sObj.price}" ${selected}>${sObj.label} — ${formatPrice(
          sObj.price
        )}</option>`;
      })
      .join("");
  }

  const initialGroup = document.getElementById("modalInitialGroup");
  initialGroup.style.display = product.personalizable ? "block" : "none";
  if (product.personalizable) {
    const currentPreview = document.getElementById("monogramInput")?.value || "M";
    document.getElementById("modalInitialInput").value = currentPreview.toUpperCase();
  }

  updateModalPrice();
  openOverlay();
  document.getElementById("productModal").classList.add("open");
}

function updateModalPrice() {
  const select = document.getElementById("modalSizeSelect");
  const opt = select.options[select.selectedIndex];
  const unitPrice = parseFloat(opt.dataset.price || "0");
  const tier = getVolumeDiscount(state.modalQty);
  const effectivePrice = tier ? unitPrice * (1 - tier.pct / 100) : unitPrice;

  const priceEl = document.getElementById("modalPrice");
  if (tier) {
    priceEl.innerHTML = `<span style="text-decoration:line-through; color:var(--ink-muted); font-size:0.95rem; margin-right:8px;">${formatPrice(unitPrice)}</span>${formatPrice(effectivePrice)} <span style="font-size:0.78rem; color:var(--accent-pine); font-weight:600;">(-${String(tier.pct).replace(".", ",")}%/ud)</span>`;
  } else {
    priceEl.textContent = formatPrice(unitPrice);
  }

  const volGrid = document.getElementById("modalVolumeGrid");
  if (volGrid) {
    const asc = [...VOLUME_DISCOUNTS].reverse();
    volGrid.innerHTML = asc
      .map(
        (t) =>
          `<span class="volume-tier-pill ${tier && tier.minQty === t.minQty ? "active" : ""}">${t.label}: <strong>-${String(t.pct).replace(".", ",")}%</strong></span>`
      )
      .join("");
  }
}

// =========================================================================
// 6. CART LOGIC & DRAWER
// =========================================================================
function saveCart() {
  localStorage.setItem("maison_reverie_cart", JSON.stringify(state.cart));
  renderCart();
}

function addToCart(item) {
  const key = `${item.id}__${item.variant}__${item.initial || ""}`;
  const existing = state.cart.find((c) => c.key === key);
  if (existing) {
    existing.qty += item.qty;
  } else {
    state.cart.push({ ...item, key });
  }
  saveCart();
  showToast(`Añadido a la cesta: ${item.name}`);
}

function renderCart() {
  const badge = document.getElementById("cartBadge");
  const container = document.getElementById("cartItemsContainer");
  const subtotalEl = document.getElementById("cartSubtotal");
  const summaryLinesEl = document.getElementById("cartSummaryLines");
  const shipText = document.getElementById("shippingText");
  const shipBar = document.getElementById("shippingBarFill");

  const totalItems = state.cart.reduce((acc, i) => acc + i.qty, 0);
  const rawSubtotal = state.cart.reduce((acc, i) => acc + i.price * i.qty, 0);

  // Volume discount applies to total units in cart (5+: 5%, 10+: 7.5%, 25+: 10%, 50+: 15%, 90+: 25%)
  const discountTier = getVolumeDiscount(totalItems);
  const discountAmount = discountTier ? rawSubtotal * (discountTier.pct / 100) : 0;
  const discountedSubtotal = rawSubtotal - discountAmount;

  // Shipping: 10€ standard, FREE for orders strictly above 100€
  const isFreeShipping = discountedSubtotal > FREE_SHIPPING_THRESHOLD;
  const shippingCost = totalItems === 0 ? 0 : isFreeShipping ? 0 : SHIPPING_COST;
  const finalTotal = discountedSubtotal + shippingCost;

  badge.textContent = totalItems;
  subtotalEl.textContent = formatPrice(finalTotal);

  const pct = Math.min(100, (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100);
  shipBar.style.width = `${pct}%`;

  if (totalItems === 0) {
    shipText.innerHTML = `Envío estándar <strong>10,00 €</strong> · ¡Gratis en pedidos superiores a <strong>100,00 €</strong>!`;
    summaryLinesEl.innerHTML = "";
  } else if (isFreeShipping) {
    shipText.innerHTML = `<strong>¡Enhorabuena!</strong> Tu pedido supera los 100 € y tiene envío gratuito.`;
  } else {
    const remaining = Math.max(0.01, FREE_SHIPPING_THRESHOLD + 0.01 - discountedSubtotal);
    shipText.innerHTML = `Te faltan <strong>${formatPrice(remaining)}</strong> para tener envío gratuito (ahora +10,00 €).`;
  }

  if (totalItems > 0) {
    const nextTier = getNextVolumeTier(totalItems);
    const lines = [
      `<div class="cart-summary-line"><span>Subtotal (${totalItems} ${totalItems === 1 ? "ud" : "uds"})</span><span>${formatPrice(rawSubtotal)}</span></div>`,
    ];
    if (discountTier) {
      lines.push(
        `<div class="cart-summary-line is-discount"><span>Descuento volumen (${discountTier.label} · -${String(discountTier.pct).replace(".", ",")}%)</span><span>−${formatPrice(discountAmount)}</span></div>`
      );
    } else if (nextTier) {
      const diff = nextTier.minQty - totalItems;
      lines.push(
        `<div class="cart-summary-line" style="font-size:0.76rem; color:var(--accent-terracotta);"><span>Añade ${diff} ${diff === 1 ? "ud" : "uds"} más para un -${String(nextTier.pct).replace(".", ",")}%</span><span></span></div>`
      );
    }
    lines.push(
      `<div class="cart-summary-line"><span>Gastos de envío</span><span>${isFreeShipping ? `<strong style="color:var(--accent-pine);">Gratis</strong>` : formatPrice(shippingCost)}</span></div>`
    );
    summaryLinesEl.innerHTML = lines.join("");
  }

  if (!state.cart.length) {
    container.innerHTML = `
      <div style="text-align: center; padding: 54px 12px; color: var(--ink-secondary);">
        <p style="font-family: var(--font-display); font-size: 1.4rem; margin-bottom: 10px;">Tu cesta está vacía</p>
        <p style="font-size: 0.88rem;">Descubre nuestras bandejas únicas, packs en serie o reserva un taller creativo.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = state.cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" style="object-fit: ${item.image.endsWith(".png") ? "contain" : "cover"}; padding: ${item.image.endsWith(".png") ? "4px" : "0"};" />
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-meta">
            ${item.variant}${item.initial ? ` · Inicial: <strong>${item.initial}</strong>` : ""}
          </div>
          <div class="cart-item-row">
            <div class="qty-stepper">
              <button type="button" data-cart-dec="${item.key}">−</button>
              <span>${item.qty}</span>
              <button type="button" data-cart-inc="${item.key}">+</button>
            </div>
            <strong>${formatPrice(item.price * item.qty)}</strong>
          </div>
          <button type="button" class="remove-link" style="margin-top: 8px;" data-cart-del="${item.key}">Eliminar</button>
        </div>
      </div>
    `
    )
    .join("");
}

// =========================================================================
// 7. SEARCH DRAWER
// =========================================================================
function renderSearchResults(query) {
  const container = document.getElementById("searchResults");
  const q = query.trim().toLowerCase();
  const matches = q
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q) ||
          p.shape.toLowerCase().includes(q) ||
          p.lineLabel.toLowerCase().includes(q) ||
          (p.availableSizes && p.availableSizes.some((s) => s.includes(q)))
      )
    : PRODUCTS.slice(0, 6);

  if (!matches.length) {
    container.innerHTML = `<p style="color: var(--ink-secondary); font-size: 0.9rem;">No encontramos piezas para "${query}".</p>`;
    return;
  }

  container.innerHTML = matches
    .map(
      (p) => `
      <div class="search-result-item" data-search-open="${p.id}">
        <img src="${p.image}" alt="${p.name}" style="object-fit: ${p.image.endsWith(".png") ? "contain" : "cover"}; background: var(--bg-studio);" />
        <div>
          <div style="font-family: var(--font-display); font-size: 1.15rem; font-weight: 500;">${p.name}</div>
          <div style="font-size: 0.8rem; color: var(--ink-secondary);">Desde ${formatPrice(getProductBasePrice(p))}</div>
        </div>
      </div>
    `
    )
    .join("");
}

// =========================================================================
// 8. OVERLAY & DRAWER HELPERS
// =========================================================================
function openOverlay() {
  document.getElementById("overlay").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeAllOverlays() {
  document.getElementById("overlay").classList.remove("open");
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("searchDrawer").classList.remove("open");
  document.getElementById("productModal").classList.remove("open");
  document.getElementById("workshopModal").classList.remove("open");
  document.body.style.overflow = "";
}

// =========================================================================
// 9. EVENT LISTENERS & INIT
// =========================================================================
function bindEvents() {
  window.addEventListener("scroll", () => {
    document.getElementById("siteHeader").classList.toggle("scrolled", window.scrollY > 20);
  });

  document.querySelectorAll("[data-quick-filter]").forEach((link) => {
    link.addEventListener("click", () => {
      const val = link.dataset.quickFilter;
      state.lineFilter = val;
      document.querySelectorAll("#lineFilters .filter-pill").forEach((b) => {
        b.classList.toggle("active", b.dataset.line === val);
      });
      renderCatalog();
    });
  });

  document.getElementById("lineFilters").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-line]");
    if (!btn) return;
    state.lineFilter = btn.dataset.line;
    document.querySelectorAll("#lineFilters .filter-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderCatalog();
  });

  document.getElementById("shapeFilters").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-shape]");
    if (!btn) return;
    state.shapeFilter = btn.dataset.shape;
    document.querySelectorAll("#shapeFilters .filter-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderCatalog();
  });

  document.getElementById("sortSelect").addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderCatalog();
  });

  document.getElementById("productGrid").addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-open-modal]");
    if (trigger) openProductModal(trigger.dataset.openModal);
  });

  document.getElementById("packsGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add-pack]");
    if (!btn) return;
    const pack = SERIES_PACKS.find((p) => p.id === btn.dataset.addPack);
    if (!pack) return;
    addToCart({
      id: pack.id,
      name: pack.name,
      variant: pack.subtitle,
      price: pack.price,
      image: pack.image,
      qty: 1,
    });
    openOverlay();
    document.getElementById("cartDrawer").classList.add("open");
  });

  // Workshops interactions
  document.getElementById("openWorkshopModalBtn").addEventListener("click", () => openWorkshopModal(false));
  document.getElementById("addGiftCardBtn").addEventListener("click", () => {
    addToCart({
      id: "taller-tarjeta-regalo",
      name: "Tarjeta Regalo — Taller Decoupage",
      variant: "Canjeable durante 6 meses (Presencial u Online)",
      price: 48.00,
      image: "public/images/brand/logo-maison-reverie.png",
      qty: 1,
    });
    openOverlay();
    document.getElementById("cartDrawer").classList.add("open");
  });

  document.getElementById("workshopModalitiesGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-modality-id]");
    if (!btn) return;
    const mod = WORKSHOPS.modalities.find((m) => m.id === btn.dataset.modalityId);
    if (!mod) return;
    if (mod.action === "modal") {
      openWorkshopModal(false);
    } else if (mod.action === "modal-private") {
      openWorkshopModal(true);
    } else if (mod.action === "cart") {
      addToCart({
        id: mod.id,
        name: mod.title,
        variant: mod.eyebrow,
        price: mod.price,
        image: mod.id === "mod-regalo" ? "public/images/brand/logo-maison-reverie.png" : "public/images/brand/taller-proceso.jpg",
        qty: 1,
      });
      openOverlay();
      document.getElementById("cartDrawer").classList.add("open");
    }
  });

  document.getElementById("closeWorkshopModalBtn").addEventListener("click", closeAllOverlays);
  document.getElementById("confirmWorkshopBtn").addEventListener("click", () => {
    const btn = document.getElementById("confirmWorkshopBtn");
    const name = document.getElementById("workshopName").value.trim();
    if (btn.dataset.mode === "private") {
      closeAllOverlays();
      showToast("¡Solicitud recibida! Te contactaremos muy pronto para organizar vuestro taller privado.");
      return;
    }
    const sel = document.getElementById("workshopDateSelect");
    const dateObj = WORKSHOPS.upcomingDates.find((d) => d.id === sel.value);
    const qty = parseInt(document.getElementById("workshopAttendees").value, 10) || 1;
    addToCart({
      id: dateObj.id,
      name: `Taller Presencial · ${dateObj.date}`,
      variant: `${dateObj.time}${name ? ` · ${name}` : ""}`,
      price: dateObj.price,
      image: "public/images/brand/taller-proceso.jpg",
      qty,
    });
    closeAllOverlays();
    openOverlay();
    document.getElementById("cartDrawer").classList.add("open");
  });

  // Size guide tabs
  document.querySelectorAll("[data-size-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.activeSizeTab = tab.dataset.sizeTab;
      document.querySelectorAll("[data-size-tab]").forEach((t) => {
        const isAct = t === tab;
        t.classList.toggle("active", isAct);
        t.setAttribute("aria-selected", String(isAct));
      });
      renderSizeGuide();
    });
  });

  // Live monogram preview
  const monoInput = document.getElementById("monogramInput");
  const monoDisc = document.getElementById("monogramDisc");
  monoInput.addEventListener("input", () => {
    const ch = monoInput.value.replace(/[^a-zA-ZñÑ]/g, "").toUpperCase();
    monoInput.value = ch;
    monoDisc.textContent = ch || "M";
  });

  document.getElementById("openEventProductBtn").addEventListener("click", () => {
    openProductModal("eventos-inicial");
  });

  // Modal controls
  document.getElementById("modalSizeSelect").addEventListener("change", updateModalPrice);
  document.getElementById("modalThumbs").addEventListener("click", (e) => {
    const thumb = e.target.closest("[data-thumb-src]");
    if (!thumb) return;
    const mainImg = document.getElementById("modalMainImg");
    mainImg.src = thumb.dataset.thumbSrc;
    mainImg.style.objectFit = thumb.dataset.thumbSrc.endsWith(".jpg") ? "cover" : "contain";
    document.querySelectorAll(".modal-thumb").forEach((t) => t.classList.remove("active"));
    thumb.classList.add("active");
  });

  document.getElementById("modalQtyMinus").addEventListener("click", () => {
    if (state.modalQty > 1) {
      state.modalQty--;
      document.getElementById("modalQtyVal").textContent = state.modalQty;
      updateModalPrice();
    }
  });
  document.getElementById("modalQtyPlus").addEventListener("click", () => {
    state.modalQty++;
    document.getElementById("modalQtyVal").textContent = state.modalQty;
    updateModalPrice();
  });

  document.getElementById("modalAddToCartBtn").addEventListener("click", () => {
    const p = state.modalProduct;
    if (!p) return;
    const select = document.getElementById("modalSizeSelect");
    const opt = select.options[select.selectedIndex];
    const price = parseFloat(opt.dataset.price);
    const variantLabel = opt.textContent.split(" — ")[0];
    const initial = p.personalizable
      ? (document.getElementById("modalInitialInput").value || "M").toUpperCase()
      : "";

    addToCart({
      id: p.id,
      name: p.name,
      variant: variantLabel,
      initial,
      price,
      image: p.image,
      qty: state.modalQty,
    });
    closeAllOverlays();
    openOverlay();
    document.getElementById("cartDrawer").classList.add("open");
  });

  // Cart drawer controls
  document.getElementById("openCartBtn").addEventListener("click", () => {
    openOverlay();
    document.getElementById("cartDrawer").classList.add("open");
  });
  document.getElementById("closeCartBtn").addEventListener("click", closeAllOverlays);

  document.getElementById("cartItemsContainer").addEventListener("click", (e) => {
    const inc = e.target.closest("[data-cart-inc]");
    const dec = e.target.closest("[data-cart-dec]");
    const del = e.target.closest("[data-cart-del]");

    if (inc) {
      const item = state.cart.find((i) => i.key === inc.dataset.cartInc);
      if (item) item.qty++;
      saveCart();
    } else if (dec) {
      const item = state.cart.find((i) => i.key === dec.dataset.cartDec);
      if (item && item.qty > 1) item.qty--;
      else if (item) state.cart = state.cart.filter((i) => i.key !== item.key);
      saveCart();
    } else if (del) {
      state.cart = state.cart.filter((i) => i.key !== del.dataset.cartDel);
      saveCart();
    }
  });

  document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (!state.cart.length) {
      showToast("Añade primero alguna pieza a tu cesta");
      return;
    }
    state.cart = [];
    saveCart();
    closeAllOverlays();
    showToast("¡Gracias por tu pedido en Maison Rêverie! Te enviaremos la confirmación por email.");
  });

  // Search drawer
  document.getElementById("openSearchBtn").addEventListener("click", () => {
    openOverlay();
    document.getElementById("searchDrawer").classList.add("open");
    renderSearchResults("");
    setTimeout(() => document.getElementById("searchInput").focus(), 180);
  });
  document.getElementById("closeSearchBtn").addEventListener("click", closeAllOverlays);
  document.getElementById("searchInput").addEventListener("input", (e) => {
    renderSearchResults(e.target.value);
  });
  document.getElementById("searchResults").addEventListener("click", (e) => {
    const item = e.target.closest("[data-search-open]");
    if (!item) return;
    closeAllOverlays();
    openProductModal(item.dataset.searchOpen);
  });

  // Close overlays
  document.getElementById("closeModalBtn").addEventListener("click", closeAllOverlays);
  document.getElementById("overlay").addEventListener("click", closeAllOverlays);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllOverlays();
  });

  // Newsletter
  document.getElementById("newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("newsletterEmail").value;
    document.getElementById("newsletterMsg").textContent = `¡Bienvenida/o a Maison Rêverie! Hemos registrado ${email}.`;
    document.getElementById("newsletterEmail").value = "";
  });
}

// Init
renderCatalog();
renderPacks();
renderWorkshops();
renderSizeGuide();
renderCart();
bindEvents();
