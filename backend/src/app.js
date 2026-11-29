const express = require("express");
const apiRoutes = require("./routes");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Global middleware.
app.use(logger);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to the CommunityHub API!");
});

app.get("/about", (req, res) => {
  res.send("CommunityHub API - A platform for connecting communities.");
});

app.get("/old-page", (req, res) => {
  res.redirect("/new-page");
});

app.get("/new-page", (req, res) => {
  res.send("You have reached the new page.");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/time", (req, res) => {
  res.json({
    currentTime: new Date().toISOString(),
  });
});

// API routes.
app.use("/api", apiRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Central error handler must be registered last.
app.use(errorHandler);

module.exports = app;
