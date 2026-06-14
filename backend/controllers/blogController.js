const Blog = require("../models/Blog");
const Comment = require("../models/Comment");

// GET /api/blogs — all posts (with optional search), newest first.
const getBlogs = async (req, res) => {
  const { search } = req.query;
  const filter = {};
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { content: { $regex: search, $options: "i" } },
    ];
  }
  const blogs = await Blog.find(filter)
    .populate("author", "username")
    .sort({ createdAt: -1 });
  res.json(blogs);
};

// GET /api/blogs/:id — single post.
const getBlogById = async (req, res) => {
  const blog = await Blog.findById(req.params.id).populate("author", "username");
  if (!blog) return res.status(404).json({ message: "Blog not found" });
  res.json(blog);
};

// GET /api/blogs/mine — current user's posts (protected).
const getMyBlogs = async (req, res) => {
  const blogs = await Blog.find({ author: req.user._id }).sort({ createdAt: -1 });
  res.json(blogs);
};

// POST /api/blogs — create a post (protected).
const createBlog = async (req, res) => {
  const { title, content, coverImage } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: "Title and content are required" });
  }
  const blog = await Blog.create({
    title,
    content,
    coverImage: coverImage || undefined,
    author: req.user._id,
  });
  res.status(201).json(blog);
};

// PUT /api/blogs/:id — update own post (authorization check).
const updateBlog = async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.status(404).json({ message: "Blog not found" });

  // Only the author may edit.
  if (blog.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Not authorized to edit this post" });
  }

  const { title, content, coverImage } = req.body;
  if (title !== undefined) blog.title = title;
  if (content !== undefined) blog.content = content;
  if (coverImage !== undefined) blog.coverImage = coverImage;

  const updated = await blog.save();
  res.json(updated);
};

// DELETE /api/blogs/:id — delete own post (also removes its comments).
const deleteBlog = async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) return res.status(404).json({ message: "Blog not found" });

  if (blog.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Not authorized to delete this post" });
  }

  await blog.deleteOne();
  await Comment.deleteMany({ blog: blog._id }); // clean up related comments
  res.json({ message: "Blog deleted" });
};

module.exports = { getBlogs, getBlogById, getMyBlogs, createBlog, updateBlog, deleteBlog };
