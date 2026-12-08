const API = window.CROTECH_CONFIG.API;
const FALLBACK_IMAGE = window.CROTECH_CONFIG.FALLBACK_IMAGE;

let allProducts = [...window.PRODUCTS];
let activeProduct = null;
let selectedColor = null;
let selectedSize = "M";
let selectedQty = 1;
let cart = window.crotechLoadCart();
let toastTimer = null;

const cartOverlay = document.getElementById("cartOverlay");
const checkoutModal = document.getElementById("checkoutModal");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const cartItemsEl = document.getElementById("cartItems");
const checkoutSummaryEl = document.getElementById("checkoutSummary");
const toastEl = document.getElementById("toast");

function formatPrice(amount) {
  return window.crotechFormatPrice(amount);
}

function createBagIconSvg() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "bag-icon");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const bodyPath = document.createElementNS(svgNS, "path");
  bodyPath.setAttribute("d", "M6 7h12l1 13H5L6 7z");

  const handlePath = document.createElementNS(svgNS, "path");
  handlePath.setAttribute("d", "M9 7V6a3 3 0 0 1 6 0v1");

  svg.append(bodyPath, handlePath);
  return svg;
}

function showToast(message, isError = false) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.toggle("toast-error", isError);
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2600);
}

function bumpCartCount() {
  cartCountEl.classList.remove("bump");
  void cartCountEl.offsetWidth;
  cartCountEl.classList.add("bump");
  setTimeout(() => cartCountEl.classList.remove("bump"), 280);
}

function getSlugFromUrl() {
  const pathMatch = window.location.pathname.match(/\/product\/([^/?#]+)/i);
  if (pathMatch && pathMatch[1]) {
    return decodeURIComponent(pathMatch[1]).toLowerCase();
  }
  const params = new URLSearchParams(window.location.search);
  const querySlug = params.get("slug");
  return querySlug ? querySlug.trim().toLowerCase() : "";
}

function updateShopLinks() {
  const logoLink = document.getElementById("navLogoLink");
  if (logoLink) logoLink.href = window.crotechGetShopUrl("");

  document.querySelectorAll("[data-shop-link]").forEach(link => {
    link.href = window.crotechGetShopUrl(link.dataset.shopLink || "#shop");
  });

  const backLink = document.getElementById("backToShopLink");
  if (backLink) {
    backLink.href = window.crotechGetShopUrl("#shop");
    backLink.addEventListener("click", event => {
      if (
        document.referrer &&
        document.referrer.startsWith(window.location.origin) &&
        !document.referrer.includes("/product/") &&
        !document.referrer.includes("product.html")
      ) {
        event.preventDefault();
        window.history.back();
      }
    });
  }
}

async function hydrateLiveStock() {
  try {
    const response = await fetch(`${API}/products?in_stock=false`);
    if (!response.ok) return;
    const apiList = await response.json();
    const apiById = new Map(apiList.map(item => [item.id, item]));
    allProducts = window.PRODUCTS.map(prod => {
      const live = apiById.get(prod.id);
      if (!live) return prod;
      return {
        ...prod,
        price: live.price,
        stock: live.stock,
        is_featured: live.is_featured,
        featured: live.is_featured
      };
    });
  } catch (_) {
    allProducts = [...window.PRODUCTS];
  }
}

function showNotFound() {
  document.title = "Product Not Found | Crotech Handmade Boutique";
  document.getElementById("breadcrumbProduct").textContent = "Not Found";
  document.getElementById("productDetailMain").hidden = true;
  document.getElementById("productTabsSection").hidden = true;
  document.getElementById("relatedSection").hidden = true;
  document.getElementById("productNotFound").hidden = false;
}

function renderProductDetail(product) {
  const hasColors = Array.isArray(product.colors) && product.colors.length > 0;
  const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;

  activeProduct = product;
  selectedColor = hasColors ? product.colors[0].name : null;
  selectedSize = hasSizes
    ? product.sizes.includes("M")
      ? "M"
      : product.sizes[0]
    : null;
  selectedQty = 1;

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  document.title = `${product.name} | Crotech Handmade Boutique`;
  document.getElementById("breadcrumbProduct").textContent = product.name;
  document.getElementById("detailCategoryEyebrow").textContent = `✦ ${
    (product.category || "HANDCRAFTED").toUpperCase()
  }`;
  document.getElementById("detailTitle").textContent = product.name;

  const score = Number(product.rating || 4.9).toFixed(1);
  const reviewCount = product.reviewCount || 20;
  document
    .getElementById("detailStars")
    .setAttribute("aria-label", `${score} out of 5 stars`);
  document.getElementById("detailRatingText").textContent =
    `${score} (${reviewCount} reviews)`;

  document.getElementById("detailPrice").textContent = formatPrice(product.price);
  document.getElementById("detailDescription").textContent = product.description;

  // Badge
  const badgeEl = document.getElementById("detailBadge");
  if (isOutOfStock) {
    badgeEl.hidden = false;
    badgeEl.className = "product-badge out-badge";
    badgeEl.textContent = "Out of Stock";
  } else if (product.featured || product.is_featured) {
    badgeEl.hidden = false;
    badgeEl.className = "product-badge";
    badgeEl.textContent = "Featured";
  } else {
    badgeEl.hidden = true;
  }

  // Stock indicator
  const stockEl = document.getElementById("detailStock");
  stockEl.className = `detail-stock ${
    isOutOfStock ? "stock-out" : isLowStock ? "stock-low" : "stock-in"
  }`;
  document.getElementById("detailStockText").textContent = isOutOfStock
    ? "Out of stock"
    : isLowStock
      ? `Only ${product.stock} left in stock`
      : `In stock (${product.stock} available)`;

  // Gallery + Thumbnails
  const images =
    product.images && product.images.length
      ? product.images
      : [product.image_url || FALLBACK_IMAGE];
  const mainImg = document.getElementById("detailMainImage");
  mainImg.src = images[0];
  mainImg.alt = product.name;
  mainImg.onerror = () => {
    mainImg.onerror = null;
    mainImg.src = FALLBACK_IMAGE;
  };

  const thumbsEl = document.getElementById("detailThumbs");
  thumbsEl.innerHTML = "";
  images.forEach((src, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = idx === 0 ? "detail-thumb active" : "detail-thumb";
    btn.setAttribute("aria-label", `View ${product.name} image ${idx + 1}`);
    btn.setAttribute("aria-pressed", String(idx === 0));

    const thumbImg = document.createElement("img");
    thumbImg.src = src;
    thumbImg.alt = `${product.name} thumbnail ${idx + 1}`;
    thumbImg.width = 120;
    thumbImg.height = 138;
    thumbImg.onerror = () => {
      thumbImg.onerror = null;
      thumbImg.src = FALLBACK_IMAGE;
    };
    btn.appendChild(thumbImg);

    btn.addEventListener("click", () => {
      mainImg.classList.add("is-fading");
      setTimeout(() => {
        mainImg.src = src;
        mainImg.classList.remove("is-fading");
      }, 120);

      thumbsEl.querySelectorAll(".detail-thumb").forEach((el, i) => {
        el.classList.toggle("active", i === idx);
        el.setAttribute("aria-pressed", String(i === idx));
      });
    });

    thumbsEl.appendChild(btn);
  });

  // Color swatches (shown only if product defines colors)
  const colorGroupEl = document.getElementById("colorOptionGroup");
  const colorsEl = document.getElementById("detailColors");
  const colorLabelEl = document.getElementById("selectedColorName");
  colorsEl.innerHTML = "";

  if (hasColors) {
    colorGroupEl.hidden = false;
    colorLabelEl.textContent = selectedColor || "";

    product.colors.forEach((colorObj, idx) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = idx === 0 ? "color-swatch active" : "color-swatch";
      swatch.style.backgroundColor = colorObj.hex;
      swatch.title = colorObj.name;
      swatch.setAttribute("aria-label", `Select color ${colorObj.name}`);
      swatch.setAttribute("aria-pressed", String(idx === 0));

      swatch.addEventListener("click", () => {
        selectedColor = colorObj.name;
        colorLabelEl.textContent = colorObj.name;
        colorsEl.querySelectorAll(".color-swatch").forEach(el => {
          const active = el === swatch;
          el.classList.toggle("active", active);
          el.setAttribute("aria-pressed", String(active));
        });
      });

      colorsEl.appendChild(swatch);
    });
  } else {
    colorGroupEl.hidden = true;
    colorLabelEl.textContent = "";
  }

  // Size selector (shown only for products with sizes, e.g. sweaters)
  const sizeGroupEl = document.getElementById("sizeOptionGroup");
  const sizesEl = document.getElementById("detailSizes");
  const sizeLabelEl = document.getElementById("selectedSizeName");
  sizesEl.innerHTML = "";

  if (hasSizes) {
    sizeGroupEl.hidden = false;
    sizeLabelEl.textContent = selectedSize;

    product.sizes.forEach(size => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isDefault = size === selectedSize;
      btn.className = isDefault ? "size-option active" : "size-option";
      btn.textContent = size;
      btn.setAttribute("aria-label", `Select size ${size}`);
      btn.setAttribute("aria-pressed", String(isDefault));

      btn.addEventListener("click", () => {
        selectedSize = size;
        sizeLabelEl.textContent = size;
        sizesEl.querySelectorAll(".size-option").forEach(el => {
          const active = el === btn;
          el.classList.toggle("active", active);
          el.setAttribute("aria-pressed", String(active));
        });
      });

      sizesEl.appendChild(btn);
    });
  } else {
    sizeGroupEl.hidden = true;
    sizeLabelEl.textContent = "";
  }

  // Quantity controls & Add to Cart button
  updateQuantityUi();
  const addBtn = document.getElementById("detailAddToCart");
  const addLabel = document.getElementById("detailAddLabel");
  addBtn.disabled = isOutOfStock;
  addLabel.textContent = isOutOfStock ? "Out of Stock" : "Add to Cart";

  // Info tabs content
  renderBulletList("detailList", product.details || [product.description]);
  renderBulletList(
    "careList",
    product.care || [
      "Hand wash gently in cool water with mild detergent.",
      "Reshape while damp and dry flat away from direct sunlight."
    ]
  );
  renderBulletList(
    "shippingList",
    product.shipping || [
      "Dispatched within 2–3 business days in keepsake packaging.",
      "Free shipping on orders over Rs. 5,000 and 7-day easy exchanges."
    ]
  );

  // You May Also Like
  renderRelatedProducts(product);
}

function renderBulletList(elementId, items) {
  const listEl = document.getElementById(elementId);
  if (!listEl) return;
  listEl.innerHTML = "";
  items.forEach(text => {
    const li = document.createElement("li");
    li.textContent = text;
    listEl.appendChild(li);
  });
}

function updateQuantityUi() {
  if (!activeProduct) return;
  const maxStock = Math.max(1, activeProduct.stock);
  selectedQty = Math.min(Math.max(1, selectedQty), maxStock);
  document.getElementById("qtyDisplay").textContent = selectedQty;
  document.getElementById("qtyDecrease").disabled =
    selectedQty <= 1 || activeProduct.stock <= 0;
  document.getElementById("qtyIncrease").disabled =
    selectedQty >= activeProduct.stock || activeProduct.stock <= 0;
}

function renderRelatedProducts(currentProduct) {
  const relatedGrid = document.getElementById("relatedGrid");
  if (!relatedGrid) return;
  relatedGrid.innerHTML = "";

  const others = allProducts
    .filter(p => p.id !== currentProduct.id)
    .sort((a, b) => {
      const aSame = a.category_id === currentProduct.category_id ? 0 : 1;
      const bSame = b.category_id === currentProduct.category_id ? 0 : 1;
      return aSame - bSame;
    })
    .slice(0, 3);

  others.forEach(product => {
    const isOutOfStock = product.stock <= 0;
    const isLowStock = product.stock > 0 && product.stock <= 5;
    const productUrl = window.crotechGetProductUrl(product.slug);

    const card = document.createElement("article");
    card.className = isOutOfStock ? "product-card is-out-of-stock" : "product-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image";

    const img = document.createElement("img");
    img.src = (product.images && product.images[0]) || product.image_url;
    img.alt = product.name;
    img.width = 600;
    img.height = 675;
    img.loading = "lazy";
    img.onerror = () => {
      img.onerror = null;
      img.src = FALLBACK_IMAGE;
    };
    imageWrap.appendChild(img);

    if (isOutOfStock) {
      const badge = document.createElement("span");
      badge.className = "product-badge out-badge";
      badge.textContent = "Out of Stock";
      imageWrap.appendChild(badge);
    } else if (product.featured || product.is_featured) {
      const badge = document.createElement("span");
      badge.className = "product-badge";
      badge.textContent = "Featured";
      imageWrap.appendChild(badge);
    }

    const body = document.createElement("div");
    body.className = "product-body";

    const header = document.createElement("div");
    header.className = "product-header";

    const title = document.createElement("h3");
    title.className = "product-title";

    const link = document.createElement("a");
    link.className = "product-card-link";
    link.href = productUrl;
    link.textContent = product.name;
    title.appendChild(link);

    const price = document.createElement("span");
    price.className = "price";
    price.textContent = formatPrice(product.price);
    header.append(title, price);

    const ratingRow = document.createElement("div");
    ratingRow.className = "product-rating";
    const score = Number(product.rating || 4.9).toFixed(1);
    const stars = document.createElement("span");
    stars.className = "rating-stars";
    stars.setAttribute("aria-label", `${score} out of 5 stars`);
    stars.textContent = "★★★★★";
    const ratingText = document.createElement("span");
    ratingText.className = "rating-text";
    ratingText.textContent = `${score} (${product.reviewCount || 20})`;
    ratingRow.append(stars, ratingText);

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description || "";

    const stockRow = document.createElement("div");
    stockRow.className = `stock-row ${
      isOutOfStock ? "stock-out" : isLowStock ? "stock-low" : "stock-in"
    }`;
    const stockDot = document.createElement("span");
    stockDot.className = "stock-dot";
    stockDot.setAttribute("aria-hidden", "true");
    const stockText = document.createElement("span");
    stockText.textContent = isOutOfStock
      ? "Out of stock"
      : isLowStock
        ? `Only ${product.stock} left in stock`
        : `In stock (${product.stock} available)`;
    stockRow.append(stockDot, stockText);

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "add-button";
    addButton.disabled = isOutOfStock;
    addButton.setAttribute(
      "aria-label",
      isOutOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`
    );
    addButton.appendChild(createBagIconSvg());
    const btnLabel = document.createElement("span");
    btnLabel.textContent = isOutOfStock ? "Out of Stock" : "Add to Cart";
    addButton.appendChild(btnLabel);

    addButton.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      if (!isOutOfStock) addItemToCart(product, 1, null, null);
    });

    body.append(header, ratingRow, description, stockRow, addButton);
    card.append(imageWrap, body);
    relatedGrid.appendChild(card);
  });
}

// Shared cart logic
function addItemToCart(product, qty, color, size) {
  if (!product || product.stock <= 0) {
    showToast("This product is currently out of stock.", true);
    return;
  }

  const totalInCart = cart
    .filter(item => item.product.id === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);

  if (totalInCart + qty > product.stock) {
    showToast(`Only ${product.stock} available in stock for ${product.name}.`, true);
    return;
  }

  const key = [product.id, color || "", size || ""].join("|");
  const existing = cart.find(item => item.key === key);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({
      key,
      product,
      quantity: qty,
      color: color || null,
      size: size || null
    });
  }

  updateCart();
  bumpCartCount();
  showToast("Product added to cart!");
}

function increaseCartItem(itemKey) {
  const item = cart.find(entry => entry.key === itemKey);
  if (!item) return;

  const totalForProduct = cart
    .filter(entry => entry.product.id === item.product.id)
    .reduce((sum, entry) => sum + entry.quantity, 0);

  if (totalForProduct >= item.product.stock) {
    showToast(`Only ${item.product.stock} available for ${item.product.name}.`, true);
    return;
  }
  item.quantity += 1;
  updateCart();
}

function decreaseCartItem(itemKey) {
  const item = cart.find(entry => entry.key === itemKey);
  if (!item) return;

  if (item.quantity <= 1) {
    removeCartItem(itemKey);
    return;
  }
  item.quantity -= 1;
  updateCart();
}

function removeCartItem(itemKey) {
  cart = cart.filter(entry => entry.key !== itemKey);
  updateCart();
  showToast("Product removed from cart.");
}

function updateCart() {
  window.crotechSaveCart(cart);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  cartCountEl.textContent = itemCount;
  cartTotalEl.textContent = formatPrice(totalPrice);
  if (checkoutSummaryEl) {
    checkoutSummaryEl.textContent = `${itemCount} ${
      itemCount === 1 ? "item" : "items"
    } · Total: ${formatPrice(totalPrice)}`;
  }

  cartItemsEl.innerHTML = "";
  if (!cart.length) {
    const empty = document.createElement("div");
    empty.className = "cart-empty";
    empty.innerHTML =
      "<strong>Your bag is empty</strong><p>Explore our bags and sweaters to add pieces you love.</p>";
    cartItemsEl.appendChild(empty);
    return;
  }

  cart.forEach(item => {
    const line = document.createElement("div");
    line.className = "cart-line";

    const thumb = document.createElement("img");
    thumb.className = "cart-thumb";
    thumb.src = (item.product.images && item.product.images[0]) || item.product.image_url;
    thumb.alt = item.product.name;
    thumb.onerror = () => {
      thumb.onerror = null;
      thumb.src = FALLBACK_IMAGE;
    };

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const name = document.createElement("div");
    name.className = "cart-item-name";
    name.textContent = item.product.name;

    const variantParts = [];
    if (item.color) variantParts.push(item.color);
    if (item.size) variantParts.push(`Size ${item.size}`);
    const variantPrefix = variantParts.length ? `${variantParts.join(" · ")} · ` : "";

    const meta = document.createElement("div");
    meta.className = "cart-item-meta";
    meta.textContent = `${variantPrefix}${formatPrice(item.product.price)} each`;

    const controls = document.createElement("div");
    controls.className = "cart-item-controls";

    const qtyWrap = document.createElement("div");
    qtyWrap.className = "qty-control";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "qty-btn";
    minusBtn.textContent = "−";
    minusBtn.setAttribute("aria-label", `Decrease quantity of ${item.product.name}`);
    minusBtn.addEventListener("click", () => decreaseCartItem(item.key));

    const qtyValue = document.createElement("span");
    qtyValue.className = "qty-value";
    qtyValue.textContent = item.quantity;

    const totalForProduct = cart
      .filter(entry => entry.product.id === item.product.id)
      .reduce((sum, entry) => sum + entry.quantity, 0);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "qty-btn";
    plusBtn.textContent = "+";
    plusBtn.disabled = totalForProduct >= item.product.stock;
    plusBtn.setAttribute("aria-label", `Increase quantity of ${item.product.name}`);
    plusBtn.addEventListener("click", () => increaseCartItem(item.key));

    qtyWrap.append(minusBtn, qtyValue, plusBtn);
    controls.appendChild(qtyWrap);
    details.append(name, meta, controls);

    const right = document.createElement("div");
    right.className = "cart-line-right";

    const subtotal = document.createElement("span");
    subtotal.className = "cart-line-subtotal";
    subtotal.textContent = formatPrice(item.product.price * item.quantity);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-btn";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeCartItem(item.key));

    right.append(subtotal, removeBtn);
    line.append(thumb, details, right);
    cartItemsEl.appendChild(line);
  });
}

// Tabs switching
function initTabs() {
  const tabs = document.querySelectorAll(".detail-tab");
  const panels = {
    details: document.getElementById("panelDetails"),
    care: document.getElementById("panelCare"),
    shipping: document.getElementById("panelShipping")
  };

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      tabs.forEach(btn => {
        const active = btn === tab;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      Object.entries(panels).forEach(([key, panel]) => {
        const active = key === target;
        panel.hidden = !active;
        panel.classList.toggle("active", active);
      });
    });
  });
}

// Theme switcher sync
function initThemeSwitcher() {
  const switcher = document.getElementById("themeSwitcher");
  if (!switcher) return;
  const swatches = switcher.querySelectorAll(".theme-swatch");

  function applyTheme(themeKey, notifyLabel = "") {
    if (themeKey === "warm-earthy") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", themeKey);
    }

    swatches.forEach(btn => {
      const isActive = btn.dataset.themeChoice === themeKey;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    try {
      localStorage.setItem("crotech_theme_v3", themeKey);
    } catch (_) {
      // Ignore storage restrictions
    }

    if (notifyLabel) showToast(`Theme: ${notifyLabel}`);
  }

  let savedTheme = "warm-earthy";
  try {
    savedTheme = localStorage.getItem("crotech_theme_v3") || "warm-earthy";
  } catch (_) {
    savedTheme = "warm-earthy";
  }
  applyTheme(savedTheme);

  swatches.forEach(btn => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.themeChoice, btn.dataset.themeLabel);
    });
  });
}

// Cart & Checkout Drawer / Modal events
function openCart() {
  cartOverlay.classList.add("open");
  cartOverlay.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartOverlay.classList.remove("open");
  cartOverlay.setAttribute("aria-hidden", "true");
}

function openCheckout() {
  if (!cart.length) {
    showToast("Your bag is empty. Add a product first.", true);
    return;
  }
  document.getElementById("checkoutMessage").textContent = "";
  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
}

function closeCheckout() {
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
}

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", openCheckout);
document.getElementById("closeCheckout").addEventListener("click", closeCheckout);

const footerCartLink = document.getElementById("footerCartLink");
if (footerCartLink) {
  footerCartLink.addEventListener("click", event => {
    event.preventDefault();
    openCart();
  });
}

cartOverlay.addEventListener("click", event => {
  if (event.target === cartOverlay) closeCart();
});

checkoutModal.addEventListener("click", event => {
  if (event.target === checkoutModal) closeCheckout();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCheckout();
    closeCart();
  }
});

// Quantity & Add to Cart events on product detail page
document.getElementById("qtyDecrease").addEventListener("click", () => {
  if (selectedQty > 1) {
    selectedQty -= 1;
    updateQuantityUi();
  }
});

document.getElementById("qtyIncrease").addEventListener("click", () => {
  if (activeProduct && selectedQty < activeProduct.stock) {
    selectedQty += 1;
    updateQuantityUi();
  }
});

document.getElementById("detailAddToCart").addEventListener("click", () => {
  if (!activeProduct) return;
  addItemToCart(activeProduct, selectedQty, selectedColor, selectedSize);
});

// Checkout submission (reuses existing POST /api/orders API)
document.getElementById("checkoutForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!cart.length) {
    showToast("Your bag is empty.", true);
    return;
  }

  const form = new FormData(event.target);
  const aggregatedItems = new Map();
  cart.forEach(item => {
    const prev = aggregatedItems.get(item.product.id) || 0;
    aggregatedItems.set(item.product.id, prev + item.quantity);
  });

  const payload = {
    customer_name: form.get("customer_name"),
    email: form.get("email"),
    phone: form.get("phone"),
    address: form.get("address"),
    items: Array.from(aggregatedItems.entries()).map(([product_id, quantity]) => ({
      product_id,
      quantity
    }))
  };

  const message = document.getElementById("checkoutMessage");
  message.textContent = "Placing your order...";

  try {
    const response = await fetch(`${API}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.detail || "Order could not be placed");
    }

    message.textContent = `Order #${result.order_id} placed! Total: ${formatPrice(result.total)}`;
    cart = [];
    updateCart();
    event.target.reset();
    showToast(`Order #${result.order_id} placed successfully!`);
    await hydrateLiveStock();
    if (activeProduct) {
      const refreshed = allProducts.find(p => p.id === activeProduct.id);
      if (refreshed) renderProductDetail(refreshed);
    }
  } catch (error) {
    message.textContent = error.message;
  }
});

// Initial load
(async function initProductPage() {
  initThemeSwitcher();
  initTabs();
  updateShopLinks();
  updateCart();

  const slug = getSlugFromUrl();
  await hydrateLiveStock();

  const found = allProducts.find(p => p.slug === slug);
  if (!found) {
    showNotFound();
    return;
  }

  renderProductDetail(found);
})();
