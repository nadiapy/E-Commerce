const API = window.CROTECH_CONFIG.API;
const FALLBACK_IMAGE = window.CROTECH_CONFIG.FALLBACK_IMAGE;

// Add or reorder home page hero images here (1 white sweater + 2 bags)
const HERO_IMAGES = [
  {
    src: "Images/Crochet Rose Cardigan.jpg",
    caption: "White Rose Knit Cardigan",
    alt: "White handcrafted crochet rose cardigan sweater"
  },
  {
    src: "Images/hero-image.jpg",
    caption: "Yellow Crochet Tote Bag",
    alt: "Yellow and white striped handcrafted crochet tote bag"
  },
  {
    src: "Images/rose-bag.jpg",
    caption: "Rose Crochet Bag",
    alt: "Cream crochet shoulder bag with roses"
  }
];

let heroIndex = 0;
let heroFadeTimer = null;

let categories = [...window.CROTECH_CATEGORIES];
let products = [...window.PRODUCTS];
let cart = window.crotechLoadCart();
let toastTimer = null;

const grid = document.getElementById("productGrid");
const statusMessage = document.getElementById("statusMessage");
const categoryFilter = document.getElementById("categoryFilter");
const searchInput = document.getElementById("searchInput");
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

function slugifyName(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function mergeWithSharedProducts(apiItems) {
  const byId = new Map(window.PRODUCTS.map(p => [p.id, p]));
  return apiItems.map(apiItem => {
    const shared = byId.get(apiItem.id);
    if (shared) {
      return {
        ...shared,
        price: apiItem.price,
        stock: apiItem.stock,
        is_featured: apiItem.is_featured,
        featured: apiItem.is_featured,
        image_url: shared.images[0]
      };
    }
    return {
      ...apiItem,
      slug: slugifyName(apiItem.name),
      rating: 4.9,
      reviewCount: 20,
      featured: Boolean(apiItem.is_featured),
      images: [apiItem.image_url || FALLBACK_IMAGE],
      colors: [{ name: "Soft Cream", hex: "#F5ECE0" }],
      sizes: ["XS", "S", "M", "L", "XL"],
      details: [apiItem.description || "Handcrafted crochet piece."]
    };
  });
}

function filterLocalProducts() {
  const catId = categoryFilter.value ? Number(categoryFilter.value) : null;
  const query = searchInput.value.trim().toLowerCase();
  return window.PRODUCTS.filter(item => {
    if (catId !== null && item.category_id !== catId) return false;
    if (query && !item.name.toLowerCase().includes(query)) return false;
    return true;
  });
}

function saveShopScrollPosition() {
  try {
    sessionStorage.setItem(window.CROTECH_CONFIG.SCROLL_KEY, String(window.scrollY));
  } catch (_) {
    // Ignore storage restrictions
  }
}

function restoreShopScrollPosition() {
  try {
    const saved = sessionStorage.getItem(window.CROTECH_CONFIG.SCROLL_KEY);
    if (saved !== null) {
      sessionStorage.removeItem(window.CROTECH_CONFIG.SCROLL_KEY);
      const y = Number(saved);
      if (!Number.isNaN(y) && y > 0) {
        requestAnimationFrame(() => {
          window.scrollTo({ top: y, behavior: "instant" });
        });
      }
    }
  } catch (_) {
    // Ignore storage restrictions
  }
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

async function loadCategories() {
  try {
    const response = await fetch(`${API}/categories`);
    if (response.ok) {
      categories = await response.json();
    } else {
      categories = [...window.CROTECH_CATEGORIES];
    }
  } catch (_) {
    categories = [...window.CROTECH_CATEGORIES];
  }

  categoryFilter.innerHTML = '<option value="">All Categories</option>';
  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    categoryFilter.appendChild(option);
  });
}

async function loadProducts() {
  statusMessage.textContent = "Loading products...";
  const params = new URLSearchParams();
  if (categoryFilter.value) params.set("category_id", categoryFilter.value);
  if (searchInput.value.trim()) params.set("search", searchInput.value.trim());
  params.set("in_stock", "false");

  try {
    const response = await fetch(`${API}/products?${params}`);
    if (!response.ok) throw new Error("Request failed");
    const apiProducts = await response.json();
    products = mergeWithSharedProducts(apiProducts);
  } catch (_) {
    products = filterLocalProducts();
  }

  syncCartWithProducts();
  renderProducts();
  statusMessage.textContent = products.length
    ? ""
    : "No products found. Try another search or category.";
}

function syncCartWithProducts() {
  if (!cart.length || !products.length) return;
  const productById = new Map(products.map(p => [p.id, p]));
  cart = cart
    .map(item => {
      const latest = productById.get(item.product.id);
      if (!latest) return item;
      if (latest.stock <= 0) return null;
      return {
        ...item,
        product: latest,
        quantity: Math.min(item.quantity, latest.stock)
      };
    })
    .filter(Boolean);
  updateCart();
}

function renderProducts() {
  grid.innerHTML = "";

  products.forEach(product => {
    const isOutOfStock = product.stock <= 0;
    const isLowStock = product.stock > 0 && product.stock <= 5;
    const productUrl = window.crotechGetProductUrl(product.slug);

    const card = document.createElement("article");
    card.className = isOutOfStock ? "product-card is-out-of-stock" : "product-card";

    // Image area
    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image";

    const image = document.createElement("img");
    image.src = (product.images && product.images[0]) || product.image_url;
    image.alt = product.name;
    image.width = 600;
    image.height = 675;
    image.loading = "lazy";
    image.onerror = () => {
      image.onerror = null;
      image.src = FALLBACK_IMAGE;
    };
    imageWrap.appendChild(image);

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

    // Body area
    const body = document.createElement("div");
    body.className = "product-body";

    const header = document.createElement("div");
    header.className = "product-header";

    const title = document.createElement("h3");
    title.className = "product-title";

    const cardLink = document.createElement("a");
    cardLink.className = "product-card-link";
    cardLink.href = productUrl;
    cardLink.textContent = product.name;
    cardLink.addEventListener("click", saveShopScrollPosition);
    title.appendChild(cardLink);

    const price = document.createElement("span");
    price.className = "price";
    price.textContent = formatPrice(product.price);

    header.append(title, price);

    const ratingRow = document.createElement("div");
    ratingRow.className = "product-rating";
    const score = Number(product.rating || 4.9).toFixed(1);
    const reviewCount = product.reviewCount || 20;

    const stars = document.createElement("span");
    stars.className = "rating-stars";
    stars.setAttribute("aria-label", `${score} out of 5 stars`);
    stars.textContent = "★★★★★";

    const ratingText = document.createElement("span");
    ratingText.className = "rating-text";
    ratingText.textContent = `${score} (${reviewCount})`;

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
      if (!isOutOfStock) addToCart(product.id);
    });

    body.append(header, ratingRow, description, stockRow, addButton);
    card.append(imageWrap, body);
    grid.appendChild(card);
  });
}

function addToCart(productId) {
  const product =
    products.find(item => item.id === productId) ||
    window.PRODUCTS.find(item => item.id === productId);
  if (!product || product.stock <= 0) {
    showToast("This product is currently out of stock.", true);
    return;
  }

  const key = `${product.id}`;
  const totalInCartForProduct = cart
    .filter(item => item.product.id === product.id)
    .reduce((sum, item) => sum + item.quantity, 0);

  if (totalInCartForProduct >= product.stock) {
    showToast(`Only ${product.stock} in stock for ${product.name}.`, true);
    return;
  }

  const existing = cart.find(item => item.key === key);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ key, product, quantity: 1, color: null, size: null });
  }

  updateCart();
  bumpCartCount();
  showToast("Product added to cart!");
}

function increaseQuantity(itemKey) {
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

function decreaseQuantity(itemKey) {
  const item = cart.find(entry => entry.key === itemKey);
  if (!item) return;

  if (item.quantity <= 1) {
    removeFromCart(itemKey);
    return;
  }
  item.quantity -= 1;
  updateCart();
}

function removeFromCart(itemKey) {
  cart = cart.filter(item => item.key !== itemKey);
  updateCart();
  showToast("Product removed from cart.");
}

function getCartTotals() {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  return { itemCount, totalPrice };
}

function updateCart() {
  window.crotechSaveCart(cart);
  const { itemCount, totalPrice } = getCartTotals();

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
    minusBtn.addEventListener("click", () => decreaseQuantity(item.key));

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
    plusBtn.addEventListener("click", () => increaseQuantity(item.key));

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
    removeBtn.addEventListener("click", () => removeFromCart(item.key));

    right.append(subtotal, removeBtn);
    line.append(thumb, details, right);
    cartItemsEl.appendChild(line);
  });
}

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

// Cart & Checkout UI events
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

// Collection card quick-filter
document.querySelectorAll(".collection-card[data-category]").forEach(card => {
  card.addEventListener("click", () => {
    const slug = card.dataset.category;
    const matched = categories.find(cat => cat.slug === slug);
    if (matched) {
      categoryFilter.value = String(matched.id);
      searchInput.value = "";
      loadProducts();
    }
  });
});

// Search & Category filter events
categoryFilter.addEventListener("change", loadProducts);

let searchTimer;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadProducts, 300);
});

searchInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    clearTimeout(searchTimer);
    loadProducts();
    const shopSection = document.getElementById("shop");
    if (shopSection) shopSection.scrollIntoView({ behavior: "smooth" });
  }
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
    await loadProducts();
  } catch (error) {
    message.textContent = error.message;
  }
});

// Home page click-to-change image gallery
function initHeroGallery() {
  const gallery = document.getElementById("heroGallery");
  const mainImg = document.getElementById("heroMainImage");
  const captionEl = document.getElementById("heroCaption");
  const counterEl = document.getElementById("heroCounter");
  const prevBtn = document.getElementById("heroPrev");
  const nextBtn = document.getElementById("heroNext");
  const thumbsWrap = document.getElementById("heroThumbs");

  if (!gallery || !mainImg || !HERO_IMAGES.length) return;

  function showHeroImage(newIndex, animate = true) {
    heroIndex = (newIndex + HERO_IMAGES.length) % HERO_IMAGES.length;
    const current = HERO_IMAGES[heroIndex];

    const applyUpdate = () => {
      mainImg.src = current.src;
      mainImg.alt = current.alt;
      if (captionEl) captionEl.textContent = current.caption;
      if (counterEl) counterEl.textContent = `${heroIndex + 1} / ${HERO_IMAGES.length}`;
      if (thumbsWrap) {
        thumbsWrap.querySelectorAll(".hero-thumb").forEach((thumb, idx) => {
          thumb.classList.toggle("active", idx === heroIndex);
          thumb.setAttribute("aria-pressed", String(idx === heroIndex));
        });
      }
    };

    if (!animate) {
      applyUpdate();
      return;
    }

    mainImg.classList.add("is-fading");
    clearTimeout(heroFadeTimer);
    heroFadeTimer = setTimeout(() => {
      applyUpdate();
      mainImg.classList.remove("is-fading");
    }, 140);
  }

  // Build clickable thumbnail buttons
  if (thumbsWrap) {
    thumbsWrap.innerHTML = "";
    HERO_IMAGES.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hero-thumb";
      btn.setAttribute("aria-label", `Show ${item.caption}`);

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.alt;
      btn.appendChild(img);

      btn.addEventListener("click", event => {
        event.stopPropagation();
        if (index !== heroIndex) showHeroImage(index);
      });

      thumbsWrap.appendChild(btn);
    });
  }

  // Click anywhere on the main hero photo to move to the next image
  gallery.addEventListener("click", () => {
    showHeroImage(heroIndex + 1);
  });

  // Previous / Next arrow buttons
  if (prevBtn) {
    prevBtn.addEventListener("click", event => {
      event.stopPropagation();
      showHeroImage(heroIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", event => {
      event.stopPropagation();
      showHeroImage(heroIndex + 1);
    });
  }

  showHeroImage(0, false);
}

// Smooth scroll-reveal animations for page sections
function initScrollReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  if (!revealEls.length || !("IntersectionObserver" in window)) return;

  document.documentElement.classList.add("js-enhanced");
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  revealEls.forEach(el => observer.observe(el));
}

// Live color theme switcher with localStorage persistence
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

    if (notifyLabel) {
      showToast(`Theme: ${notifyLabel}`);
    }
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

// Editorial quick-filter links & Newsletter subscription form
function initBoutiqueExtras() {
  document.querySelectorAll("[data-editorial-category]").forEach(link => {
    link.addEventListener("click", () => {
      const slug = link.dataset.editorialCategory;
      const matched = categories.find(cat => cat.slug === slug);
      if (matched) {
        categoryFilter.value = String(matched.id);
        searchInput.value = "";
        loadProducts();
      }
    });
  });

  const newsletterForm = document.getElementById("newsletterForm");
  const newsletterEmail = document.getElementById("newsletterEmail");
  const newsletterMessage = document.getElementById("newsletterMessage");

  if (newsletterForm && newsletterEmail && newsletterMessage) {
    newsletterForm.addEventListener("submit", event => {
      event.preventDefault();
      const email = newsletterEmail.value.trim();
      if (!email) return;
      newsletterMessage.textContent =
        "Welcome to the studio list! Use code CROTECH10 for 10% off your first order.";
      newsletterForm.reset();
      showToast("Subscribed to Crotech Studio Notes!");
    });
  }
}

// Sync cart if user returns via Back button (bfcache)
window.addEventListener("pageshow", event => {
  cart = window.crotechLoadCart();
  updateCart();
  if (event.persisted) {
    restoreShopScrollPosition();
  }
});

// Initial load
(async function init() {
  initThemeSwitcher();
  initHeroGallery();
  initScrollReveal();
  initBoutiqueExtras();
  updateCart();
  try {
    await loadCategories();
    await loadProducts();
    restoreShopScrollPosition();
  } catch (error) {
    statusMessage.textContent =
      "Could not connect to the application. Make sure FastAPI is running.";
  }
})();
