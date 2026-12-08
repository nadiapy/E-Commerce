/**
 * Admin Dashboard, Products, Categories, and Orders management logic.
 */
function ensureAdmin() {
  const user = getUser();
  if (!getToken() || !user || user.role !== "admin") {
    showToast("Admin access required. Please sign in as an admin.", "warning");
    window.location.href = `/login.html?next=${encodeURIComponent(window.location.pathname)}`;
    return false;
  }
  return true;
}

function renderAdminNav(activePage) {
  const host = document.getElementById("admin-nav-root");
  if (!host) return;
  const user = getUser();
  const linkClass = (name) =>
    name === activePage ? "btn btn-sm btn-primary" : "btn btn-sm btn-ghost";

  host.innerHTML = `
    <div class="navbar bg-base-100 shadow-sm px-4 lg:px-8 sticky top-0 z-40">
      <div class="navbar-start gap-3">
        <a href="/admin/dashboard.html" class="flex items-center gap-2 text-lg font-bold text-primary">
          <span>🐾</span><span>PawNest Admin</span>
        </a>
      </div>
      <div class="navbar-center flex flex-wrap gap-1">
        <a href="/admin/dashboard.html" class="${linkClass("dashboard")}">Dashboard</a>
        <a href="/admin/products.html" class="${linkClass("products")}">Products</a>
        <a href="/admin/categories.html" class="${linkClass("categories")}">Categories</a>
        <a href="/admin/orders.html" class="${linkClass("orders")}">Orders</a>
      </div>
      <div class="navbar-end gap-2">
        <a href="/index.html" class="btn btn-sm btn-outline">Storefront</a>
        <span class="hidden sm:inline text-xs opacity-70">${escapeHtml(user?.full_name || "")}</span>
        <button onclick="logout()" class="btn btn-sm btn-ghost text-error">Logout</button>
      </div>
    </div>
  `;
}

/* ==================== DASHBOARD ==================== */
async function initAdminDashboard() {
  const statsRoot = document.getElementById("admin-stats");
  if (!statsRoot) return;
  if (!ensureAdmin()) return;
  renderAdminNav("dashboard");

  try {
    const [products, categories, orders] = await Promise.all([
      apiRequest("/api/products?include_inactive=true&limit=100"),
      apiRequest("/api/categories"),
      apiRequest("/api/orders"),
    ]);

    const revenue = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    statsRoot.innerHTML = `
      <div class="stat bg-base-100 rounded-2xl shadow-sm border border-base-200">
        <div class="stat-title">Total Products</div>
        <div class="stat-value text-primary">${products.length}</div>
        <div class="stat-desc">${products.filter((p) => p.stock_quantity <= 5).length} low stock</div>
      </div>
      <div class="stat bg-base-100 rounded-2xl shadow-sm border border-base-200">
        <div class="stat-title">Categories</div>
        <div class="stat-value text-secondary">${categories.length}</div>
        <div class="stat-desc">Active pet departments</div>
      </div>
      <div class="stat bg-base-100 rounded-2xl shadow-sm border border-base-200">
        <div class="stat-title">Total Orders</div>
        <div class="stat-value">${orders.length}</div>
        <div class="stat-desc">${orders.filter((o) => o.status === "pending").length} pending</div>
      </div>
      <div class="stat bg-base-100 rounded-2xl shadow-sm border border-base-200">
        <div class="stat-title">Revenue</div>
        <div class="stat-value text-success">${formatPrice(revenue)}</div>
        <div class="stat-desc">Excl. cancelled orders</div>
      </div>
    `;

    const recentBody = document.getElementById("recent-orders-body");
    if (recentBody) {
      if (orders.length === 0) {
        recentBody.innerHTML = `<tr><td colspan="5" class="text-center py-8 opacity-60">No orders yet.</td></tr>`;
      } else {
        recentBody.innerHTML = orders
          .slice(0, 8)
          .map(
            (o) => `
            <tr>
              <td class="font-semibold">#${o.id}</td>
              <td>${escapeHtml(o.user ? o.user.full_name : `User #${o.user_id}`)}</td>
              <td>${o.items.length} item(s)</td>
              <td class="font-semibold text-primary">${formatPrice(o.total_amount)}</td>
              <td><span class="badge badge-outline uppercase text-xs">${escapeHtml(o.status)}</span></td>
            </tr>
          `
          )
          .join("");
      }
    }
  } catch (err) {
    showToast(err.message, "error");
  }
}

/* ==================== PRODUCTS CRUD ==================== */
let _adminCategories = [];
let _adminProducts = [];

async function initAdminProducts() {
  const tbody = document.getElementById("admin-products-body");
  if (!tbody) return;
  if (!ensureAdmin()) return;
  renderAdminNav("products");

  await loadAdminProducts();

  const form = document.getElementById("product-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("prod-id").value;
    const imagesRaw = document.getElementById("prod-images").value.trim();
    const colorsRaw = document.getElementById("prod-colors").value.trim();

    const payload = {
      name: document.getElementById("prod-name").value.trim(),
      description: document.getElementById("prod-desc").value.trim(),
      price: document.getElementById("prod-price").value,
      stock_quantity: parseInt(document.getElementById("prod-stock").value, 10) || 0,
      category_id: parseInt(document.getElementById("prod-category").value, 10),
      is_active: document.getElementById("prod-active").checked,
      images: imagesRaw ? imagesRaw.split(",").map((s) => s.trim()).filter(Boolean) : [],
      colors: colorsRaw ? colorsRaw.split(",").map((s) => s.trim()).filter(Boolean) : [],
    };

    try {
      if (id) {
        await apiRequest(`/api/products/${id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("Product updated!");
      } else {
        await apiRequest("/api/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Product created!");
      }
      document.getElementById("product-modal").close();
      await loadAdminProducts();
    } catch (err) {
      showToast(err.message, "error");
    }
  });
}

async function loadAdminProducts() {
  const tbody = document.getElementById("admin-products-body");
  const catSelect = document.getElementById("prod-category");
  try {
    const [categories, products] = await Promise.all([
      apiRequest("/api/categories"),
      apiRequest("/api/products?include_inactive=true&limit=100"),
    ]);
    _adminCategories = categories;
    _adminProducts = products;

    if (catSelect) {
      catSelect.innerHTML = categories
        .map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)
        .join("");
    }

    tbody.innerHTML = products
      .map(
        (p) => `
      <tr>
        <td class="font-medium">${escapeHtml(p.name)}</td>
        <td>${escapeHtml(p.category ? p.category.name : "-")}</td>
        <td class="font-semibold">${formatPrice(p.price)}</td>
        <td>${p.stock_quantity}</td>
        <td>
          <span class="badge ${p.is_active ? "badge-success" : "badge-ghost"} badge-sm">
            ${p.is_active ? "Active" : "Inactive"}
          </span>
        </td>
        <td class="flex gap-2">
          <button class="btn btn-xs btn-outline" onclick="openProductModal(${p.id})">Edit</button>
          <button class="btn btn-xs btn-error btn-outline" onclick="deleteAdminProduct(${p.id})">Delete</button>
        </td>
      </tr>
    `
      )
      .join("");
  } catch (err) {
    showToast(err.message, "error");
  }
}

function openProductModal(productId = null) {
  const modal = document.getElementById("product-modal");
  const title = document.getElementById("product-modal-title");
  document.getElementById("product-form").reset();
  document.getElementById("prod-id").value = "";
  document.getElementById("prod-active").checked = true;

  if (productId) {
    const p = _adminProducts.find((x) => x.id === productId);
    if (p) {
      title.textContent = "Edit Product";
      document.getElementById("prod-id").value = p.id;
      document.getElementById("prod-name").value = p.name;
      document.getElementById("prod-desc").value = p.description;
      document.getElementById("prod-price").value = p.price;
      document.getElementById("prod-stock").value = p.stock_quantity;
      document.getElementById("prod-category").value = p.category_id;
      document.getElementById("prod-active").checked = p.is_active;
      document.getElementById("prod-images").value = (p.images || []).join(", ");
      document.getElementById("prod-colors").value = (p.colors || []).join(", ");
    }
  } else {
    title.textContent = "Add New Product";
  }
  modal.showModal();
}

async function deleteAdminProduct(id) {
  if (!confirm("Delete this product permanently?")) return;
  try {
    await apiRequest(`/api/products/${id}`, { method: "DELETE" });
    showToast("Product deleted");
    await loadAdminProducts();
  } catch (err) {
    showToast(err.message, "error");
  }
}

/* ==================== CATEGORIES CRUD ==================== */
async function initAdminCategories() {
  const tbody = document.getElementById("admin-categories-body");
  if (!tbody) return;
  if (!ensureAdmin()) return;
  renderAdminNav("categories");

  await loadAdminCategories();

  document.getElementById("category-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("cat-id").value;
    const payload = {
      name: document.getElementById("cat-name").value.trim(),
      slug: document.getElementById("cat-slug").value.trim() || null,
      description: document.getElementById("cat-desc").value.trim() || null,
    };

    try {
      if (id) {
        await apiRequest(`/api/categories/${id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("Category updated!");
      } else {
        await apiRequest("/api/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Category created!");
      }
      document.getElementById("category-modal").close();
      await loadAdminCategories();
    } catch (err) {
      showToast(err.message, "error");
    }
  });
}

async function loadAdminCategories() {
  const tbody = document.getElementById("admin-categories-body");
  try {
    const categories = await apiRequest("/api/categories");
    _adminCategories = categories;
    tbody.innerHTML = categories
      .map(
        (c) => `
      <tr>
        <td class="font-medium">${escapeHtml(c.name)}</td>
        <td><code>${escapeHtml(c.slug)}</code></td>
        <td class="max-w-md truncate">${escapeHtml(c.description || "-")}</td>
        <td class="flex gap-2">
          <button class="btn btn-xs btn-outline" onclick="openCategoryModal(${c.id})">Edit</button>
          <button class="btn btn-xs btn-error btn-outline" onclick="deleteAdminCategory(${c.id})">Delete</button>
        </td>
      </tr>
    `
      )
      .join("");
  } catch (err) {
    showToast(err.message, "error");
  }
}

function openCategoryModal(categoryId = null) {
  const modal = document.getElementById("category-modal");
  const title = document.getElementById("category-modal-title");
  document.getElementById("category-form").reset();
  document.getElementById("cat-id").value = "";

  if (categoryId) {
    const c = _adminCategories.find((x) => x.id === categoryId);
    if (c) {
      title.textContent = "Edit Category";
      document.getElementById("cat-id").value = c.id;
      document.getElementById("cat-name").value = c.name;
      document.getElementById("cat-slug").value = c.slug;
      document.getElementById("cat-desc").value = c.description || "";
    }
  } else {
    title.textContent = "Add New Category";
  }
  modal.showModal();
}

async function deleteAdminCategory(id) {
  if (!confirm("Delete this category?")) return;
  try {
    await apiRequest(`/api/categories/${id}`, { method: "DELETE" });
    showToast("Category deleted");
    await loadAdminCategories();
  } catch (err) {
    showToast(err.message, "error");
  }
}

/* ==================== ORDERS MANAGEMENT ==================== */
async function initAdminOrders() {
  const tbody = document.getElementById("admin-orders-body");
  if (!tbody) return;
  if (!ensureAdmin()) return;
  renderAdminNav("orders");

  const filterSelect = document.getElementById("order-status-filter");
  filterSelect.addEventListener("change", () => loadAdminOrders(filterSelect.value));
  await loadAdminOrders("");
}

async function loadAdminOrders(statusFilter = "") {
  const tbody = document.getElementById("admin-orders-body");
  const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
  try {
    const orders = await apiRequest(`/api/orders${qs}`);
    if (orders.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 opacity-60">No orders found.</td></tr>`;
      return;
    }

    const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
    tbody.innerHTML = orders
      .map(
        (o) => `
      <tr>
        <td class="font-bold">#${o.id}</td>
        <td>
          <div class="font-medium">${escapeHtml(o.user ? o.user.full_name : `User #${o.user_id}`)}</div>
          <div class="text-xs opacity-60">${escapeHtml(o.user ? o.user.email : "")}</div>
        </td>
        <td class="max-w-xs text-xs">${escapeHtml(o.shipping_address)}</td>
        <td class="font-semibold text-primary">${formatPrice(o.total_amount)}</td>
        <td class="text-xs opacity-70">${new Date(o.created_at).toLocaleDateString()}</td>
        <td>
          <select class="select select-bordered select-xs" onchange="updateOrderStatus(${o.id}, this.value)">
            ${statuses
              .map(
                (st) =>
                  `<option value="${st}" ${o.status === st ? "selected" : ""}>${st.toUpperCase()}</option>`
              )
              .join("")}
          </select>
        </td>
      </tr>
    `
      )
      .join("");
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function updateOrderStatus(orderId, newStatus) {
  try {
    await apiRequest(`/api/orders/${orderId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status: newStatus }),
    });
    showToast(`Order #${orderId} updated to ${newStatus.toUpperCase()}`);
  } catch (err) {
    showToast(err.message, "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initAdminDashboard();
  initAdminProducts();
  initAdminCategories();
  initAdminOrders();
});
