const express = require("express");
const postsRoutes = require("./routes/posts");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to the CommunityHub API!");
});

app.get("/about", (req, res) => {
  res.send("CommunityHub API - A platform for connecting communities.");
});

app.get("/api/time", (req, res) => {
  res.json({
    currentTime: new Date().toISOString(),
  });
});

app.use("/api/posts", postsRoutes);

module.exports = app;
