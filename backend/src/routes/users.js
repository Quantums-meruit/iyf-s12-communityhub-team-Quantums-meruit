const express = require("express");

const {
  getAllUsers,
  getUserById,
  createUser,
} = require("../controllers/usersController");

const validateRequired = require("../middleware/validate");

const router = express.Router();

router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.post("/", validateRequired(["name", "email"]), createUser);

module.exports = router;
