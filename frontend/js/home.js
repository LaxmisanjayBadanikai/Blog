/* ============================================================
   home.js — list all blogs as cards + search.
   ============================================================ */

async function loadBlogs() {
  const grid = document.getElementById("blog-grid");
  if (!grid) return;
  const search = document.getElementById("search-input")?.value.trim() || "";

  showSpinner(grid);
  try {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    const blogs = await api(`/blogs${query}`);
    if (blogs.length === 0) {
      grid.innerHTML = '<p class="empty-state">No blog posts found.</p>';
      return;
    }
    grid.innerHTML = blogs.map(blogCard).join("");
  } catch (err) {
    grid.innerHTML = `<p class="empty-state">${err.message}</p>`;
  }
}

// Card template. Content is escaped + truncated into an excerpt.
function blogCard(b) {
  const excerpt = escapeHtml(b.content.slice(0, 120)) + (b.content.length > 120 ? "..." : "");
  const author = b.author ? escapeHtml(b.author.username) : "Unknown";
  return `
    <a class="blog-card" href="blog.html?id=${b._id}">
      <img src="${b.coverImage}" alt="" onerror="this.src='https://via.placeholder.com/400x200?text=Blog'">
      <div class="body">
        <h3>${escapeHtml(b.title)}</h3>
        <p class="excerpt">${excerpt}</p>
        <div class="meta"><span>By ${author}</span><span>${formatDate(b.createdAt)}</span></div>
      </div>
    </a>`;
}

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("blog-grid")) return;
  loadBlogs();
  let timer;
  document.getElementById("search-input")?.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(loadBlogs, 350);
  });
});
