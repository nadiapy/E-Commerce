/**
 * Shared API client, auth token storage, navbar renderer, and toast notifications.
 */
const API_BASE = window.location.origin.startsWith("http")
  ? ""
  : "http://127.0.0.1:8000";

const TOKEN_KEY = "pawnest_token";
const USER_KEY = "pawnest_user";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function logout() {
  clearAuth();
  window.location.href = "/index.html";
}

async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }
  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const msg =
      (data && (data.detail || data.message)) ||
      `Request failed (${res.status})`;
    const err = new Error(typeof msg === "string" ? msg : JSON.stringify(msg));
    err.status = res.status;
    throw err;
  }

  return data;
}

function formatPrice(val) {
  const num = Number(val || 0);
  return `$${num.toFixed(2)}`;
}

function showToast(message, type = "success") {
  let container = document.getElementById("pawnest-toast");
  if (!container) {
    container = document.createElement("div");
    container.id = "pawnest-toast";
    container.className = "toast toast-top toast-end z-50";
    document.body.appendChild(container);
  }
  const alertClass =
    type === "error"
      ? "alert-error"
      : type === "warning"
      ? "alert-warning"
      : "alert-success";

  const el = document.createElement("div");
  el.className = `alert ${alertClass} shadow-lg text-sm`;
  el.innerHTML = `<span>${escapeHtml(message)}</span>`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function updateCartBadge() {
  const badge = document.getElementById("nav-cart-badge");
  if (!badge) return;
  if (!getToken()) {
    badge.textContent = "0";
    badge.classList.add("hidden");
    return;
  }
  try {
    const cart = await apiRequest("/api/cart");
    const count = cart?.total_items || 0;
    badge.textContent = String(count);
    badge.classList.toggle("hidden", count === 0);
  } catch {
    badge.classList.add("hidden");
  }
}

function renderNavbar() {
  const navHost = document.getElementById("navbar-root");
  if (!navHost) return;
  const user = getUser();

  const authLinks = user
    ? `
      ${
        user.role === "admin"
          ? `<a href="/admin/dashboard.html" class="btn btn-sm btn-outline btn-secondary">Admin</a>`
          : ""
      }
      <a href="/orders.html" class="btn btn-sm btn-ghost">My Orders</a>
      <div class="dropdown dropdown-end">
        <div tabindex="0" role="button" class="btn btn-sm btn-ghost gap-1">
          <span class="font-medium">${escapeHtml(user.full_name.split(" ")[0])}</span>
        </div>
        <ul tabindex="0" class="dropdown-content menu bg-base-100 rounded-box z-30 w-44 p-2 shadow-lg border border-base-200">
          <li><a href="/orders.html">My Orders</a></li>
          <li><a href="/cart.html">Shopping Cart</a></li>
          ${
            user.role === "admin"
              ? `<li><a href="/admin/dashboard.html">Admin Dashboard</a></li>`
              : ""
          }
          <li><button onclick="logout()" class="text-error">Logout</button></li>
        </ul>
      </div>
    `
    : `
      <a href="/login.html" class="btn btn-sm btn-ghost">Login</a>
      <a href="/register.html" class="btn btn-sm btn-primary">Sign Up</a>
    `;

  navHost.innerHTML = `
    <div class="navbar bg-base-100/95 backdrop-blur sticky top-0 z-40 shadow-sm px-4 lg:px-10">
      <div class="navbar-start">
        <a href="/index.html" class="flex items-center gap-2 text-xl font-bold text-[#1e4d45]">
          <svg class="w-6 h-6 text-[#e85d3f]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/></svg>
          <span>PawNest</span>
        </a>
      </div>
      <div class="navbar-center hidden md:flex">
        <ul class="menu menu-horizontal px-1 font-medium">
          <li><a href="/index.html">Home</a></li>
          <li><a href="/products.html">Shop All</a></li>
          <li><a href="/products.html?category=dog-products">Dogs</a></li>
          <li><a href="/products.html?category=cat-products">Cats</a></li>
          <li><a href="/products.html?category=bird-products">Birds</a></li>
          <li><a href="/products.html?category=fish-products">Fish</a></li>
        </ul>
      </div>
      <div class="navbar-end gap-2">
        <a href="/cart.html" class="btn btn-sm btn-ghost indicator" aria-label="Cart">
          <span id="nav-cart-badge" class="indicator-item badge badge-primary badge-xs hidden">0</span>
          <svg class="w-5 h-5 text-slate-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
        </a>
        ${authLinks}
      </div>
    </div>
  `;

  updateCartBadge();
}

function renderFooter() {
  const footerHost = document.getElementById("footer-root");
  if (!footerHost) return;
  footerHost.innerHTML = `
    <footer class="bg-gradient-to-r from-[#1e4d45] via-[#266056] to-[#1b3f39] text-emerald-50 mt-16">
      <div class="max-w-7xl mx-auto px-4 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div class="flex items-center gap-2 text-xl font-bold text-white mb-3">
            <svg class="w-6 h-6 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/></svg>
            <span>PawNest</span>
          </div>
          <p class="text-sm text-emerald-100/80 leading-relaxed">
            Boutique pet supplies, vet-approved nutrition, and cozy everyday essentials for dogs, cats, birds, and fish.
          </p>
        </div>
        <div>
          <h4 class="font-bold text-white mb-3 text-sm uppercase tracking-wider">Shop</h4>
          <ul class="space-y-2 text-sm text-emerald-100/85">
            <li><a href="/products.html" class="hover:text-white transition">All Products</a></li>
            <li><a href="/products.html?category=dog-products" class="hover:text-white transition">Dog Products</a></li>
            <li><a href="/products.html?category=cat-products" class="hover:text-white transition">Cat Products</a></li>
            <li><a href="/products.html?category=pet-toys" class="hover:text-white transition">Pet Toys</a></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold text-white mb-3 text-sm uppercase tracking-wider">Account</h4>
          <ul class="space-y-2 text-sm text-emerald-100/85">
            <li><a href="/cart.html" class="hover:text-white transition">Shopping Cart</a></li>
            <li><a href="/orders.html" class="hover:text-white transition">My Orders</a></li>
            <li><a href="/login.html" class="hover:text-white transition">Sign In</a></li>
          </ul>
        </div>
      </div>
      <div class="border-t border-white/15 py-5 text-center text-xs text-emerald-100/70">
        © ${new Date().getFullYear()} PawNest Pet Supplies. Made with love for pets.
      </div>
    </footer>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  renderNavbar();
  renderFooter();
});
