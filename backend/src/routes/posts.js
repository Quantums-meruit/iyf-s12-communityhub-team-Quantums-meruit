const express = require("express");

const {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} = require("../controllers/postsController");

const {
  getPostComments,
  createComment,
  deleteComment,
} = require("../controllers/commentsController");

const validateRequired = require("../middleware/validate");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Public reads; authenticated members own their writes.
router.get("/:postId/comments", getPostComments);
router.post("/:postId/comments", protect, validateRequired(["content"]), createComment);
router.delete("/:postId/comments/:commentId", protect, deleteComment);

router.get("/", getAllPosts);
router.post("/", protect, validateRequired(["title", "content"]), createPost);
router.get("/:id", getPostById);
router.put("/:id", protect, validateRequired(["title", "content"]), updatePost);
router.delete("/:id", protect, deletePost);

module.exports = router;
