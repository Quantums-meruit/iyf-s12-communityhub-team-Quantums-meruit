const Post = require("../models/Post");
const Comment = require("../models/Comment");
const { nextId } = require("../models/Counter");
const parseNumericId = require("../utils/numericId");

const serializePost = (post) => post.toJSON();

const getAllPosts = async (req, res, next) => {
  try {
    const {
      author,
      search,
      page = "1",
      limit = "10",
      sort = "id",
      order = "asc",
    } = req.query;

    if ((author !== undefined && typeof author !== "string") ||
        (search !== undefined && typeof search !== "string") ||
        typeof sort !== "string" || typeof order !== "string") {
      return res.status(400).json({ error: "Invalid query parameter." });
    }

    const allowedSortFields = ["id", "title", "author", "likes", "newest", "popular"];
    if (!allowedSortFields.includes(sort)) {
      return res.status(400).json({
        error: "Invalid sort field. Use id, title, author, likes, newest, popular.",
      });
    }

    if (!["asc", "desc"].includes(order)) {
      return res.status(400).json({ error: "Invalid sort order. Use asc or desc." });
    }

    const pageNumber = Number(page);
    const pageSize = Number(limit);
    if (!Number.isInteger(pageNumber) || !Number.isInteger(pageSize) ||
        pageNumber < 1 || pageSize < 1 || pageSize > 100) {
      return res.status(400).json({
        error: "Page must be positive and limit must be between 1 and 100.",
      });
    }

    const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const filter = {};
    if (author) filter.author = new RegExp(`^${escapeRegex(author)}$`, "i");
    if (search) {
      const term = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ title: term }, { content: term }];
    }

    const effectiveOrder = req.query.order === undefined && ["newest", "popular"].includes(sort)
      ? "desc"
      : order;
    const mongoSortField = sort === "newest" ? "createdAt" : sort === "popular" ? "likes" : sort;
    const mongoSort = { [mongoSortField]: effectiveOrder === "asc" ? 1 : -1 };

    const total = await Post.countDocuments(filter);
    const posts = await Post.find(filter)
      .sort(mongoSort)
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    res.status(200).json({
      total,
      page: pageNumber,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize),
      posts: posts.map(serializePost),
    });
  } catch (error) {
    next(error);
  }
};

const getPostById = async (req, res, next) => {
  try {
    const postId = parseNumericId(req.params.id);
    if (postId === null) return res.status(404).json({ error: "Post not found" });

    const post = await Post.findOne({ id: postId });
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.status(200).json(serializePost(post));
  } catch (error) {
    next(error);
  }
};

const createPost = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required" });
    }

    const post = await Post.create({
      id: await nextId("post"),
      title,
      content,
      author: req.user.username || req.user.name,
      authorId: req.user._id,
      likes: 0,
    });
    res.status(201).json(serializePost(post));
  } catch (error) {
    next(error);
  }
};

const updatePost = async (req, res, next) => {
  try {
    const postId = parseNumericId(req.params.id);
    if (postId === null) return res.status(404).json({ error: "Post not found" });

    const post = await Post.findOne({ id: postId });
    if (!post) return res.status(404).json({ error: "Post not found" });

    const isOwner = post.authorId && post.authorId.equals(req.user._id);
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(404).json({ error: "Post not found" });
    }

    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required" });
    }

    post.title = title;
    post.content = content;
    await post.save();
    res.status(200).json(serializePost(post));
  } catch (error) {
    next(error);
  }
};

const deletePost = async (req, res, next) => {
  try {
    const postId = parseNumericId(req.params.id);
    if (postId === null) return res.status(404).json({ error: "Post not found" });

    const post = await Post.findOneAndDelete({ id: postId, authorId: req.user._id });
    if (!post) return res.status(404).json({ error: "Post not found" });

    await Comment.deleteMany({ postId });
    res.status(200).json({
      message: "Post deleted successfully",
      post: serializePost(post),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};
