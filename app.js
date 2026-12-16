const SERVER_IP = "mc.ashpvp.me";
const STORAGE_KEY = "ashmc_cart_v2";
const SESSION_KEY = "ashmc_player_session_v2";
const ORDER_LOGS_KEY = "ashmc_order_logs_v1";
const USERNAME_REGEX = /^[A-Za-z0-9_]{3,16}$/;
const DEFAULT_SKIN_USER = "MHF_Steve";

const CATALOG = [
  {
    id: "rank-ember",
    name: "Ember Rank",
    category: "ranks",
    price: 7.99,
    icon: "flame",
    description: "Entry crimson supporter tier with starter combat & survival conveniences.",
    perks: ["[EMBER] chat tag", "3 home slots", "/workbench & /ec access"]
  },
  {
    id: "rank-crimson",
    name: "Crimson Rank",
    category: "ranks",
    price: 14.99,
    icon: "crown",
    description: "Popular competitive tier with priority queue access and extra homes.",
    perks: ["[CRIMSON] chat tag", "5 home slots", "1x Ember Crate Key monthly"]
  },
  {
    id: "rank-sovereign",
    name: "Sovereign Rank",
    category: "ranks",
    price: 29.99,
    icon: "shield",
    description: "Top-tier network package with maximum homes, auction slots, and cosmetics.",
    perks: ["[SOVEREIGN] chat tag", "10 home slots", "2x Crimson Crate Keys monthly"]
  },
  {
    id: "key-ember-3",
    name: "3x Ember Crate Keys",
    category: "keys",
    price: 5.99,
    icon: "key",
    description: "Unlock custom gear, economy coins, and utility items at /warp crates.",
    perks: ["3x Ember Keys", "Instant server delivery", "Bonus cosmetic roll chance"]
  },
  {
    id: "key-crimson-5",
    name: "5x Crimson Crate Keys",
    category: "keys",
    price: 11.49,
    icon: "key",
    description: "High-tier crimson crate bundle featuring rare enchants and tokens.",
    perks: ["5x Crimson Keys", "High-tier loot table", "Save 8% vs single keys"]
  },
  {
    id: "perk-pvptrails",
    name: "Crimson Kill Trails",
    category: "perks",
    price: 6.49,
    icon: "spark",
    description: "Toggleable crimson particle trails and finisher effects in PvP arenas.",
    perks: ["Permanent unlock", "Toggleable anytime", "Works across PvP & SMP"]
  }
];

const state = {
  category: "all",
  sort: "featured",
  cart: loadCart(),
  player: loadSession(),
  logs: loadOrderLogs(),
  logFilter: "all",
  logSearch: "",
  pendingAddId: null
};

const els = {
  productsGrid: document.getElementById("productsGrid"),
  tabs: document.querySelectorAll(".tab"),
  sortSelect: document.getElementById("sortSelect"),
  cartCount: document.getElementById("cartCount"),
  cartDrawer: document.getElementById("cartDrawer"),
  cartItemsContainer: document.getElementById("cartItemsContainer"),
  cartSubtotal: document.getElementById("cartSubtotal"),
  checkoutBtn: document.getElementById("checkoutBtn"),
  openLogsBtn: document.getElementById("openLogsBtn"),
  closeLogsBtn: document.getElementById("closeLogsBtn"),
  logsDrawer: document.getElementById("logsDrawer"),
  logsCount: document.getElementById("logsCount"),
  logsListContainer: document.getElementById("logsListContainer"),
  logSearchInput: document.getElementById("logSearchInput"),
  filterAllLogsBtn: document.getElementById("filterAllLogsBtn"),
  filterMineLogsBtn: document.getElementById("filterMineLogsBtn"),
  exportLogsBtn: document.getElementById("exportLogsBtn"),
  clearLogsBtn: document.getElementById("clearLogsBtn"),
  viewOrderInLogsBtn: document.getElementById("viewOrderInLogsBtn"),
  backdrop: document.getElementById("backdrop"),
  openCartBtn: document.getElementById("openCartBtn"),
  closeCartBtn: document.getElementById("closeCartBtn"),
  openLoginBtn: document.getElementById("openLoginBtn"),
  headerSkinAvatar: document.getElementById("headerSkinAvatar"),
  loginTabLabel: document.getElementById("loginTabLabel"),
  loginModal: document.getElementById("loginModal"),
  closeLoginBtn: document.getElementById("closeLoginBtn"),
  cancelLoginBtn: document.getElementById("cancelLoginBtn"),
  loginPromptNote: document.getElementById("loginPromptNote"),
  loginForm: document.getElementById("loginForm"),
  loginSkinBody: document.getElementById("loginSkinBody"),
  loginSkinName: document.getElementById("loginSkinName"),
  loginSkinHint: document.getElementById("loginSkinHint"),
  loginUsername: document.getElementById("loginUsername"),
  loginEdition: document.getElementById("loginEdition"),
  loginSubmitBtn: document.getElementById("loginSubmitBtn"),
  loginUsernameError: document.getElementById("loginUsernameError"),
  checkoutModal: document.getElementById("checkoutModal"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cancelCheckoutBtn: document.getElementById("cancelCheckoutBtn"),
  checkoutForm: document.getElementById("checkoutForm"),
  checkoutSkinHelm: document.getElementById("checkoutSkinHelm"),
  checkoutSkinName: document.getElementById("checkoutSkinName"),
  checkoutSkinSub: document.getElementById("checkoutSkinSub"),
  mcUsername: document.getElementById("mcUsername"),
  playerPlatform: document.getElementById("playerPlatform"),
  agreeTerms: document.getElementById("agreeTerms"),
  usernameError: document.getElementById("usernameError"),
  termsError: document.getElementById("termsError"),
  modalSummary: document.getElementById("modalSummary"),
  orderConfirmation: document.getElementById("orderConfirmation"),
  confirmationDetails: document.getElementById("confirmationDetails"),
  doneOrderBtn: document.getElementById("doneOrderBtn"),
  copyIpBtn: document.getElementById("copyIpBtn"),
  copyIpStatus: document.getElementById("copyIpStatus"),
  heroCopyBtn: document.getElementById("heroCopyBtn"),
  toast: document.getElementById("toast")
};

function getSkinBodyUrl(ign) {
  return `https://minotar.net/body/${encodeURIComponent(ign)}/100.png`;
}

function getSkinHelmUrl(ign, size = 100) {
  return `https://minotar.net/helm/${encodeURIComponent(ign)}/${size}.png`;
}

function attachImageFallback(imgEl, fallbackSrc) {
  imgEl.onerror = () => {
    imgEl.onerror = null;
    imgEl.src = fallbackSrc;
  };
}

function updateLoginSkinPreview(rawValue) {
  const trimmed = rawValue.trim();
  const isValid = USERNAME_REGEX.test(trimmed);
  const targetUser = isValid ? trimmed : DEFAULT_SKIN_USER;

  attachImageFallback(els.loginSkinBody, getSkinBodyUrl(DEFAULT_SKIN_USER));
  els.loginSkinBody.src = getSkinBodyUrl(targetUser);
  els.loginSkinBody.alt = `${isValid ? trimmed : "Steve"} Minecraft skin preview`;

  if (isValid) {
    els.loginSkinName.textContent = trimmed;
    els.loginSkinHint.textContent = "Showing live IGN skin render";
  } else {
    els.loginSkinName.textContent = "Steve (Default)";
    els.loginSkinHint.textContent = trimmed.length === 0
      ? "Type an IGN below to load skin"
      : "Enter 3–16 valid IGN characters to preview";
  }
}

function updateCheckoutSkinPreview(rawValue) {
  const trimmed = rawValue.trim();
  const isValid = USERNAME_REGEX.test(trimmed);
  const targetUser = isValid ? trimmed : DEFAULT_SKIN_USER;

  attachImageFallback(els.checkoutSkinHelm, getSkinHelmUrl(DEFAULT_SKIN_USER, 100));
  els.checkoutSkinHelm.src = getSkinHelmUrl(targetUser, 100);
  els.checkoutSkinHelm.alt = `${isValid ? trimmed : "Steve"} Minecraft head preview`;

  if (isValid) {
    els.checkoutSkinName.textContent = trimmed;
    els.checkoutSkinSub.textContent = "Items will be linked to this IGN";
  } else {
    els.checkoutSkinName.textContent = "Steve (Default)";
    els.checkoutSkinSub.textContent = "Enter a valid IGN to update avatar";
  }
}

function renderTierSvg(type) {
  const icons = {
    flame: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3c2.5 3.2 5 5.4 5 9.5a5 5 0 1 1-10 0c0-2.4 1.2-4.2 2.5-5.6.2 1.7 1.1 2.6 2.5 2.6V3z" stroke-linejoin="round"/></svg>`,
    crown: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 17l2-9 6 5 6-5 2 9H4z" stroke-linejoin="round"/><path d="M4 20h16" stroke-linecap="round"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3.5v6c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10v-6L12 3z" stroke-linejoin="round"/></svg>`,
    key: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="15" r="4"/><path d="M11.5 11.5L20 3m-3 3l2.5 2.5M14.5 8.5L17 11" stroke-linecap="round"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" stroke-linejoin="round"/></svg>`
  };
  return icons[type] || icons.flame;
}

function formatPrice(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((entry) => CATALOG.some((item) => item.id === entry.id) && Number.isInteger(entry.qty) && entry.qty > 0)
      : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && USERNAME_REGEX.test(parsed.username || "")) {
      return {
        username: parsed.username,
        edition: parsed.edition === "Bedrock / Geyser" ? "Bedrock / Geyser" : "Java Edition"
      };
    }
    return null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  state.player = session;
  try {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  renderPlayerUi();
  renderOrderLogs();
}

function loadOrderLogs() {
  try {
    const raw = localStorage.getItem(ORDER_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOrderLogs() {
  try {
    localStorage.setItem(ORDER_LOGS_KEY, JSON.stringify(state.logs));
  } catch {
    // Ignore storage errors
  }
}

function generateOrderId() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `ASH-${stamp}${rand}`;
}

function recordOrderLog({ username, edition, lines, total }) {
  const entry = {
    id: generateOrderId(),
    createdAt: new Date().toISOString(),
    username,
    edition,
    items: lines.map((l) => ({
      id: l.id,
      name: l.name,
      qty: l.qty,
      unitPrice: l.price,
      lineTotal: l.lineTotal
    })),
    total: Number(total.toFixed(2)),
    status: "Logged"
  };

  state.logs.unshift(entry);
  saveOrderLogs();
  renderOrderLogs();
  return entry;
}

function formatTimestamp(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getFilteredLogs() {
  const q = state.logSearch.trim().toLowerCase();
  return state.logs.filter((entry) => {
    if (state.logFilter === "mine") {
      if (!state.player) return false;
      if (entry.username.toLowerCase() !== state.player.username.toLowerCase()) return false;
    }
    if (!q) return true;
    const itemsText = entry.items.map((i) => i.name).join(" ").toLowerCase();
    return (
      entry.id.toLowerCase().includes(q) ||
      entry.username.toLowerCase().includes(q) ||
      itemsText.includes(q)
    );
  });
}

function renderOrderLogs() {
  els.logsCount.textContent = String(state.logs.length);
  els.exportLogsBtn.disabled = state.logs.length === 0;
  els.clearLogsBtn.disabled = state.logs.length === 0;

  const filtered = getFilteredLogs();
  if (filtered.length === 0) {
    const emptyMsg = state.logFilter === "mine" && !state.player
      ? "Log in with your Minecraft IGN to filter orders by your account."
      : "No matching order logs found.";
    els.logsListContainer.innerHTML = `<p class="empty-cart">${escapeHtml(emptyMsg)}</p>`;
    return;
  }

  els.logsListContainer.innerHTML = filtered.map((entry) => {
    const summaryItems = entry.items
      .map((i) => `${escapeHtml(i.name)} ×${i.qty}`)
      .join(", ");
    const helmSrc = getSkinHelmUrl(entry.username, 40);
    return `
      <article class="log-card">
        <div class="log-card-top">
          <span class="log-id">${escapeHtml(entry.id)}</span>
          <span class="log-status">${escapeHtml(entry.status)}</span>
        </div>
        <div class="log-player-row">
          <img class="log-helm" src="${escapeHtml(helmSrc)}" alt="${escapeHtml(entry.username)}" width="32" height="32" onerror="this.onerror=null;this.src='https://minotar.net/helm/MHF_Steve/40.png';" />
          <div class="log-player-meta">
            <span class="log-ign">${escapeHtml(entry.username)}</span>
            <span class="log-time">${escapeHtml(entry.edition)} • ${escapeHtml(formatTimestamp(entry.createdAt))}</span>
          </div>
        </div>
        <div class="log-items">${summaryItems}</div>
        <div class="log-card-bottom">
          <span>Total</span>
          <strong>${formatPrice(entry.total)}</strong>
        </div>
      </article>
    `;
  }).join("");
}

function renderPlayerUi() {
  if (state.player) {
    els.loginTabLabel.textContent = state.player.username;
    els.openLoginBtn.classList.add("logged-in");
    els.openLoginBtn.setAttribute("aria-label", `Logged in as ${state.player.username}. Click to switch IGN.`);
    attachImageFallback(els.headerSkinAvatar, getSkinHelmUrl(DEFAULT_SKIN_USER, 32));
    els.headerSkinAvatar.src = getSkinHelmUrl(state.player.username, 32);
    els.headerSkinAvatar.hidden = false;
    els.mcUsername.value = state.player.username;
    els.playerPlatform.value = state.player.edition;
    updateCheckoutSkinPreview(state.player.username);
  } else {
    els.loginTabLabel.textContent = "Login";
    els.openLoginBtn.classList.remove("logged-in");
    els.openLoginBtn.setAttribute("aria-label", "Player Login");
    els.headerSkinAvatar.hidden = true;
    updateCheckoutSkinPreview(els.mcUsername.value);
  }
}

function syncBackdrop() {
  const anyOverlayOpen =
    !els.loginModal.hidden ||
    !els.checkoutModal.hidden ||
    els.cartDrawer.classList.contains("open") ||
    els.logsDrawer.classList.contains("open");
  els.backdrop.hidden = !anyOverlayOpen;
}

function openLoginModal(pendingProductId = null) {
  state.pendingAddId = pendingProductId;

  if (pendingProductId) {
    const prod = CATALOG.find((c) => c.id === pendingProductId);
    els.loginPromptNote.textContent = prod
      ? `Sign in with your Minecraft IGN to view your skin and add ${prod.name} to your cart.`
      : "Sign in with your Minecraft IGN to add items to your cart.";
    els.loginSubmitBtn.textContent = "Login & Add Item";
  } else {
    els.loginPromptNote.textContent = "Enter your Minecraft username to preview your skin and link your store session.";
    els.loginSubmitBtn.textContent = "Save Player IGN";
  }

  const initialUser = state.player ? state.player.username : "";
  els.loginUsername.value = initialUser;
  if (state.player) {
    els.loginEdition.value = state.player.edition;
  }
  els.loginUsernameError.textContent = "";
  updateLoginSkinPreview(initialUser);

  els.loginModal.hidden = false;
  syncBackdrop();
  els.loginUsername.focus();
}

function closeLoginModal(clearPending = true) {
  els.loginModal.hidden = true;
  els.loginUsernameError.textContent = "";
  if (clearPending) {
    state.pendingAddId = null;
  }
  syncBackdrop();
}

function getFilteredSortedCatalog() {
  const filtered = state.category === "all"
    ? [...CATALOG]
    : CATALOG.filter((item) => item.category === state.category);

  if (state.sort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  }
  return filtered;
}

function renderCatalog() {
  const items = getFilteredSortedCatalog();
  els.productsGrid.innerHTML = items.map((item, index) => {
    const perksHtml = item.perks.map((perk) => `<li>${escapeHtml(perk)}</li>`).join("");
    const staggerMs = Math.min(index * 55, 280);
    return `
      <article class="product-card card-anim" style="--stagger: ${staggerMs}ms;">
        <div>
          <div class="product-top">
            <div class="tier-emblem" aria-hidden="true">${renderTierSvg(item.icon)}</div>
            <span class="category-pill">${escapeHtml(item.category)}</span>
          </div>
          <h3 class="product-title">${escapeHtml(item.name)}</h3>
          <p class="product-desc">${escapeHtml(item.description)}</p>
          <ul class="perk-list">${perksHtml}</ul>
        </div>
        <div class="product-footer">
          <span class="product-price">${formatPrice(item.price)}</span>
          <button type="button" class="btn btn-primary" data-add-id="${escapeHtml(item.id)}">Add to Cart</button>
        </div>
      </article>
    `;
  }).join("");
}

function bumpCartBadge() {
  els.cartCount.classList.remove("bump");
  void els.cartCount.offsetWidth;
  els.cartCount.classList.add("bump");
  setTimeout(() => els.cartCount.classList.remove("bump"), 230);
}

function commitItemToCart(productId) {
  const product = CATALOG.find((item) => item.id === productId);
  if (!product) return;

  const existing = state.cart.find((entry) => entry.id === productId);
  if (existing) {
    existing.qty = Math.min(existing.qty + 1, 20);
  } else {
    state.cart.push({ id: product.id, qty: 1 });
  }

  saveCart();
  renderCart();
  bumpCartBadge();
  showToast(`Added ${product.name} to cart`);
}

function requestAddToCart(productId) {
  if (!state.player) {
    openLoginModal(productId);
    return;
  }
  commitItemToCart(productId);
}

function updateQty(productId, delta) {
  const idx = state.cart.findIndex((entry) => entry.id === productId);
  if (idx === -1) return;

  const nextQty = state.cart[idx].qty + delta;
  if (nextQty <= 0) {
    state.cart.splice(idx, 1);
  } else {
    state.cart[idx].qty = Math.min(nextQty, 20);
  }

  saveCart();
  renderCart();
  bumpCartBadge();
}

function getCartDetails() {
  return state.cart
    .map((entry) => {
      const product = CATALOG.find((item) => item.id === entry.id);
      if (!product) return null;
      return {
        ...product,
        qty: entry.qty,
        lineTotal: Number((product.price * entry.qty).toFixed(2))
      };
    })
    .filter(Boolean);
}

function renderCart() {
  const lines = getCartDetails();
  const totalCount = lines.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);

  els.cartCount.textContent = String(totalCount);
  els.cartSubtotal.textContent = formatPrice(subtotal);
  els.checkoutBtn.disabled = lines.length === 0;

  if (lines.length === 0) {
    els.cartItemsContainer.innerHTML = `<p class="empty-cart">Your cart is currently empty. Click Add to Cart on any package to begin.</p>`;
    return;
  }

  els.cartItemsContainer.innerHTML = lines.map((line) => `
    <div class="cart-item">
      <div>
        <div class="cart-item-title">${escapeHtml(line.name)}</div>
        <div class="cart-item-sub">${formatPrice(line.price)} each • ${formatPrice(line.lineTotal)}</div>
      </div>
      <div class="qty-controls">
        <button type="button" class="qty-btn" data-qty-dec="${escapeHtml(line.id)}" aria-label="Decrease quantity of ${escapeHtml(line.name)}">−</button>
        <span>${line.qty}</span>
        <button type="button" class="qty-btn" data-qty-inc="${escapeHtml(line.id)}" aria-label="Increase quantity of ${escapeHtml(line.name)}">+</button>
      </div>
    </div>
  `).join("");
}

function openCart() {
  closeLogs();
  els.cartDrawer.classList.add("open");
  els.cartDrawer.setAttribute("aria-hidden", "false");
  syncBackdrop();
}

function closeCart() {
  els.cartDrawer.classList.remove("open");
  els.cartDrawer.setAttribute("aria-hidden", "true");
  syncBackdrop();
}

function openLogs() {
  closeCart();
  renderOrderLogs();
  els.logsDrawer.classList.add("open");
  els.logsDrawer.setAttribute("aria-hidden", "false");
  syncBackdrop();
}

function closeLogs() {
  els.logsDrawer.classList.remove("open");
  els.logsDrawer.setAttribute("aria-hidden", "true");
  syncBackdrop();
}

function openCheckout() {
  const lines = getCartDetails();
  if (lines.length === 0) return;

  const currentIgn = state.player ? state.player.username : els.mcUsername.value;
  if (state.player) {
    els.mcUsername.value = state.player.username;
    els.playerPlatform.value = state.player.edition;
  }
  updateCheckoutSkinPreview(currentIgn);

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  els.modalSummary.innerHTML = `
    ${lines.map((line) => `
      <div class="order-summary-line">
        <span>${escapeHtml(line.name)} &times; ${line.qty}</span>
        <span>${formatPrice(line.lineTotal)}</span>
      </div>
    `).join("")}
    <div class="order-summary-total">
      <span>Total</span>
      <span>${formatPrice(subtotal)}</span>
    </div>
  `;

  els.usernameError.textContent = "";
  els.termsError.textContent = "";
  els.checkoutForm.hidden = false;
  els.orderConfirmation.hidden = true;
  els.checkoutModal.hidden = false;
  syncBackdrop();
  els.mcUsername.focus();
}

function closeCheckout() {
  els.checkoutModal.hidden = true;
  els.usernameError.textContent = "";
  els.termsError.textContent = "";
  syncBackdrop();
}

function validateCheckout() {
  const username = els.mcUsername.value.trim();
  const validUsername = USERNAME_REGEX.test(username);
  els.usernameError.textContent = validUsername
    ? ""
    : "Enter a valid IGN (3–16 letters, numbers, or underscores).";

  const agreed = els.agreeTerms.checked;
  els.termsError.textContent = agreed
    ? ""
    : "You must confirm your username and accept the store terms.";

  return validUsername && agreed;
}

function exportOrderLogsJson() {
  if (state.logs.length === 0) return;
  const blob = new Blob([JSON.stringify(state.logs, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `ashmc-order-logs-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
  showToast("Exported order logs as JSON");
}

function clearOrderLogs() {
  if (state.logs.length === 0) return;
  state.logs = [];
  saveOrderLogs();
  renderOrderLogs();
  showToast("Cleared local order logs");
}

async function copyServerIp() {
  try {
    await navigator.clipboard.writeText(SERVER_IP);
    els.copyIpStatus.textContent = "Copied!";
    showToast(`Copied ${SERVER_IP} to clipboard`);
    setTimeout(() => {
      els.copyIpStatus.textContent = "Copy IP";
    }, 1800);
  } catch {
    showToast(`Server IP: ${SERVER_IP}`);
  }
}

let toastTimer;
function showToast(message) {
  clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.hidden = false;
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2200);
}

// Event Listeners
els.openLogsBtn.addEventListener("click", openLogs);
els.closeLogsBtn.addEventListener("click", closeLogs);
els.exportLogsBtn.addEventListener("click", exportOrderLogsJson);
els.clearLogsBtn.addEventListener("click", clearOrderLogs);

els.viewOrderInLogsBtn.addEventListener("click", () => {
  closeCheckout();
  openLogs();
});

els.logSearchInput.addEventListener("input", (event) => {
  state.logSearch = event.target.value;
  renderOrderLogs();
});

[els.filterAllLogsBtn, els.filterMineLogsBtn].forEach((btn) => {
  btn.addEventListener("click", () => {
    els.filterAllLogsBtn.classList.remove("active");
    els.filterMineLogsBtn.classList.remove("active");
    btn.classList.add("active");
    state.logFilter = btn.dataset.logFilter;
    renderOrderLogs();
  });
});

els.openLoginBtn.addEventListener("click", () => openLoginModal(null));
els.closeLoginBtn.addEventListener("click", () => closeLoginModal(true));
els.cancelLoginBtn.addEventListener("click", () => closeLoginModal(true));

els.loginUsername.addEventListener("input", (event) => {
  els.loginUsernameError.textContent = "";
  updateLoginSkinPreview(event.target.value);
});

els.mcUsername.addEventListener("input", (event) => {
  els.usernameError.textContent = "";
  updateCheckoutSkinPreview(event.target.value);
});

els.loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = els.loginUsername.value.trim();
  if (!USERNAME_REGEX.test(username)) {
    els.loginUsernameError.textContent = "Enter a valid IGN (3–16 letters, numbers, or underscores).";
    els.loginUsername.focus();
    return;
  }

  const queuedProductId = state.pendingAddId;
  saveSession({
    username,
    edition: els.loginEdition.value
  });

  closeLoginModal(true);
  showToast(`Logged in as ${username}`);

  if (queuedProductId) {
    commitItemToCart(queuedProductId);
    openCart();
  }
});

els.tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    els.tabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    state.category = tab.dataset.category;
    renderCatalog();
  });
});

els.sortSelect.addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderCatalog();
});

els.productsGrid.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-add-id]");
  if (btn) requestAddToCart(btn.dataset.addId);
});

document.querySelectorAll("[data-quick-add], [data-add-id]").forEach((btn) => {
  if (btn.closest("#productsGrid")) return;
  btn.addEventListener("click", () => {
    const id = btn.dataset.addId || btn.dataset.quickAdd;
    if (id) requestAddToCart(id);
  });
});

els.cartItemsContainer.addEventListener("click", (event) => {
  const inc = event.target.closest("[data-qty-inc]");
  const dec = event.target.closest("[data-qty-dec]");
  if (inc) updateQty(inc.dataset.qtyInc, 1);
  if (dec) updateQty(dec.dataset.qtyDec, -1);
});

els.openCartBtn.addEventListener("click", openCart);
els.closeCartBtn.addEventListener("click", closeCart);
els.checkoutBtn.addEventListener("click", () => {
  closeCart();
  openCheckout();
});
els.closeModalBtn.addEventListener("click", closeCheckout);
els.cancelCheckoutBtn.addEventListener("click", closeCheckout);

els.backdrop.addEventListener("click", () => {
  closeLoginModal(true);
  closeCart();
  closeCheckout();
  closeLogs();
});

els.checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateCheckout()) return;

  const lines = getCartDetails();
  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const username = els.mcUsername.value.trim();
  const edition = els.playerPlatform.value;

  const logEntry = recordOrderLog({ username, edition, lines, total });

  els.confirmationDetails.textContent =
    `Order ID: ${logEntry.id} • Player: ${username} (${edition}) • Items: ${lines.map((l) => `${l.name} ×${l.qty}`).join(", ")} • Total: ${formatPrice(total)}`;

  state.cart = [];
  saveCart();
  renderCart();
  els.checkoutForm.hidden = true;
  els.orderConfirmation.hidden = false;
});

els.doneOrderBtn.addEventListener("click", () => {
  closeCheckout();
  els.checkoutForm.reset();
  renderPlayerUi();
});

els.copyIpBtn.addEventListener("click", copyServerIp);
els.heroCopyBtn.addEventListener("click", copyServerIp);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLoginModal(true);
    closeCart();
    closeCheckout();
    closeLogs();
  }
});

// Initial Render
renderCatalog();
renderCart();
renderPlayerUi();
renderOrderLogs();
updateLoginSkinPreview("");