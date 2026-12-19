const mongoose = require("mongoose");

const likeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    likedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  username: {
    type: String,
    required: true,
    trim: true,
  },
  text: {
    type: String,
    required: [true, "Comment text is required"],
    trim: true,
    minlength: [1, "Comment cannot be empty"],
    maxlength: [500, "Comment must be at most 500 characters"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Post author is required"],
      index: true,
    },
    // Denormalized author username so public feed queries avoid .populate() joins.
    username: {
      type: String,
      required: [true, "Author username is required"],
      trim: true,
    },
    text: {
      type: String,
      trim: true,
      maxlength: [1000, "Post text must be at most 1000 characters"],
      default: "",
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    // Embedded likes and comments keep the schema strictly to two collections (users, posts).
    likes: {
      type: [likeSchema],
      default: [],
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "posts",
  }
);

// Compound index matching the feed sort order for fast keyset/offset pagination.
postSchema.index({ createdAt: -1, _id: -1 });

// Ensure at least one of text (non-whitespace) or image is present.
postSchema.pre("validate", function ensurePostContent() {
  const normalizedText = typeof this.text === "string" ? this.text.trim() : "";
  const normalizedImage = typeof this.image === "string" ? this.image.trim() : "";

  this.text = normalizedText;
  this.image = normalizedImage;

  if (!normalizedText && !normalizedImage) {
    this.invalidate("text", "A post must contain text, an image, or both");
  }
});

const Post = mongoose.model("Post", postSchema);

module.exports = Post;
