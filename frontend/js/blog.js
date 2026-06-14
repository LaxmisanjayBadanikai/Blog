/* ============================================================
   blog.js — single blog details, owner edit/delete,
   plus comments (view, add, delete own).
   ============================================================ */

const blogId = getQueryParam("id");
let currentBlog = null;

async function loadBlog() {
  const wrap = document.getElementById("blog-content");
  if (!wrap || !blogId) {
    if (wrap) wrap.innerHTML = '<p class="empty-state">Blog not found.</p>';
    return;
  }
  showSpinner(wrap);
  try {
    currentBlog = await api(`/blogs/${blogId}`);
    renderBlog();
    loadComments();
  } catch (err) {
    wrap.innerHTML = `<p class="empty-state">${err.message}</p>`;
  }
}

function renderBlog() {
  const wrap = document.getElementById("blog-content");
  const b = currentBlog;
  const user = Auth.getUser();
  const isOwner = user && b.author && b.author._id === user._id;

  wrap.innerHTML = `
    <article class="article">
      <img src="${b.coverImage}" alt="" onerror="this.src='https://via.placeholder.com/800x360?text=Blog'">
      <div class="article-body">
        <h1>${escapeHtml(b.title)}</h1>
        <div class="meta">By <strong>${b.author ? escapeHtml(b.author.username) : "Unknown"}</strong> · ${formatDate(b.createdAt)}</div>
        <div class="content">${escapeHtml(b.content)}</div>
        ${
          isOwner
            ? `<div class="owner-actions">
                 <a href="create.html?id=${b._id}" class="btn btn-outline">Edit</a>
                 <button class="btn btn-danger" onclick="deleteBlog()">Delete</button>
               </div>`
            : ""
        }
      </div>
    </article>`;
}

async function deleteBlog() {
  if (!confirm("Delete this blog post?")) return;
  try {
    await api(`/blogs/${blogId}`, { method: "DELETE", auth: true });
    toast("Blog deleted", "success");
    setTimeout(() => (window.location.href = "home.html"), 700);
  } catch (err) { toast(err.message, "error"); }
}

/* ---------- Comments ---------- */
async function loadComments() {
  const list = document.getElementById("comments-list");
  showSpinner(list);
  try {
    const comments = await api(`/comments/blog/${blogId}`);
    renderComments(comments);
  } catch (err) {
    list.innerHTML = `<p class="empty-state">${err.message}</p>`;
  }
}

function renderComments(comments) {
  const list = document.getElementById("comments-list");
  document.getElementById("comments-count").textContent = comments.length;
  if (comments.length === 0) {
    list.innerHTML = '<p class="empty-state">No comments yet. Be the first!</p>';
    return;
  }
  const user = Auth.getUser();
  list.innerHTML = comments
    .map((c) => {
      const isOwner = user && c.author && c.author._id === user._id;
      return `
      <div class="comment">
        <div class="head">
          <span class="author">${c.author ? escapeHtml(c.author.username) : "Unknown"}</span>
          <span class="date">${formatDate(c.createdAt)}</span>
        </div>
        <p>${escapeHtml(c.text)}</p>
        ${isOwner ? `<button class="btn btn-danger btn-sm" style="margin-top:8px" onclick="deleteComment('${c._id}')">Delete</button>` : ""}
      </div>`;
    })
    .join("");
}

async function addComment(e) {
  e.preventDefault();
  if (!requireAuth()) return;
  const input = e.target.text;
  const text = input.value.trim();
  if (!text) return toast("Comment cannot be empty", "error");

  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  try {
    await api(`/comments/blog/${blogId}`, { method: "POST", auth: true, body: { text } });
    input.value = "";
    toast("Comment added", "success");
    loadComments();
  } catch (err) { toast(err.message, "error"); }
  finally { btn.disabled = false; }
}

async function deleteComment(id) {
  if (!confirm("Delete this comment?")) return;
  try {
    await api(`/comments/${id}`, { method: "DELETE", auth: true });
    toast("Comment deleted", "success");
    loadComments();
  } catch (err) { toast(err.message, "error"); }
}

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("blog-content")) return;
  loadBlog();

  // Show the comment form only when logged in.
  const formWrap = document.getElementById("comment-form-wrap");
  if (Auth.getToken()) {
    formWrap.querySelector("form").addEventListener("submit", addComment);
  } else {
    formWrap.innerHTML = '<p class="muted">Please <a href="login.html" style="color:var(--primary)">log in</a> to comment.</p>';
  }
});
