const express = require("express");
const postsRoutes = require("./posts");
const usersRoutes = require("./users");
const authRoutes = require("./auth");

const router = express.Router();

router.use("/posts", postsRoutes);
router.use("/users", usersRoutes);
router.use("/auth", authRoutes);

module.exports = router;
