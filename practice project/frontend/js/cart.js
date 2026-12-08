/**
 * Shopping Cart page logic.
 */
async function loadCartPage() {
  const root = document.getElementById("cart-root");
  if (!root) return;

  if (!getToken()) {
    root.innerHTML = `
      <div class="card bg-base-100 p-10 text-center shadow-sm border border-base-200 max-w-md mx-auto">
        <h2 class="text-xl font-bold mb-2">Sign in to view your cart</h2>
        <p class="text-sm opacity-75 mb-6">Your PawNest cart is saved securely to your account.</p>
        <a href="/login.html?next=/cart.html" class="btn btn-primary">Sign In</a>
      </div>
    `;
    return;
  }

  try {
    const cart = await apiRequest("/api/cart");
    renderCart(cart);
  } catch (err) {
    root.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
}

function renderCart(cart) {
  const root = document.getElementById("cart-root");
  if (!cart.items || cart.items.length === 0) {
    root.innerHTML = `
      <div class="card bg-base-100 p-12 text-center shadow-sm border border-base-200 max-w-lg mx-auto">
        <div class="text-5xl mb-3">🛒</div>
        <h2 class="text-xl font-bold mb-2">Your cart is empty</h2>
        <p class="text-sm opacity-75 mb-6">Looks like your furry, feathered, or finned friend hasn't picked anything yet!</p>
        <a href="/products.html" class="btn btn-primary">Browse Pet Supplies</a>
      </div>
    `;
    updateCartBadge();
    return;
  }

  root.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 flex flex-col gap-4">
        ${cart.items
          .map((item) => {
            const img =
              (item.product.images && item.product.images[0]) ||
              "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=300";
            return `
              <div class="card card-side bg-base-100 shadow-sm border border-base-200 p-4 items-center gap-4">
                <img src="${escapeHtml(img)}" alt="${escapeHtml(item.product.name)}" class="w-24 h-24 rounded-xl object-cover shrink-0" />
                <div class="flex-1 min-w-0">
                  <a href="/product-detail.html?id=${item.product_id}" class="font-bold text-base hover:text-primary">
                    ${escapeHtml(item.product.name)}
                  </a>
                  ${
                    item.selected_color
                      ? `<p class="text-xs opacity-70">Variant: ${escapeHtml(item.selected_color)}</p>`
                      : ""
                  }
                  <p class="text-sm text-primary font-semibold mt-1">${formatPrice(item.product.price)} each</p>
                </div>
                <div class="flex items-center gap-2">
                  <button class="btn btn-xs btn-outline" onclick="changeCartQty(${item.id}, ${item.quantity - 1})">−</button>
                  <span class="w-8 text-center font-semibold">${item.quantity}</span>
                  <button class="btn btn-xs btn-outline" onclick="changeCartQty(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <div class="text-right min-w-[80px]">
                  <div class="font-bold">${formatPrice(item.subtotal)}</div>
                  <button class="btn btn-ghost btn-xs text-error mt-1" onclick="removeCartItem(${item.id})">Remove</button>
                </div>
              </div>
            `;
          })
          .join("")}
        <div class="flex justify-end">
          <button class="btn btn-ghost btn-sm text-error" onclick="clearUserCart()">Clear Cart</button>
        </div>
      </div>

      <div class="card bg-base-100 shadow-sm border border-base-200 p-6 h-fit">
        <h2 class="text-xl font-bold mb-4">Order Summary</h2>
        <div class="flex justify-between text-sm mb-2">
          <span>Items (${cart.total_items})</span>
          <span>${formatPrice(cart.total_amount)}</span>
        </div>
        <div class="flex justify-between text-sm mb-4">
          <span>Shipping</span>
          <span class="text-success font-medium">Free</span>
        </div>
        <div class="divider my-2"></div>
        <div class="flex justify-between text-lg font-bold mb-6">
          <span>Total</span>
          <span class="text-primary">${formatPrice(cart.total_amount)}</span>
        </div>
        <a href="/checkout.html" class="btn btn-primary w-full">Proceed to Checkout</a>
      </div>
    </div>
  `;
  updateCartBadge();
}

async function changeCartQty(itemId, newQty) {
  if (newQty <= 0) {
    return removeCartItem(itemId);
  }
  try {
    const cart = await apiRequest(`/api/cart/items/${itemId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity: newQty }),
    });
    renderCart(cart);
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function removeCartItem(itemId) {
  try {
    const cart = await apiRequest(`/api/cart/items/${itemId}`, {
      method: "DELETE",
    });
    showToast("Item removed");
    renderCart(cart);
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function clearUserCart() {
  try {
    const cart = await apiRequest("/api/cart", { method: "DELETE" });
    showToast("Cart cleared");
    renderCart(cart);
  } catch (err) {
    showToast(err.message, "error");
  }
}

document.addEventListener("DOMContentLoaded", loadCartPage);
