const express = require("express");

// Create an Express application
const app = express();

// Define the port where the server will listen
const PORT = 3000;

// Handle GET requests to the root URL
app.get("/", (req, res) => {
  res.send("Welcome to the CommunityHub API!");
});

// Start the server and listen for incoming requests
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});