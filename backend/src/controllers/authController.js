const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { nextId } = require("../models/Counter");

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
});

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    const error = new Error("JWT_SECRET is not configured");
    error.statusCode = 500;
    throw error;
  }
  return jwt.sign(
    { sub: String(user.id), email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== "string" || !name.trim() ||
        typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ error: "Name, email, and a password of at least 8 characters are required" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(409).json({ error: "Email address is already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      id: await nextId("user"),
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
    });

    return res.status(201).json({ user: publicUser(user), token: signToken(user) });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ error: "Email address is already registered" });
    }
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || !email.trim() || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    return res.status(200).json({ user: publicUser(user), token: signToken(user) });
  } catch (error) {
    return next(error);
  }
};

const me = async (req, res, next) => {
  try {
    const user = await User.findOne({ id: Number(req.user.sub) });
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.status(200).json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
};

module.exports = { register, login, me };
