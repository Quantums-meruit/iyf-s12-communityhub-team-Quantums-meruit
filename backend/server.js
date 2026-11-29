
const express = require("express");

// Create an Express application
const app = express();

// Define the port where the server will listen
const PORT = 3000;

// Handle GET requests to the root URL
app.get("/", (req, res) => {
  res.send("Welcome to the CommunityHub API!");
});

// Handle GET requests to the about page
app.get("/about", (req, res) => {
  res.send("CommunityHub API - A platform for connecting communities.");
});

// Handle requests for a specific post using its ID
app.get("/posts/:id", (req, res) => {
  const postId = req.params.id;

  res.json({
    message: "Post retrieved successfully",
    postId: postId,
  });
});

// Return the current server date and time
app.get("/api/time", (req, res) => {
  res.json({
    currentTime: new Date().toISOString(),
  });
});

// Start the server and listen for incoming requests
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
