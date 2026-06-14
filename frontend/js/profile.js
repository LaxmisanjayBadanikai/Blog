/* ============================================================
   profile.js — show username, post & comment counts,
   and a list of the user's own posts.
   ============================================================ */

async function loadProfile() {
  if (!document.getElementById("profile-header")) return;
  if (!requireAuth()) return;

  try {
    const profile = await api("/auth/profile", { auth: true });
    document.getElementById("avatar").textContent = profile.username.charAt(0).toUpperCase();
    document.getElementById("username").textContent = profile.username;
    document.getElementById("email").textContent = profile.email;
    document.getElementById("post-count").textContent = profile.postCount;
    document.getElementById("comment-count").textContent = profile.commentCount;
    document.getElementById("joined").textContent = "Joined " + formatDate(profile.createdAt);
  } catch (err) {
    toast(err.message, "error");
  }

  loadMyBlogs();
}

async function loadMyBlogs() {
  const list = document.getElementById("my-blogs");
  showSpinner(list);
  try {
    const blogs = await api("/blogs/mine", { auth: true });
    if (blogs.length === 0) {
      list.innerHTML = `<div class="empty-state"><p>You haven't written any posts yet.</p>
        <a href="create.html" class="btn btn-primary" style="margin-top:12px">Write your first post</a></div>`;
      return;
    }
    list.innerHTML = `<div class="blog-grid">${blogs
      .map(
        (b) => `
        <a class="blog-card" href="blog.html?id=${b._id}">
          <img src="${b.coverImage}" alt="" onerror="this.src='https://via.placeholder.com/400x200?text=Blog'">
          <div class="body">
            <h3>${escapeHtml(b.title)}</h3>
            <p class="excerpt">${escapeHtml(b.content.slice(0, 100))}...</p>
            <div class="meta"><span>${formatDate(b.createdAt)}</span></div>
          </div>
        </a>`
      )
      .join("")}</div>`;
  } catch (err) {
    list.innerHTML = `<p class="empty-state">${err.message}</p>`;
  }
}

document.addEventListener("DOMContentLoaded", loadProfile);
