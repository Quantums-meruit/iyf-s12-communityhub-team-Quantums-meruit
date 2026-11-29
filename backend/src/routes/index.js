const express = require("express");
const postsRoutes = require("./posts");
const usersRoutes = require("./users");

const router = express.Router();

router.use("/posts", postsRoutes);
router.use("/users", usersRoutes);

module.exports = router;
