const express = require("express");
const authRoutes = require("./auth");
const postsRoutes = require("./posts");
const usersRoutes = require("./users");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/posts", postsRoutes);
router.use("/users", usersRoutes);

module.exports = router;
