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

const router = express.Router();

// Comments belonging to a post.
router.get("/:postId/comments", getPostComments);
router.post(
  "/:postId/comments",
  validateRequired(["author", "content"]),
  createComment
);
router.delete("/:postId/comments/:commentId", deleteComment);

// Posts CRUD.
router.get("/", getAllPosts);
router.post("/", validateRequired(["title", "content", "author"]), createPost);
router.get("/:id", getPostById);
router.put(
  "/:id",
  validateRequired(["title", "content", "author"]),
  updatePost
);
router.delete("/:id", deletePost);

module.exports = router;
