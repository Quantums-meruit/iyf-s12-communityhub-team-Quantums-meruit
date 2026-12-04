const express = require("express");
const cors = require("cors");
const apiRoutes = require("./routes");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Global middleware.
app.use(logger);

const configuredOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.NODE_ENV === "production" && configuredOrigins.length === 0) {
  throw new Error("CLIENT_ORIGIN must be configured in production");
}

if (process.env.NODE_ENV !== "production" && configuredOrigins.length === 0) {
  configuredOrigins.push("http://localhost:5173");
}

app.use(cors({
  origin(origin, callback) {
    if (!origin || configuredOrigins.includes(origin)) {
      return callback(null, true);
    }
    const error = new Error("Origin is not allowed by CORS");
    error.statusCode = 403;
    return callback(error);
  },
  credentials: true,
}));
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

// Keep the database smoke-test endpoint out of production deployments.
if (process.env.NODE_ENV !== "production") {
  app.use("/api/database-test", require("./routes/databaseTest"));
}

// API routes.
app.use("/api", apiRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Central error handler must be registered last.
app.use(errorHandler);

module.exports = app;
