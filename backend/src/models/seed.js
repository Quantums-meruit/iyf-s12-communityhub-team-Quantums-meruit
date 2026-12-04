const bcrypt = require("bcryptjs");
const Post = require("./Post");
const User = require("./User");
const { Counter } = require("./Counter");

const seedDatabase = async () => {
  const seedPosts = [
    {
      id: 1,
      title: "Welcome to CommunityHub",
      content: "Our community platform is now running!",
      author: "amina",
      likes: 0,
      createdAt: new Date("2026-01-15T10:00:00.000Z"),
    },
    {
      id: 2,
      title: "Learning Backend Development",
      content: "Today we are learning Node.js and Express.",
      author: "brian",
      likes: 0,
      createdAt: new Date("2026-01-16T14:30:00.000Z"),
    },
  ];

  const seedUsers = [
    { id: 1, name: "Amina", email: "amina@example.com" },
    { id: 2, name: "Brian", email: "brian@example.com" },
  ];

  for (const post of seedPosts) {
    const existing = await Post.findOne({ id: post.id }).select("_id");
    if (!existing) {
      await Post.collection.insertOne({
        ...post,
        updatedAt: post.createdAt,
      });
    }
  }

  for (const user of seedUsers) {
    const existing = await User.findOne({ id: user.id }).select("_id passwordHash");
    if (!existing) {
      const now = new Date();
      await User.collection.insertOne({
        ...user,
        passwordHash: await bcrypt.hash(process.env.SEED_PASSWORD || "communityhub-dev", 12),
        createdAt: now,
        updatedAt: now,
      });
    } else if (!existing.passwordHash) {
      await User.updateOne(
        { id: user.id },
        { $set: { passwordHash: await bcrypt.hash(process.env.SEED_PASSWORD || "communityhub-dev", 12) } }
      );
    }
  }

  const reconcileCounter = async (name, Model) => {
    const latest = await Model.findOne({}).sort({ id: -1 }).select("id");
    const existingMaximum = latest ? latest.id : 0;

    await Counter.updateOne(
      { name },
      { $max: { value: existingMaximum } },
      { upsert: true }
    );
  };

  await reconcileCounter("post", Post);
  await reconcileCounter("user", User);
  await reconcileCounter("comment", require("./Comment"));
};

module.exports = seedDatabase;
