const posts = [
  {
    id: 1,
    title: "Welcome to CommunityHub",
    content: "Our community platform is now running!",
    author: "amina",
    likes: 0,
  },
  {
    id: 2,
    title: "Learning Backend Development",
    content: "Today we are learning Node.js and Express.",
    author: "brian",
    likes: 0,
  },
];

const getNextId = () => {
  return posts.length > 0
    ? Math.max(...posts.map((post) => post.id)) + 1
    : 1;
};

module.exports = { posts, getNextId };
