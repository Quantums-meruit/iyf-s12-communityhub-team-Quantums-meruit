const posts = [
  {
    id: 1,
    title: "Welcome to CommunityHub",
    content: "Our community platform is now running!",
    author: "amina",
    createdAt: "2026-01-15T10:00:00.000Z",
    likes: 0,
  },
  {
    id: 2,
    title: "Learning Backend Development",
    content: "Today we are learning Node.js and Express.",
    author: "brian",
    createdAt: "2026-01-16T14:30:00.000Z",
    likes: 0,
  },
];

const users = [
  { id: 1, name: "Amina", email: "amina@example.com" },
  { id: 2, name: "Brian", email: "brian@example.com" },
];

const comments = [];

const getNextId = () =>
  posts.length > 0 ? Math.max(...posts.map((post) => post.id)) + 1 : 1;

const getNextUserId = () =>
  users.length > 0 ? Math.max(...users.map((user) => user.id)) + 1 : 1;

const getNextCommentId = () =>
  comments.length > 0
    ? Math.max(...comments.map((comment) => comment.id)) + 1
    : 1;

module.exports = {
  posts,
  users,
  comments,
  getNextId,
  getNextUserId,
  getNextCommentId,
};
