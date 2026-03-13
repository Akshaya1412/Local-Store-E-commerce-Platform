const API_BASE = ""; // same origin (backend serves frontend)

function money(n) {
  const num = Number(n) || 0;
  return `$${num.toFixed(2)}`;
}

function placeholderImageDataUrl(title = "Product") {
  const safeTitle = String(title).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="rgba(110,231,255,0.55)"/>
      <stop offset="1" stop-color="rgba(108,99,255,0.55)"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="#0b1220"/>
  <rect x="70" y="70" width="1060" height="660" rx="36" fill="url(#g)" opacity="0.35"/>
  <text x="140" y="390" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="900" font-size="64" fill="rgba(255,255,255,0.92)">${safeTitle}</text>
  <text x="140" y="460" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="700" font-size="24" fill="rgba(255,255,255,0.72)">Image unavailable</text>
</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function setImgWithFallback(imgEl, url, title) {
  if (!imgEl) return;
  imgEl.onerror = () => {
    imgEl.onerror = null;
    imgEl.src = placeholderImageDataUrl(title);
  };
  imgEl.src = url;
}

function toast(title, message, actions = []) {
  const wrap = document.getElementById("toastWrap");
  if (!wrap) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `
    <div class="toast__title">${title}</div>
    <div class="toast__row">
      <div class="muted small">${message || ""}</div>
      <div class="row" style="gap:8px; flex-wrap: wrap"></div>
    </div>
  `;
  const actionsRow = el.querySelector(".row");
  actions.forEach((a) => {
    const b = document.createElement("button");
    b.className = a.primary ? "btn btn--primary" : "btn";
    b.type = "button";
    b.textContent = a.label;
    b.addEventListener("click", () => {
      try {
        a.onClick?.();
      } finally {
        el.remove();
      }
    });
    actionsRow.appendChild(b);
  });
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("cart") || "[]");
  } catch {
    return [];
  }
}

function setCart(items) {
  localStorage.setItem("cart", JSON.stringify(items));
  updateCartBadge();
}

function updateCartBadge() {
  const cart = getCart();
  const count = cart.reduce((sum, it) => sum + (Number(it.qty) || 0), 0);
  document.querySelectorAll("#cartCount").forEach((el) => {
    el.textContent = String(count);
  });
}

function addToCart(product, qty = 1) {
  const cart = getCart();
  const idx = cart.findIndex((x) => x.productId === product._id);
  if (idx >= 0) {
    cart[idx].qty += qty;
  } else {
    cart.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      qty
    });
  }
  setCart(cart);
  toast("Added to cart", `${product.name} × ${qty}`, [
    { label: "View cart", primary: true, onClick: () => (window.location.href = "/cart.html") },
    { label: "Keep shopping", onClick: () => {} }
  ]);
}

async function api(path, options) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  const body = isJson ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = body && body.message ? body.message : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body;
}

// ---------------- Shop page ----------------
async function initShopPage() {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  const searchInput = document.getElementById("searchInput");
  const categorySelect = document.getElementById("categorySelect");
  const sortSelect = document.getElementById("sortSelect");
  const minPriceInput = document.getElementById("minPriceInput");
  const maxPriceInput = document.getElementById("maxPriceInput");
  const inStockOnly = document.getElementById("inStockOnly");
  const emptyEl = document.getElementById("productsEmpty");

  const applyBtn = document.getElementById("applyFiltersBtn");
  const resetBtn = document.getElementById("resetFiltersBtn");

  // Modal elements
  const modalOverlay = document.getElementById("productModalOverlay");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalTitle = document.getElementById("modalTitle");
  const modalMeta = document.getElementById("modalMeta");
  const modalImg = document.getElementById("modalImg");
  const modalStock = document.getElementById("modalStock");
  const modalPrice = document.getElementById("modalPrice");
  const modalDesc = document.getElementById("modalDesc");
  const modalAddBtn = document.getElementById("modalAddBtn");
  const modalQty = document.getElementById("modalQty");
  const modalRating = document.getElementById("modalRating");
  const modalReviews = document.getElementById("modalReviews");
  const modalReviewForm = document.getElementById("modalReviewForm");
  const modalReviewStatus = document.getElementById("modalReviewStatus");

  let productsById = new Map();
  let activeProduct = null;

  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove("isOpen");
    modalOverlay.setAttribute("aria-hidden", "true");
    activeProduct = null;
  }

  function openModal(product) {
    if (!modalOverlay) return;
    activeProduct = product;

    modalTitle.textContent = product.name;
    modalMeta.textContent = `${product.category} • ${product.tags && product.tags.length ? product.tags.join(", ") : "Local favorite"}`;
    modalImg.alt = product.name;
    setImgWithFallback(modalImg, product.imageUrl, product.name);
    modalStock.textContent = product.inStock ? "In stock" : "Out of stock";
    modalPrice.textContent = money(product.price);
    modalDesc.textContent = product.description;
    modalQty.value = "1";
    modalAddBtn.disabled = !product.inStock;
    const reviewCount = (product.reviews || []).length;
    modalRating.textContent = `⭐ ${product.avgRating || 0} (${reviewCount})`;

    modalReviews.innerHTML = "";
    if (reviewCount === 0) {
      const empty = document.createElement("div");
      empty.className = "muted small";
      empty.textContent = "No reviews yet. Be the first to review!";
      modalReviews.appendChild(empty);
    } else {
      (product.reviews || [])
        .slice()
        .reverse()
        .slice(0, 6)
        .forEach((r) => {
          const el = document.createElement("div");
          el.className = "review";
          el.innerHTML = `
            <div class="row" style="justify-content: space-between">
              <div style="font-weight:800">${r.name}</div>
              <div class="pill">⭐ ${r.rating}</div>
            </div>
            <div class="muted small" style="margin-top:6px">${r.comment}</div>
          `;
          modalReviews.appendChild(el);
        });
    }

    modalOverlay.classList.add("isOpen");
    modalOverlay.setAttribute("aria-hidden", "false");
  }

  modalCloseBtn?.addEventListener("click", closeModal);
  modalOverlay?.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  modalAddBtn?.addEventListener("click", () => {
    if (!activeProduct) return;
    const qty = Math.max(1, Number(modalQty.value) || 1);
    addToCart(activeProduct, qty);
  });

  modalReviewForm?.addEventListener("submit", async (evt) => {
    evt.preventDefault();
    if (!activeProduct) return;
    modalReviewStatus.textContent = "Submitting...";
    const fd = new FormData(modalReviewForm);
    const payload = Object.fromEntries(fd.entries());
    payload.rating = Number(payload.rating);
    try {
      const updated = await api(`/api/products/${activeProduct._id}/reviews`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      // Refresh local cache & modal
      productsById.set(updated._id, updated);
      openModal(updated);
      modalReviewForm.reset();
      modalReviewStatus.textContent = "Thanks! Review added.";
      setTimeout(() => (modalReviewStatus.textContent = ""), 1800);
    } catch (e) {
      modalReviewStatus.textContent = e.message;
    }
  });

  async function loadProducts() {
    const params = new URLSearchParams();
    if (searchInput.value.trim()) params.set("search", searchInput.value.trim());
    if (categorySelect.value) params.set("category", categorySelect.value);
    if (sortSelect.value) params.set("sort", sortSelect.value);
    if (minPriceInput.value) params.set("minPrice", minPriceInput.value);
    if (maxPriceInput.value) params.set("maxPrice", maxPriceInput.value);
    if (inStockOnly.checked) params.set("inStock", "true");

    const data = await api(`/api/products?${params.toString()}`);
    const items = data.items || [];
    productsById = new Map(items.map((p) => [p._id, p]));

    // categories from current results (plus any previously loaded options)
    const categories = Array.from(new Set(items.map((p) => p.category).filter(Boolean))).sort();
    const existing = new Set(Array.from(categorySelect.options).map((o) => o.value));
    categories.forEach((c) => {
      if (!existing.has(c)) {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        categorySelect.appendChild(opt);
      }
    });

    grid.innerHTML = "";
    if (items.length === 0) {
      emptyEl.classList.remove("hidden");
      return;
    }
    emptyEl.classList.add("hidden");

    items.forEach((p) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <img class="card__img" alt="${p.name}" />
        <div class="card__body">
          <div class="card__title">
            <div>
              <div style="font-weight:800">${p.name}</div>
              <div class="muted small">${p.category}</div>
            </div>
            <div class="price">${money(p.price)}</div>
          </div>
          <div class="muted small">${p.description}</div>
          <div class="row" style="justify-content: space-between">
            <div class="muted small">⭐ ${p.avgRating || 0} (${(p.reviews || []).length})</div>
            <div class="muted small">${p.inStock ? "In stock" : "Out of stock"}</div>
          </div>
          <div class="row" style="justify-content: space-between">
            <button class="btn btn--primary" ${p.inStock ? "" : "disabled"} data-add="${p._id}">
              Add to cart
            </button>
            <a class="btn" href="/product.html?id=${p._id}" data-link="${p._id}">Details</a>
          </div>
        </div>
      `;
      // Clicking card opens modal; buttons stop propagation
      card.addEventListener("click", () => openModal(p));
      setImgWithFallback(card.querySelector("img"), p.imageUrl, p.name);
      card.querySelector("[data-add]")?.addEventListener("click", (e) => {
        e.stopPropagation();
        addToCart(p, 1);
      });
      card.querySelector("[data-link]")?.addEventListener("click", (e) => {
        e.stopPropagation();
      });

      grid.appendChild(card);
    });
  }

  applyBtn.addEventListener("click", loadProducts);
  resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    categorySelect.value = "";
    sortSelect.value = "name_asc";
    minPriceInput.value = "";
    maxPriceInput.value = "";
    inStockOnly.checked = false;
    loadProducts();
  });

  // Track order
  const trackBtn = document.getElementById("trackBtn");
  const trackInput = document.getElementById("trackInput");
  const trackResult = document.getElementById("trackResult");
  trackBtn?.addEventListener("click", async () => {
    const orderNumber = trackInput.value.trim();
    if (!orderNumber) return;
    trackResult.textContent = "Loading...";
    try {
      const order = await api(`/api/orders/${encodeURIComponent(orderNumber)}`);
      const last = (order.statusHistory || []).slice(-1)[0];
      trackResult.textContent = `Status: ${order.status}${last && last.note ? ` — ${last.note}` : ""}`;
    } catch (e) {
      trackResult.textContent = e.message;
    }
  });

  // Support form
  const supportForm = document.getElementById("supportForm");
  const supportStatus = document.getElementById("supportStatus");
  supportForm?.addEventListener("submit", async (evt) => {
    evt.preventDefault();
    supportStatus.textContent = "Sending...";
    const fd = new FormData(supportForm);
    const payload = Object.fromEntries(fd.entries());
    try {
      await api("/api/support", { method: "POST", body: JSON.stringify(payload) });
      supportStatus.textContent = "Sent. We’ll reply soon.";
      supportForm.reset();
    } catch (e) {
      supportStatus.textContent = e.message;
    }
  });

  await loadProducts();
}

// ---------------- Product details page ----------------
async function initProductPage() {
  const body = document.getElementById("pdBody");
  if (!body) return;

  const nameEl = document.getElementById("pdName");
  const crumb = document.getElementById("pdCrumb");
  const err = document.getElementById("pdError");

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (!id) {
    err.classList.remove("hidden");
    err.textContent = "Missing product id.";
    nameEl.textContent = "Product";
    return;
  }

  try {
    const p = await api(`/api/products/${encodeURIComponent(id)}`);
    nameEl.textContent = p.name;
    crumb.textContent = p.name;

    body.innerHTML = `
      <div>
        <img id="pdImg" class="productPage__img" alt="${p.name}" />
        <div class="row" style="margin-top: 10px; justify-content: space-between; flex-wrap: wrap">
          <span class="pill">${p.inStock ? "In stock" : "Out of stock"}</span>
          <span class="pill">⭐ ${p.avgRating || 0} (${(p.reviews || []).length})</span>
          <span class="price" style="font-size: 22px">${money(p.price)}</span>
        </div>
        <p class="muted" style="margin-top: 10px">${p.description}</p>
      </div>

      <div class="productPage__card">
        <div style="font-weight: 900; font-size: 18px">Buy</div>
        <div class="muted small" style="margin-top: 4px">${p.category}</div>
        <div class="row" style="margin-top: 12px; flex-wrap: wrap">
          <label class="label">Qty</label>
          <input id="pdQty" class="input input--sm" type="number" min="1" step="1" value="1" />
          <button id="pdAddBtn" class="btn btn--primary" ${p.inStock ? "" : "disabled"} type="button">
            Add to cart
          </button>
        </div>

        <div style="margin-top: 16px; font-weight: 900">Reviews</div>
        <div id="pdReviews" style="display:flex; flex-direction: column; gap: 10px; margin-top: 10px"></div>

        <form id="pdReviewForm" class="form" style="margin-top: 12px">
          <div class="form__row">
            <input name="name" class="input" placeholder="Your name" required />
            <select name="rating" class="input" required>
              <option value="">Rating</option>
              <option value="5">5</option>
              <option value="4">4</option>
              <option value="3">3</option>
              <option value="2">2</option>
              <option value="1">1</option>
            </select>
          </div>
          <textarea name="comment" class="input" rows="3" placeholder="Write a review..." required></textarea>
          <div class="row">
            <button class="btn btn--primary" type="submit">Submit review</button>
            <span id="pdReviewStatus" class="muted small"></span>
          </div>
        </form>
      </div>
    `;
    setImgWithFallback(document.getElementById("pdImg"), p.imageUrl, p.name);

    const reviewsWrap = document.getElementById("pdReviews");
    function renderReviews(product) {
      reviewsWrap.innerHTML = "";
      const list = product.reviews || [];
      if (list.length === 0) {
        const empty = document.createElement("div");
        empty.className = "muted small";
        empty.textContent = "No reviews yet. Be the first to review!";
        reviewsWrap.appendChild(empty);
        return;
      }
      list
        .slice()
        .reverse()
        .slice(0, 8)
        .forEach((r) => {
          const el = document.createElement("div");
          el.className = "review";
          el.innerHTML = `
            <div class="row" style="justify-content: space-between">
              <div style="font-weight:800">${r.name}</div>
              <div class="pill">⭐ ${r.rating}</div>
            </div>
            <div class="muted small" style="margin-top:6px">${r.comment}</div>
          `;
          reviewsWrap.appendChild(el);
        });
    }
    renderReviews(p);

    document.getElementById("pdAddBtn")?.addEventListener("click", () => {
      const qty = Math.max(1, Number(document.getElementById("pdQty").value) || 1);
      addToCart(p, qty);
    });

    const form = document.getElementById("pdReviewForm");
    const status = document.getElementById("pdReviewStatus");
    form?.addEventListener("submit", async (evt) => {
      evt.preventDefault();
      status.textContent = "Submitting...";
      const fd = new FormData(form);
      const payload = Object.fromEntries(fd.entries());
      payload.rating = Number(payload.rating);
      try {
        const updated = await api(`/api/products/${p._id}/reviews`, {
          method: "POST",
          body: JSON.stringify(payload)
        });
        renderReviews(updated);
        form.reset();
        status.textContent = "Thanks! Review added.";
        setTimeout(() => (status.textContent = ""), 1800);
      } catch (e) {
        status.textContent = e.message;
      }
    });
  } catch (e) {
    err.classList.remove("hidden");
    err.textContent = e.message;
    nameEl.textContent = "Product";
  }
}

// ---------------- Cart page ----------------
function renderCartPage() {
  const cartList = document.getElementById("cartList");
  if (!cartList) return;

  const emptyEl = document.getElementById("cartEmpty");
  const subtotalValue = document.getElementById("subtotalValue");
  const shippingValue = document.getElementById("shippingValue");
  const totalValue = document.getElementById("totalValue");
  const clearBtn = document.getElementById("clearCartBtn");
  const checkoutForm = document.getElementById("checkoutForm");
  const checkoutStatus = document.getElementById("checkoutStatus");
  const orderConfirmation = document.getElementById("orderConfirmation");

  const SHIPPING_FLAT = 2.99;

  function rerender() {
    const cart = getCart();
    cartList.innerHTML = "";

    if (cart.length === 0) {
      emptyEl.classList.remove("hidden");
      return;
    }
    emptyEl.classList.add("hidden");

    cart.forEach((it) => {
      const row = document.createElement("div");
      row.className = "cartItem";
      row.innerHTML = `
        <img class="cartItem__img" src="${it.imageUrl}" alt="${it.name}" />
        <div>
          <div style="font-weight:800">${it.name}</div>
          <div class="muted small">${money(it.price)} each</div>
          <div class="row" style="margin-top:8px">
            <label class="label">Qty</label>
            <input class="input qty" type="number" min="1" step="1" value="${it.qty}" data-qty="${it.productId}" />
            <button class="btn btn--danger" data-remove="${it.productId}">Remove</button>
          </div>
        </div>
        <div style="text-align:right">
          <div class="price">${money(it.price * it.qty)}</div>
        </div>
      `;
      row.querySelector("[data-remove]")?.addEventListener("click", () => {
        setCart(getCart().filter((x) => x.productId !== it.productId));
        rerender();
      });
      row.querySelector("[data-qty]")?.addEventListener("change", (e) => {
        const val = Math.max(1, Number(e.target.value) || 1);
        const cart2 = getCart().map((x) =>
          x.productId === it.productId ? { ...x, qty: val } : x
        );
        setCart(cart2);
        rerender();
      });
      cartList.appendChild(row);
    });

    const subtotal = cart.reduce((sum, it) => sum + it.price * it.qty, 0);
    const shipping = subtotal > 0 ? SHIPPING_FLAT : 0;
    const total = subtotal + shipping;
    subtotalValue.textContent = money(subtotal);
    shippingValue.textContent = money(shipping);
    totalValue.textContent = money(total);
  }

  clearBtn?.addEventListener("click", () => {
    setCart([]);
    rerender();
  });

  checkoutForm?.addEventListener("submit", async (evt) => {
    evt.preventDefault();
    orderConfirmation.classList.add("hidden");
    checkoutStatus.textContent = "Placing order...";

    const cart = getCart();
    if (cart.length === 0) {
      checkoutStatus.textContent = "Cart is empty.";
      return;
    }

    const fd = new FormData(checkoutForm);
    const customer = Object.fromEntries(fd.entries());

    try {
      const subtotal = cart.reduce((sum, it) => sum + it.price * it.qty, 0);
      const shipping = subtotal > 0 ? SHIPPING_FLAT : 0;
      const order = await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({ items: cart, customer, shipping })
      });
      setCart([]);
      rerender();
      checkoutForm.reset();
      checkoutStatus.textContent = "";
      orderConfirmation.innerHTML = `
        <div style="font-weight:800">Order placed!</div>
        <div class="muted">Your order number:</div>
        <div style="font-weight:900; font-size:18px; margin-top:6px">${order.orderNumber}</div>
        <div class="muted small" style="margin-top:6px">
          You can track it from the Shop page using this order number.
        </div>
      `;
      orderConfirmation.classList.remove("hidden");
    } catch (e) {
      checkoutStatus.textContent = e.message;
    }
  });

  rerender();
}

// Boot
updateCartBadge();
initShopPage();
initProductPage();
renderCartPage();


