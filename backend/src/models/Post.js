const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true, min: 1, validate: {
      validator: Number.isInteger,
      message: "ID must be an integer",
    } },
    title: { type: String, required: true, trim: true, minlength: 1 },
    content: { type: String, required: true, trim: true, minlength: 1 },
    author: { type: String, required: true, trim: true, minlength: 1 },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    likes: { type: Number, default: 0, min: 0, validate: {
      validator: Number.isInteger,
      message: "Likes must be an integer",
    } },
  },
  { timestamps: true, versionKey: false }
);

postSchema.set("toJSON", {
  transform: (_document, result) => {
    delete result._id;
    delete result.authorId;
    return result;
  },
});

module.exports = mongoose.models.Post || mongoose.model("Post", postSchema);
