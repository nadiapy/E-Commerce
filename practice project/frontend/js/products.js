/**
 * Product rendering for Home page, Catalog page, and Product Detail page.
 */
const PLACEHOLDER_IMG =
  "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=600&auto=format&fit=crop";

function productCardHtml(p) {
  const img = (p.images && p.images[0]) || PLACEHOLDER_IMG;
  const catName = p.category ? p.category.name : "Pet Supplies";
  const inStock = p.stock_quantity > 0;

  return `
    <div class="card bg-white rounded-2xl shadow-sm product-card border border-slate-100 overflow-hidden flex flex-col">
      <a href="/product-detail.html?id=${p.id}" class="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" class="w-full h-full object-cover" loading="lazy" />
        <span class="glass-pill absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-800 shadow-sm">
          ${escapeHtml(catName)}
        </span>
        ${
          !inStock
            ? `<span class="badge badge-error absolute top-3 right-3 text-xs font-semibold">Sold Out</span>`
            : ""
        }
      </a>
      <div class="card-body p-4 gap-2 flex-1 flex flex-col">
        <div class="flex items-center justify-between text-xs">
          <span class="text-amber-500 font-semibold">★★★★★ <span class="text-slate-400 font-normal">(4.9)</span></span>
          ${
            inStock
              ? `<span class="text-emerald-600 font-medium">${p.stock_quantity} in stock</span>`
              : `<span class="text-rose-500 font-medium">Out of stock</span>`
          }
        </div>
        <a href="/product-detail.html?id=${p.id}" class="font-display font-bold text-base text-slate-900 hover:text-[#e85d3f] transition-colors line-clamp-2">
          ${escapeHtml(p.name)}
        </a>
        <p class="text-xs text-slate-500 line-clamp-2">${escapeHtml(p.description)}</p>
        <div class="flex items-center justify-between mt-auto pt-3 border-t border-slate-100">
          <span class="text-xl font-extrabold text-slate-900">${formatPrice(p.price)}</span>
          <button
            class="btn btn-sm rounded-full bg-[#e85d3f] hover:bg-[#d14c30] text-white border-none px-4"
            ${!inStock ? "disabled" : ""}
            onclick="quickAddToCart(${p.id}, '${escapeHtml((p.colors && p.colors[0]) || "")}')"
          >
            + Add
          </button>
        </div>
      </div>
    </div>
  `;
}

async function quickAddToCart(productId, selectedColor = "") {
  if (!getToken()) {
    showToast("Please sign in to add items to your cart.", "warning");
    window.location.href = `/login.html?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
    return;
  }
  try {
    await apiRequest("/api/cart/items", {
      method: "POST",
      body: JSON.stringify({
        product_id: productId,
        quantity: 1,
        selected_color: selectedColor || null,
      }),
    });
    showToast("Added to cart!");
    updateCartBadge();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function initHomePage() {
  const catGrid = document.getElementById("home-categories");
  const featuredGrid = document.getElementById("home-featured-products");
  if (!catGrid && !featuredGrid) return;

  try {
    const [categories, products] = await Promise.all([
      apiRequest("/api/categories"),
      apiRequest("/api/products?limit=8"),
    ]);

    if (catGrid) {
      const catImages = {
        "dog-products": "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=500&auto=format&fit=crop&q=80",
        "cat-products": "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&auto=format&fit=crop&q=80",
        "bird-products": "https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=500&auto=format&fit=crop&q=80",
        "fish-products": "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=500&auto=format&fit=crop&q=80",
        "pet-accessories": "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=500&auto=format&fit=crop&q=80",
        "pet-toys": "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=500&auto=format&fit=crop&q=80",
      };
      catGrid.innerHTML = categories
        .map(
          (c) => `
          <a href="/products.html?category=${encodeURIComponent(c.slug)}"
             class="cat-card relative rounded-2xl overflow-hidden aspect-[4/5] shadow-sm group block">
            <img src="${catImages[c.slug] || PLACEHOLDER_IMG}" alt="${escapeHtml(c.name)}" class="w-full h-full object-cover" loading="lazy" />
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent"></div>
            <div class="absolute bottom-0 inset-x-0 p-4 text-white">
              <h3 class="font-display font-bold text-base leading-snug">${escapeHtml(c.name)}</h3>
              <span class="text-xs text-amber-300 font-medium inline-flex items-center gap-1 mt-0.5">Shop now →</span>
            </div>
          </a>
        `
        )
        .join("");
    }

    if (featuredGrid) {
      featuredGrid.innerHTML = products.map(productCardHtml).join("");
    }
  } catch (err) {
    showToast("Failed to load storefront data.", "error");
  }
}

async function initCatalogPage() {
  const grid = document.getElementById("catalog-grid");
  if (!grid) return;

  const categorySelect = document.getElementById("filter-category");
  const searchInput = document.getElementById("filter-search");
  const sortSelect = document.getElementById("filter-sort");
  const countEl = document.getElementById("catalog-count");

  const params = new URLSearchParams(window.location.search);
  const initialCat = params.get("category") || "";

  try {
    const categories = await apiRequest("/api/categories");
    categorySelect.innerHTML =
      `<option value="">All Categories</option>` +
      categories
        .map(
          (c) =>
            `<option value="${escapeHtml(c.slug)}" ${c.slug === initialCat ? "selected" : ""}>${escapeHtml(c.name)}</option>`
        )
        .join("");
  } catch {
    // ignore
  }

  async function loadProducts() {
    grid.innerHTML = `<div class="col-span-full flex justify-center py-12"><span class="loading loading-spinner loading-lg text-primary"></span></div>`;
    const qs = new URLSearchParams();
    if (categorySelect.value) qs.set("category_slug", categorySelect.value);
    if (searchInput.value.trim()) qs.set("search", searchInput.value.trim());
    if (sortSelect.value) qs.set("sort", sortSelect.value);

    try {
      const products = await apiRequest(`/api/products?${qs.toString()}`);
      countEl.textContent = `${products.length} product${products.length === 1 ? "" : "s"} found`;
      if (products.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-16 opacity-70">No products match your filters.</div>`;
        return;
      }
      grid.innerHTML = products.map(productCardHtml).join("");
    } catch (err) {
      grid.innerHTML = `<div class="col-span-full alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  }

  categorySelect.addEventListener("change", loadProducts);
  sortSelect.addEventListener("change", loadProducts);
  let debounceTimer;
  searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(loadProducts, 250);
  });

  loadProducts();
}

async function initProductDetailPage() {
  const container = document.getElementById("product-detail-root");
  if (!container) return;

  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    container.innerHTML = `<div class="alert alert-warning">No product specified. <a href="/products.html" class="link">Browse products</a></div>`;
    return;
  }

  try {
    const p = await apiRequest(`/api/products/${id}`);
    const mainImg = (p.images && p.images[0]) || PLACEHOLDER_IMG;
    const inStock = p.stock_quantity > 0;
    const colors = p.colors && p.colors.length ? p.colors : [];

    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-10 bg-base-100 p-6 lg:p-10 rounded-2xl shadow-sm border border-base-200">
        <div>
          <div class="aspect-square rounded-xl overflow-hidden bg-base-200">
            <img id="detail-main-img" src="${escapeHtml(mainImg)}" alt="${escapeHtml(p.name)}" class="w-full h-full object-cover" />
          </div>
          ${
            p.images && p.images.length > 1
              ? `<div class="flex gap-3 mt-4 overflow-x-auto">
                  ${p.images
                    .map(
                      (url) => `
                    <button type="button" class="w-20 h-20 rounded-lg overflow-hidden border-2 border-base-300 hover:border-primary shrink-0"
                            onclick="document.getElementById('detail-main-img').src='${escapeHtml(url)}'">
                      <img src="${escapeHtml(url)}" class="w-full h-full object-cover" />
                    </button>`
                    )
                    .join("")}
                </div>`
              : ""
          }
        </div>
        <div class="flex flex-col gap-4">
          <div class="flex items-center gap-2">
            <span class="badge badge-primary badge-outline">${escapeHtml(p.category ? p.category.name : "Pet Supplies")}</span>
            ${
              inStock
                ? `<span class="badge badge-success badge-outline">In Stock (${p.stock_quantity})</span>`
                : `<span class="badge badge-error">Out of Stock</span>`
            }
          </div>
          <h1 class="text-3xl font-bold">${escapeHtml(p.name)}</h1>
          <div class="text-3xl font-extrabold text-primary">${formatPrice(p.price)}</div>
          <p class="text-base opacity-80 leading-relaxed">${escapeHtml(p.description)}</p>

          ${
            colors.length
              ? `<div>
                  <label class="label"><span class="label-text font-semibold">Color / Variant</span></label>
                  <select id="detail-color" class="select select-bordered w-full max-w-xs">
                    ${colors.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
                  </select>
                </div>`
              : ""
          }

          <div class="flex items-end gap-4 mt-2">
            <div>
              <label class="label"><span class="label-text font-semibold">Quantity</span></label>
              <input id="detail-qty" type="number" min="1" max="${Math.max(p.stock_quantity, 1)}" value="1"
                     class="input input-bordered w-24" ${!inStock ? "disabled" : ""} />
            </div>
            <button id="detail-add-btn" class="btn btn-primary btn-lg flex-1" ${!inStock ? "disabled" : ""}>
              ${inStock ? "Add to Cart 🛒" : "Out of Stock"}
            </button>
          </div>
        </div>
      </div>
    `;

    const addBtn = document.getElementById("detail-add-btn");
    if (addBtn && inStock) {
      addBtn.addEventListener("click", async () => {
        if (!getToken()) {
          showToast("Please sign in to add items to your cart.", "warning");
          window.location.href = `/login.html?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
          return;
        }
        const qty = parseInt(document.getElementById("detail-qty").value, 10) || 1;
        const colorEl = document.getElementById("detail-color");
        const selected_color = colorEl ? colorEl.value : null;

        addBtn.disabled = true;
        try {
          await apiRequest("/api/cart/items", {
            method: "POST",
            body: JSON.stringify({
              product_id: p.id,
              quantity: qty,
              selected_color,
            }),
          });
          showToast("Added to your cart!");
          updateCartBadge();
        } catch (err) {
          showToast(err.message, "error");
        } finally {
          addBtn.disabled = false;
        }
      });
    }
  } catch (err) {
    container.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initHomePage();
  initCatalogPage();
  initProductDetailPage();
});
