const { posts, getNextId } = require("../data/store");

const getAllPosts = (req, res) => {
  res.status(200).json(posts);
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

  res.status(200).json(post);
};

const deletePost = (req, res) => {
  const postId = Number(req.params.id);
  const postIndex = posts.findIndex((item) => item.id === postId);

  if (postIndex === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const deletedPost = posts.splice(postIndex, 1)[0];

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
