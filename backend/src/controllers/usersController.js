const User = require("../models/User");
const Post = require("../models/Post");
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

const getUserPosts = async (req, res, next) => {
  try {
    const userId = parseNumericId(req.params.id);
    if (userId === null) return res.status(404).json({ error: "User not found" });

    const user = await User.findOne({ id: userId });
    if (!user) return res.status(404).json({ error: "User not found" });

    const authors = [...new Set([user.username, user.name].filter(Boolean))];
    const legacyAuthors = authors.map((author) => {
      const escaped = author.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\    const authors = [...new Set([user.username, user.name].filter(Boolean))];
    const posts = await Post.find({ author: { $in: authors } }).sort({ id: 1 });
    return res.status(200).json(posts.map((post) => post.toJSON()));");
      return new RegExp(`^${escaped}﻿const User = require("../models/User");
const Post = require("../models/Post");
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

const getUserPosts = async (req, res, next) => {
  try {
    const userId = parseNumericId(req.params.id);
    if (userId === null) return res.status(404).json({ error: "User not found" });

    const user = await User.findOne({ id: userId });
    if (!user) return res.status(404).json({ error: "User not found" });

, "i");
    });
    const ownershipFilters = [{ authorId: user._id }];

    if (legacyAuthors.length > 0) {
      ownershipFilters.push({
        authorId: { $exists: false },
        author: { $in: legacyAuthors },
      });
    }

    const posts = await Post.find({ $or: ownershipFilters }).sort({ id: 1 });
    return res.status(200).json(posts.map((post) => post.toJSON()));
  } catch (error) {
    return next(error);
  }
};

const getMyProfile = (req, res) => {
  return res.status(200).json(serializeUser(req.user));
};

const updateMyProfile = async (req, res, next) => {
  try {
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? req.body
        : {};
    const allowedFields = ["name", "username"];
    const suppliedFields = Object.keys(body);

    if (
      suppliedFields.length === 0 ||
      suppliedFields.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        error: "Provide only name and/or username to update your profile",
      });
    }

    if (Object.hasOwn(body, "name")) {
      if (typeof body.name !== "string" || !body.name.trim()) {
        return res.status(400).json({ error: "Name must be a non-empty string" });
      }
      req.user.name = body.name.trim();
    }

    if (Object.hasOwn(body, "username")) {
      if (
        typeof body.username !== "string" ||
        body.username.trim().length < 3 ||
        body.username.trim().length > 30
      ) {
        return res.status(400).json({
          error: "Username must be between 3 and 30 characters",
        });
      }

      const username = body.username.trim();
      const existingUser = await User.findOne({
        username,
        _id: { $ne: req.user._id },
      });

      if (existingUser) {
        return res.status(409).json({ error: "Username is already taken" });
      }

      req.user.username = username;
    }

    const updatedUser = await req.user.save();
    return res.status(200).json({
      message: "Profile updated successfully",
      user: serializeUser(updatedUser),
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ error: "Username is already taken" });
    }
    if (error && error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    return next(error);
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

    const user = await User.create({
      id: await nextId("user"),
      name: cleanName,
      email: cleanEmail,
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
  getUserPosts,
  createUser,
  getMyProfile,
  updateMyProfile,
};
