const mongoose = require("mongoose");

// Blog collection. `author` references the User who created it (ObjectId relationship).
const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    coverImage: {
      type: String,
      default: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800",
    },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Blog", blogSchema);
