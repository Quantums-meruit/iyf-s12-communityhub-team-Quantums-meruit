const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true, min: 1, validate: {
      validator: Number.isInteger,
      message: "ID must be an integer",
    } },
    postId: { type: Number, required: true, index: true, min: 1, validate: {
      validator: Number.isInteger,
      message: "Post ID must be an integer",
    } },
    author: { type: String, required: true, trim: true, minlength: 1 },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    content: { type: String, required: true, trim: true, minlength: 1 },
  },
  { timestamps: true, versionKey: false }
);

commentSchema.set("toJSON", {
  transform: (_document, result) => {
    delete result._id;
    delete result.authorId;
    delete result.createdAt;
    delete result.updatedAt;
    return result;
  },
});

module.exports = mongoose.models.Comment || mongoose.model("Comment", commentSchema);
