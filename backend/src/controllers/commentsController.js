const {
  posts,
  comments,
  getNextCommentId,
} = require("../data/store");

// GET /api/posts/:postId/comments
const getPostComments = (req, res) => {
  const postId = Number(req.params.postId);
  const post = posts.find((item) => item.id === postId);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const postComments = comments.filter(
    (comment) => comment.postId === postId
  );

  res.status(200).json(postComments);
};

// POST /api/posts/:postId/comments
const createComment = (req, res) => {
  const postId = Number(req.params.postId);
  const post = posts.find((item) => item.id === postId);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const { author, content } = req.body;

  if (
    typeof author !== "string" ||
    !author.trim() ||
    typeof content !== "string" ||
    !content.trim()
  ) {
    return res.status(400).json({
      error: "Author and comment content are required",
    });
  }

  const newComment = {
    id: getNextCommentId(),
    postId,
    author: author.trim(),
    content: content.trim(),
  };

  comments.push(newComment);

  res.status(201).json(newComment);
};

// DELETE /api/posts/:postId/comments/:commentId
const deleteComment = (req, res) => {
  const postId = Number(req.params.postId);
  const commentId = Number(req.params.commentId);

  const post = posts.find((item) => item.id === postId);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const commentIndex = comments.findIndex(
    (comment) => comment.id === commentId && comment.postId === postId
  );

  if (commentIndex === -1) {
    return res.status(404).json({ error: "Comment not found" });
  }

  const deletedComment = comments.splice(commentIndex, 1)[0];

  res.status(200).json({
    message: "Comment deleted successfully",
    comment: deletedComment,
  });
};

module.exports = {
  getPostComments,
  createComment,
  deleteComment,
};
