const express = require("express");
const router = express.Router();
const { getComments, addComment, deleteComment } = require("../controllers/commentController");
const { protect } = require("../middleware/authMiddleware");

// Comments for a specific blog
router.get("/blog/:blogId", getComments);
router.post("/blog/:blogId", protect, addComment);

// Delete a single comment (owner only)
router.delete("/:id", protect, deleteComment);

module.exports = router;
