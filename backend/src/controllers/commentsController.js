const Post = require("../models/Post");
const Comment = require("../models/Comment");
const { nextId } = require("../models/Counter");
const parseNumericId = require("../utils/numericId");

const serializeComment = (comment) => comment.toJSON();

const getPostComments = async (req, res, next) => {
  try {
    const postId = parseNumericId(req.params.postId);
    if (postId === null) return res.status(404).json({ error: "Post not found" });

    const post = await Post.findOne({ id: postId });
    if (!post) return res.status(404).json({ error: "Post not found" });

    const comments = await Comment.find({ postId }).sort({ id: 1 });
    res.status(200).json(comments.map(serializeComment));
  } catch (error) {
    next(error);
  }
};

const createComment = async (req, res, next) => {
  try {
    const postId = parseNumericId(req.params.postId);
    if (postId === null) return res.status(404).json({ error: "Post not found" });

    const post = await Post.findOne({ id: postId });
    if (!post) return res.status(404).json({ error: "Post not found" });

    const { content } = req.body;
    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({ error: "Comment content is required" });
    }

    const comment = await Comment.create({
      id: await nextId("comment"),
      postId,
      author: req.user.username || req.user.name,
      authorId: req.user._id,
      content: content.trim(),
    });
    res.status(201).json(serializeComment(comment));
  } catch (error) {
    next(error);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    const postId = parseNumericId(req.params.postId);
    const commentId = parseNumericId(req.params.commentId);
    if (postId === null) return res.status(404).json({ error: "Post not found" });

    const post = await Post.findOne({ id: postId });
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (commentId === null) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const comment = await Comment.findOneAndDelete({
      id: commentId,
      postId,
      authorId: req.user._id,
    });
    if (!comment) return res.status(404).json({ error: "Comment not found" });

    res.status(200).json({
      message: "Comment deleted successfully",
      comment: serializeComment(comment),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPostComments,
  createComment,
  deleteComment,
};
