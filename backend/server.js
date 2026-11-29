
const express = require("express");

const app = express();
const PORT = 3000;

// Allow Express to read JSON request bodies
app.use(express.json());

// Temporary in-memory posts data
let posts = [
  {
    id: 1,
    title: "Welcome to CommunityHub",
    content: "Our community platform is now running!",
    author: "amina",
    likes: 0,
  },
  {
    id: 2,
    title: "Learning Backend Development",
    content: "Today we are learning Node.js and Express.",
    author: "brian",
    likes: 0,
  },
];

// Generate the next available post ID
const getNextId = () => {
  return posts.length > 0
    ? Math.max(...posts.map((post) => post.id)) + 1
    : 1;
};

// Welcome route
app.get("/", (req, res) => {
  res.send("Welcome to the CommunityHub API!");
});

// About route
app.get("/about", (req, res) => {
  res.send("CommunityHub API - A platform for connecting communities.");
});

// Return current server date and time
app.get("/api/time", (req, res) => {
  res.json({
    currentTime: new Date().toISOString(),
  });
});

// Demonstrate route parameters
app.get("/posts/:id", (req, res) => {
  res.json({
    message: "Post retrieved successfully",
    postId: req.params.id,
  });
});

// Demonstrate query string parameters
app.get("/search", (req, res) => {
  const { author, limit } = req.query;

  res.json({
    message: "Search parameters received",
    author: author || "All authors",
    limit: limit || "No limit specified",
  });
});

// GET all posts
app.get("/api/posts", (req, res) => {
  res.status(200).json(posts);
});

// GET one post by ID
app.get("/api/posts/:id", (req, res) => {
  const postId = Number(req.params.id);
  const post = posts.find((item) => item.id === postId);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  res.status(200).json(post);
});

// CREATE a new post
app.post("/api/posts", (req, res) => {
  const { title, content, author } = req.body;

  if (!title || !content || !author) {
    return res.status(400).json({
      error: "Title, content and author are required",
    });
  }

  const newPost = {
    id: getNextId(),
    title,
    content,
    author,
    likes: 0,
  };

  posts.push(newPost);

  res.status(201).json(newPost);
});

// UPDATE an existing post
app.put("/api/posts/:id", (req, res) => {
  const postId = Number(req.params.id);
  const post = posts.find((item) => item.id === postId);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const { title, content, author } = req.body;

  if (!title || !content || !author) {
    return res.status(400).json({
      error: "Title, content and author are required",
    });
  }

  // Update the existing post
  post.title = title;
  post.content = content;
  post.author = author;

  res.status(200).json(post);
});

// DELETE a post
app.delete("/api/posts/:id", (req, res) => {
  const postId = Number(req.params.id);
  const postIndex = posts.findIndex((item) => item.id === postId);

  if (postIndex === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const deletedPost = posts.splice(postIndex, 1)[0];

  res.status(200).json({
    message: "Post deleted successfully",
    post: deletedPost,
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
