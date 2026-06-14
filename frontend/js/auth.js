/* ============================================================
   auth.js — register & login form logic + validation.
   ============================================================ */

function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

/* ---------- Login ---------- */
function initLogin() {
  const form = document.getElementById("login-form");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value;
    const err = document.getElementById("form-error");
    err.textContent = "";

    if (!isValidEmail(email)) return (err.textContent = "Enter a valid email");
    if (password.length < 6) return (err.textContent = "Password must be 6+ characters");

    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Logging in...";
    try {
      const data = await api("/auth/login", { method: "POST", body: { email, password } });
      Auth.save(data);
      toast("Welcome back, " + data.username, "success");
      setTimeout(() => (window.location.href = "home.html"), 600);
    } catch (e2) {
      err.textContent = e2.message;
      toast(e2.message, "error");
    } finally { btn.disabled = false; btn.textContent = "Login"; }
  });
}

/* ---------- Register ---------- */
function initRegister() {
  const form = document.getElementById("register-form");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = form.username.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;
    const confirm = form.confirm.value;
    const err = document.getElementById("form-error");
    err.textContent = "";

    if (username.length < 3) return (err.textContent = "Username must be 3+ characters");
    if (!isValidEmail(email)) return (err.textContent = "Enter a valid email");
    if (password.length < 6) return (err.textContent = "Password must be 6+ characters");
    if (password !== confirm) return (err.textContent = "Passwords do not match");

    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Creating account...";
    try {
      const data = await api("/auth/register", { method: "POST", body: { username, email, password } });
      Auth.save(data);
      toast("Account created!", "success");
      setTimeout(() => (window.location.href = "home.html"), 600);
    } catch (e2) {
      err.textContent = e2.message;
      toast(e2.message, "error");
    } finally { btn.disabled = false; btn.textContent = "Sign Up"; }
  });
}

document.addEventListener("DOMContentLoaded", () => { initLogin(); initRegister(); });
