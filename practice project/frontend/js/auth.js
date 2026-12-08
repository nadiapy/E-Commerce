/**
 * Authentication page handlers (Login & Register).
 */
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;
      const errBox = document.getElementById("auth-error");
      const btn = document.getElementById("login-submit");

      errBox.classList.add("hidden");
      btn.disabled = true;
      btn.textContent = "Signing in...";

      try {
        const data = await apiRequest("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        saveAuth(data.access_token, data.user);
        showToast(`Welcome back, ${data.user.full_name}!`);
        const params = new URLSearchParams(window.location.search);
        const next = params.get("next");
        if (next) {
          window.location.href = next;
        } else if (data.user.role === "admin") {
          window.location.href = "/admin/dashboard.html";
        } else {
          window.location.href = "/index.html";
        }
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove("hidden");
      } finally {
        btn.disabled = false;
        btn.textContent = "Sign In";
      }
    });
  }

  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const full_name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      const password = document.getElementById("reg-password").value;
      const errBox = document.getElementById("auth-error");
      const btn = document.getElementById("reg-submit");

      errBox.classList.add("hidden");
      btn.disabled = true;
      btn.textContent = "Creating account...";

      try {
        const data = await apiRequest("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({ full_name, email, password }),
        });
        saveAuth(data.access_token, data.user);
        showToast("Account created! Welcome to PawNest.");
        window.location.href = "/index.html";
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove("hidden");
      } finally {
        btn.disabled = false;
        btn.textContent = "Create Account";
      }
    });
  }
});
