const mongoose = require("mongoose");

// Comment collection. References both the parent Blog and the comment's author.
const commentSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    blog: { type: mongoose.Schema.Types.ObjectId, ref: "Blog", required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Comment", commentSchema);
