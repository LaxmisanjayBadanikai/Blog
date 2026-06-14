const express = require("express");
const router = express.Router();
const {
  getBlogs,
  getBlogById,
  getMyBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
} = require("../controllers/blogController");
const { protect } = require("../middleware/authMiddleware");

// Specific route before "/:id" so "mine" isn't treated as an id.
router.get("/mine", protect, getMyBlogs);

router.get("/", getBlogs);
router.get("/:id", getBlogById);

// Protected (must be logged in)
router.post("/", protect, createBlog);
router.put("/:id", protect, updateBlog);
router.delete("/:id", protect, deleteBlog);

module.exports = router;
