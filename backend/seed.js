// Seed script: creates sample users, blogs, and comments.
// Run with: npm run seed
require("dotenv").config();
const connectDB = require("./config/db");
const User = require("./models/User");
const Blog = require("./models/Blog");
const Comment = require("./models/Comment");

const seed = async () => {
  try {
    await connectDB();
    await User.deleteMany({});
    await Blog.deleteMany({});
    await Comment.deleteMany({});

    // Create users (passwords hashed by the model hook)
    const alice = await User.create({ username: "alice", email: "alice@blog.com", password: "alice123" });
    const bob = await User.create({ username: "bob", email: "bob@blog.com", password: "bob123" });

    // Create blogs
    const blog1 = await Blog.create({
      title: "Getting Started with Node.js",
      content:
        "Node.js lets you run JavaScript on the server. In this post we cover the event loop, npm, and building your first Express server. It's a great foundation for full-stack development.",
      author: alice._id,
    });
    const blog2 = await Blog.create({
      title: "Why MongoDB Pairs Well with Node",
      content:
        "MongoDB stores documents as JSON-like data, which feels natural in JavaScript. With Mongoose you get schemas, validation, and relationships using ObjectId references.",
      author: bob._id,
    });
    await Blog.create({
      title: "Understanding JWT Authentication",
      content:
        "JSON Web Tokens let your API stay stateless. The server signs a token on login, the client stores it, and sends it on each request. Middleware verifies it before granting access.",
      author: alice._id,
    });

    // Create comments
    await Comment.create({ text: "Great intro, thanks!", blog: blog1._id, author: bob._id });
    await Comment.create({ text: "Very helpful for beginners.", blog: blog2._id, author: alice._id });

    console.log("Seed complete!");
    console.log("Login: alice@blog.com / alice123");
    console.log("Login: bob@blog.com / bob123");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
