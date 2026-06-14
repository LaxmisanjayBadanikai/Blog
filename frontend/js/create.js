/* ============================================================
   create.js — create OR edit a blog post.
   If ?id=... is present, it loads the post and switches to edit mode.
   ============================================================ */

const editId = getQueryParam("id");

async function initCreate() {
  const form = document.getElementById("blog-form");
  if (!form) return;
  if (!requireAuth()) return;

  // Edit mode: prefill the form with the existing post.
  if (editId) {
    document.getElementById("page-title").textContent = "Edit Blog Post";
    try {
      const blog = await api(`/blogs/${editId}`);
      const user = Auth.getUser();
      // Guard: only the author may edit.
      if (!blog.author || blog.author._id !== user._id) {
        toast("Not authorized to edit this post", "error");
        return setTimeout(() => (window.location.href = "home.html"), 800);
      }
      form.title.value = blog.title;
      form.content.value = blog.content;
      form.coverImage.value = blog.coverImage || "";
    } catch (err) {
      toast(err.message, "error");
    }
  }

  form.addEventListener("submit", submitBlog);
}

async function submitBlog(e) {
  e.preventDefault();
  const form = e.target;
  const title = form.title.value.trim();
  const content = form.content.value.trim();
  const coverImage = form.coverImage.value.trim();
  const err = document.getElementById("form-error");
  err.textContent = "";

  // Validation
  if (title.length < 3) return (err.textContent = "Title must be 3+ characters");
  if (content.length < 10) return (err.textContent = "Content must be 10+ characters");

  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true; btn.textContent = "Saving...";
  try {
    if (editId) {
      await api(`/blogs/${editId}`, { method: "PUT", auth: true, body: { title, content, coverImage } });
      toast("Blog updated", "success");
      setTimeout(() => (window.location.href = `blog.html?id=${editId}`), 700);
    } else {
      const blog = await api("/blogs", { method: "POST", auth: true, body: { title, content, coverImage } });
      toast("Blog published", "success");
      setTimeout(() => (window.location.href = `blog.html?id=${blog._id}`), 700);
    }
  } catch (e2) {
    err.textContent = e2.message;
    toast(e2.message, "error");
    btn.disabled = false; btn.textContent = "Publish";
  }
}

document.addEventListener("DOMContentLoaded", initCreate);
