const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true, min: 1, validate: {
      validator: Number.isInteger,
      message: "ID must be an integer",
    } },
    name: { type: String, required: true, trim: true, minlength: 1 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
  },
  { timestamps: true, versionKey: false }
);

userSchema.index({ email: 1 }, { unique: true });

userSchema.set("toJSON", {
  transform: (_document, result) => {
    delete result._id;
    delete result.createdAt;
    delete result.updatedAt;
    return result;
  },
});

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
