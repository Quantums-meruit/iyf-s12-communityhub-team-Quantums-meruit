const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { nextId } = require("../models/Counter");
const parseNumericId = require("../utils/numericId");

const serializeUser = (user) => user.toJSON();

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).sort({ id: 1 });
    res.status(200).json(users.map(serializeUser));
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const userId = parseNumericId(req.params.id);
    if (userId === null) return res.status(404).json({ error: "User not found" });

    const user = await User.findOne({ id: userId });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.status(200).json(serializeUser(user));
  } catch (error) {
    next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (typeof name !== "string" || !name.trim() ||
        typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({ error: "Please provide a valid email address" });
    }

    const existingUser = await User.findOne({ email: cleanEmail.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: "Email address is already registered" });
    }

    const requestedPassword = typeof req.body.password === "string" ? req.body.password : "";
    const passwordHash = await bcrypt.hash(
      requestedPassword.length >= 8 ? requestedPassword : `unused-${Math.random()}`,
      12
    );

    const user = await User.create({
      id: await nextId("user"),
      name: cleanName,
      email: cleanEmail,
      passwordHash,
    });
    res.status(201).json(serializeUser(user));
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(400).json({
        error: "Email address is already registered",
      });
    }
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
};
