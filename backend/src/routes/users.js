const express = require("express");

const {
  getAllUsers,
  getUserById,
  getUserPosts,
  createUser,
  getMyProfile,
  updateMyProfile,
} = require("../controllers/usersController");

const validateRequired = require("../middleware/validate");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/me", protect, getMyProfile);
router.patch("/me", protect, updateMyProfile);
router.put("/me", protect, updateMyProfile);
router.get("/", getAllUsers);
router.get("/:id/posts", getUserPosts);
router.get("/:id", getUserById);
router.post("/", validateRequired(["name", "email"]), createUser);

module.exports = router;
