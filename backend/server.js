require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/database");
const seedDatabase = require("./src/models/seed");

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";

const startServer = async () => {
  try {
    await connectDB();

    if (process.env.SEED_DATABASE === "true") {
      await seedDatabase();
      console.log("Database seed complete");
    }

    return app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log(`Running in ${NODE_ENV} mode`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    await require("mongoose").disconnect().catch(() => {});
    throw error;
  }
};

if (require.main === module) {
  startServer().catch(() => {
    process.exitCode = 1;
  });
}

module.exports = startServer;
