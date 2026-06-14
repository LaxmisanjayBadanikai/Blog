/* ============================================================
   api.js — shared helpers for every page:
   base URL, auth storage, fetch wrapper, toast, spinner, navbar.
   ============================================================ */

const API_BASE = "/api";

/* ---------- Auth/session ---------- */
const Auth = {
  getToken: () => localStorage.getItem("token"),
  getUser: () => JSON.parse(localStorage.getItem("user") || "null"),
  save: (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem(
      "user",
      JSON.stringify({ _id: data._id, username: data.username, email: data.email })
    );
  },
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "index.html";
  },
};

/* ---------- Fetch wrapper ----------
   Attaches the JWT automatically; throws on non-2xx with the server message. */
async function api(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth && Auth.getToken()) headers.Authorization = `Bearer ${Auth.getToken()}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

/* ---------- Toast ---------- */
function toast(message, type = "info") {
  let c = document.getElementById("toast-container");
  if (!c) { c = document.createElement("div"); c.id = "toast-container"; document.body.appendChild(c); }
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  c.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

/* ---------- Spinner ---------- */
function showSpinner(target) { if (target) target.innerHTML = '<div class="spinner"></div>'; }

/* ---------- Helpers ---------- */
function formatDate(d) { return new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); }
function escapeHtml(str = "") {
  return str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}
function getQueryParam(name) { return new URLSearchParams(window.location.search).get(name); }

/* ---------- Navbar ---------- */
function renderNavbar() {
  const nav = document.getElementById("navbar");
  if (!nav) return;
  const user = Auth.getUser();

  let links = `
    <li><a href="index.html">Home</a></li>
    <li><a href="home.html">Blogs</a></li>`;
  if (user) {
    links += `
      <li><a href="create.html">Write</a></li>
      <li><a href="profile.html">Profile</a></li>
      <li><a href="#" id="logout-link">Logout</a></li>`;
  } else {
    links += `
      <li><a href="login.html">Login</a></li>
      <li><a href="register.html" class="btn btn-primary btn-sm">Sign Up</a></li>`;
  }

  nav.innerHTML = `
    <div class="container">
      <a href="index.html" class="logo">Blog<span>Sphere</span></a>
      <button class="nav-toggle" id="nav-toggle">&#9776;</button>
      <ul class="nav-links" id="nav-links">${links}</ul>
    </div>`;

  document.getElementById("nav-toggle").onclick = () =>
    document.getElementById("nav-links").classList.toggle("open");
  const lo = document.getElementById("logout-link");
  if (lo) lo.onclick = (e) => { e.preventDefault(); Auth.logout(); };
}

/* ---------- Require login ---------- */
function requireAuth() {
  if (!Auth.getToken()) {
    toast("Please log in first", "error");
    setTimeout(() => (window.location.href = "login.html"), 800);
    return false;
  }
  return true;
}

document.addEventListener("DOMContentLoaded", renderNavbar);
