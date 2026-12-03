const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

// Development-only smoke check: write, read, then remove a temporary record.
router.post("/", async (_req, res, next) => {
  const collection = mongoose.connection.collection("databasechecks");
  const _id = new mongoose.Types.ObjectId();
  const createdAt = new Date();

  try {
    await collection.insertOne({ _id, createdAt });
    const record = await collection.findOne({ _id });

    if (!record) {
      await collection.deleteOne({ _id });
      return res.status(500).json({ error: "Database read-back failed" });
    }

    await collection.deleteOne({ _id });

    return res.status(200).json({
      status: "OK",
      message: "MongoDB write and read succeeded",
      record: {
        id: record._id.toString(),
        createdAt: record.createdAt,
      },
    });
  } catch (error) {
    await collection.deleteOne({ _id }).catch(() => {});
    return next(error);
  }
});

module.exports = router;
