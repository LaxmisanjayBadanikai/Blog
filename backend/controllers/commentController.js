const Comment = require("../models/Comment");
const Blog = require("../models/Blog");

// GET /api/comments/blog/:blogId — all comments for a blog post.
const getComments = async (req, res) => {
  const comments = await Comment.find({ blog: req.params.blogId })
    .populate("author", "username")
    .sort({ createdAt: -1 });
  res.json(comments);
};

// POST /api/comments/blog/:blogId — add a comment (protected).
const addComment = async (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ message: "Comment cannot be empty" });
  }

  const blog = await Blog.findById(req.params.blogId);
  if (!blog) return res.status(404).json({ message: "Blog not found" });

  const comment = await Comment.create({
    text: text.trim(),
    blog: blog._id,
    author: req.user._id,
  });

  // Return the comment with the author's username populated.
  const populated = await comment.populate("author", "username");
  res.status(201).json(populated);
};

// DELETE /api/comments/:id — delete own comment (authorization check).
const deleteComment = async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) return res.status(404).json({ message: "Comment not found" });

  if (comment.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Not authorized to delete this comment" });
  }

  await comment.deleteOne();
  res.json({ message: "Comment deleted" });
};

module.exports = { getComments, addComment, deleteComment };
