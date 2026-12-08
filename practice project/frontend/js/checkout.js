/**
 * Checkout & Customer Orders History page logic.
 */
async function initCheckoutPage() {
  const root = document.getElementById("checkout-root");
  if (!root) return;

  if (!getToken()) {
    window.location.href = "/login.html?next=/checkout.html";
    return;
  }

  try {
    const cart = await apiRequest("/api/cart");
    if (!cart.items || cart.items.length === 0) {
      root.innerHTML = `
        <div class="card bg-base-100 p-10 text-center shadow-sm border border-base-200 max-w-md mx-auto">
          <h2 class="text-xl font-bold mb-2">Your cart is empty</h2>
          <p class="text-sm opacity-75 mb-6">Add some items before checking out.</p>
          <a href="/products.html" class="btn btn-primary">Shop Now</a>
        </div>
      `;
      return;
    }

    root.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form id="checkout-form" class="lg:col-span-2 card bg-base-100 p-6 lg:p-8 shadow-sm border border-base-200 gap-4">
          <h2 class="text-2xl font-bold">Shipping Details</h2>
          <div id="checkout-error" class="alert alert-error hidden text-sm"></div>
          <div class="form-control">
            <label class="label"><span class="label-text font-semibold">Full Shipping Address</span></label>
            <textarea id="shipping-address" rows="4" required minlength="5"
              placeholder="House/Apt #, Street, City, Postal Code, Phone"
              class="textarea textarea-bordered w-full"></textarea>
          </div>
          <button id="place-order-btn" type="submit" class="btn btn-primary btn-lg mt-2">
            Place Order (${formatPrice(cart.total_amount)})
          </button>
        </form>

        <div class="card bg-base-100 p-6 shadow-sm border border-base-200 h-fit">
          <h3 class="text-lg font-bold mb-4">Items in Order (${cart.total_items})</h3>
          <div class="flex flex-col gap-3">
            ${cart.items
              .map(
                (i) => `
              <div class="flex justify-between text-sm gap-2">
                <span class="truncate">${escapeHtml(i.product.name)} × ${i.quantity}</span>
                <span class="font-semibold shrink-0">${formatPrice(i.subtotal)}</span>
              </div>
            `
              )
              .join("")}
          </div>
          <div class="divider my-3"></div>
          <div class="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span class="text-primary">${formatPrice(cart.total_amount)}</span>
          </div>
        </div>
      </div>
    `;

    document.getElementById("checkout-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const shipping_address = document.getElementById("shipping-address").value.trim();
      const errBox = document.getElementById("checkout-error");
      const btn = document.getElementById("place-order-btn");

      errBox.classList.add("hidden");
      btn.disabled = true;
      btn.textContent = "Placing order...";

      try {
        const order = await apiRequest("/api/orders/checkout", {
          method: "POST",
          body: JSON.stringify({ shipping_address }),
        });
        showToast(`Order #${order.id} placed successfully!`);
        updateCartBadge();
        window.location.href = "/orders.html";
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove("hidden");
        btn.disabled = false;
        btn.textContent = `Place Order (${formatPrice(cart.total_amount)})`;
      }
    });
  } catch (err) {
    root.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
}

async function initOrdersPage() {
  const root = document.getElementById("orders-root");
  if (!root) return;

  if (!getToken()) {
    window.location.href = "/login.html?next=/orders.html";
    return;
  }

  try {
    const orders = await apiRequest("/api/orders/my");
    if (orders.length === 0) {
      root.innerHTML = `
        <div class="card bg-base-100 p-12 text-center shadow-sm border border-base-200 max-w-lg mx-auto">
          <div class="text-5xl mb-3">📦</div>
          <h2 class="text-xl font-bold mb-2">No orders yet</h2>
          <p class="text-sm opacity-75 mb-6">When you place an order, it will appear here with live status updates.</p>
          <a href="/products.html" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    const statusBadge = {
      pending: "badge-warning",
      processing: "badge-info",
      shipped: "badge-primary",
      delivered: "badge-success",
      cancelled: "badge-error",
    };

    root.innerHTML = orders
      .map(
        (o) => `
      <div class="card bg-base-100 shadow-sm border border-base-200 p-6">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-base-200">
          <div>
            <span class="font-bold text-lg">Order #${o.id}</span>
            <span class="text-xs opacity-60 ml-2">${new Date(o.created_at).toLocaleString()}</span>
          </div>
          <div class="flex items-center gap-3">
            <span class="badge ${statusBadge[o.status] || "badge-ghost"} uppercase text-xs font-semibold">${escapeHtml(o.status)}</span>
            <span class="font-bold text-primary text-lg">${formatPrice(o.total_amount)}</span>
          </div>
        </div>
        <div class="py-3 flex flex-col gap-2">
          ${o.items
            .map(
              (item) => `
            <div class="flex justify-between text-sm">
              <span>${escapeHtml(item.product ? item.product.name : `Product #${item.product_id}`)} ${item.selected_color ? `(${escapeHtml(item.selected_color)})` : ""} × ${item.quantity}</span>
              <span class="font-medium">${formatPrice(item.subtotal)}</span>
            </div>
          `
            )
            .join("")}
        </div>
        <div class="text-xs opacity-70 pt-2 border-t border-base-200">
          <strong>Shipping to:</strong> ${escapeHtml(o.shipping_address)}
        </div>
      </div>
    `
      )
      .join("");
  } catch (err) {
    root.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initCheckoutPage();
  initOrdersPage();
});
