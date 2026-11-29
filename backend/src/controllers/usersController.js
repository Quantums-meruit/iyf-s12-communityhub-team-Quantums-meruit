const { users, getNextUserId } = require("../data/store");

const getAllUsers = (req, res) => {
  res.status(200).json(users);
};

const getUserById = (req, res) => {
  const userId = Number(req.params.id);
  const user = users.find((item) => item.id === userId);

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.status(200).json(user);
};

const createUser = (req, res) => {
  const { name, email } = req.body;

  if (typeof name !== "string" || !name.trim() ||
      typeof email !== "string" || !email.trim()) {
    return res.status(400).json({
      error: "Name and email are required",
    });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(cleanEmail)) {
    return res.status(400).json({
      error: "Please provide a valid email address",
    });
  }

  const existingUser = users.find(
    (user) => user.email.toLowerCase() === cleanEmail.toLowerCase()
  );

  if (existingUser) {
    return res.status(400).json({
      error: "Email address is already registered",
    });
  }

  const newUser = {
    id: getNextUserId(),
    name: cleanName,
    email: cleanEmail,
  };

  users.push(newUser);
  res.status(201).json(newUser);
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
};
