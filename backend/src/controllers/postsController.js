const { posts, comments, getNextId } = require("../data/store");

// GET /api/posts
// Supports author filtering, text search, pagination and sorting.
const getAllPosts = (req, res) => {
  let results = [...posts];

  const {
    author,
    search,
    page = "1",
    limit = "10",
    sort = "id",
    order = "asc",
  } = req.query;

  if (
    (author !== undefined && typeof author !== "string") ||
    (search !== undefined && typeof search !== "string") ||
    typeof sort !== "string" ||
    typeof order !== "string"
  ) {
    return res.status(400).json({ error: "Invalid query parameter." });
  }

  // Filter by author (case-insensitive).
  if (author) {
    results = results.filter(
      (post) => post.author.toLowerCase() === author.toLowerCase()
    );
  }

  // Search post titles and content.
  if (search) {
    const term = search.toLowerCase();
    results = results.filter(
      (post) =>
        post.title.toLowerCase().includes(term) ||
        post.content.toLowerCase().includes(term)
    );
  }

  // Sort by a supported field.
  const allowedSortFields = [
    "id",
    "title",
    "author",
    "likes",
    "newest",
    "popular",
  ];
  if (!allowedSortFields.includes(sort)) {
    return res.status(400).json({
      error:
        "Invalid sort field. Use id, title, author, likes, newest or popular.",
    });
  }

  if (!["asc", "desc"].includes(order)) {
    return res.status(400).json({
      error: "Invalid sort order. Use asc or desc.",
    });
  }

  const effectiveOrder =
    req.query.order === undefined && ["newest", "popular"].includes(sort)
      ? "desc"
      : order;

  results.sort((a, b) => {
    if (sort === "newest") {
      const difference = new Date(a.createdAt) - new Date(b.createdAt);
      return effectiveOrder === "asc" ? difference : -difference;
    }

    if (sort === "popular") {
      const difference = a.likes - b.likes;
      return effectiveOrder === "asc" ? difference : -difference;
    }

    const first = a[sort];
    const second = b[sort];

    if (typeof first === "string") {
      return order === "asc"
        ? first.localeCompare(second)
        : second.localeCompare(first);
    }

    return order === "asc" ? first - second : second - first;
  });

  // Validate pagination.
  const pageNumber = Number(page);
  const pageSize = Number(limit);

  if (
    !Number.isInteger(pageNumber) ||
    !Number.isInteger(pageSize) ||
    pageNumber < 1 ||
    pageSize < 1 ||
    pageSize > 100
  ) {
    return res.status(400).json({
      error: "Page must be positive and limit must be between 1 and 100.",
    });
  }

  const total = results.length;
  const start = (pageNumber - 1) * pageSize;
  const paginatedPosts = results.slice(start, start + pageSize);

  res.status(200).json({
    total,
    page: pageNumber,
    limit: pageSize,
    totalPages: Math.ceil(total / pageSize),
    posts: paginatedPosts,
  });
};

const getPostById = (req, res) => {
  const postId = Number(req.params.id);
  const post = posts.find((item) => item.id === postId);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  res.status(200).json(post);
};

const createPost = (req, res) => {
  const { title, content, author } = req.body;

  if (!title || !content || !author) {
    return res.status(400).json({
      error: "Title, content and author are required",
    });
  }

  const newPost = {
    id: getNextId(),
    title,
    content,
    author,
    createdAt: new Date().toISOString(),
    likes: 0,
  };

  posts.push(newPost);
  res.status(201).json(newPost);
};

const updatePost = (req, res) => {
  const postId = Number(req.params.id);
  const post = posts.find((item) => item.id === postId);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const { title, content, author } = req.body;

  if (!title || !content || !author) {
    return res.status(400).json({
      error: "Title, content and author are required",
    });
  }

  post.title = title;
  post.content = content;
  post.author = author;
  post.updatedAt = new Date().toISOString();

  res.status(200).json(post);
};

const deletePost = (req, res) => {
  const postId = Number(req.params.id);
  const postIndex = posts.findIndex((item) => item.id === postId);

  if (postIndex === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const deletedPost = posts.splice(postIndex, 1)[0];
  for (let index = comments.length - 1; index >= 0; index -= 1) {
    if (comments[index].postId === postId) {
      comments.splice(index, 1);
    }
  }

  res.status(200).json({
    message: "Post deleted successfully",
    post: deletedPost,
  });
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};
