const Post = require("../models/Post");
const asyncHandler = require("../utils/asyncHandler");
const formatPost = require("../utils/formatPost");
const uploadToCloudinary = require("../utils/uploadToCloudinary");

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

/**
 * Safely parses pagination query params. Any missing, non-numeric, or
 * non-positive value falls back to defaults; limit is clamped to MAX_LIMIT.
 */
const parsePagination = (query) => {
  const rawPage = Number(query.page);
  const rawLimit = Number(query.limit);

  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : DEFAULT_PAGE;
  const limit =
    Number.isInteger(rawLimit) && rawLimit >= 1
      ? Math.min(rawLimit, MAX_LIMIT)
      : DEFAULT_LIMIT;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

// POST /api/posts
const createPost = asyncHandler(async (req, res) => {
  const rawText = req.body && typeof req.body.text === "string" ? req.body.text : "";
  const text = rawText.trim();
  const hasImage = Boolean(req.file);

  // Validate content before uploading to Cloudinary so failed requests leave no orphaned files.
  if (!text && !hasImage) {
    return res.status(400).json({
      message: "A post must contain text, an image, or both",
    });
  }

  if (text.length > 1000) {
    return res.status(400).json({
      message: "Validation failed",
      errors: [{ field: "text", message: "Post text must be at most 1000 characters" }],
    });
  }

  let imageUrl = "";
  if (hasImage) {
    const uploadResult = await uploadToCloudinary(req.file.buffer, "social-post-app");
    imageUrl = uploadResult.secure_url;
  }

  const post = await Post.create({
    user: req.user._id,
    username: req.user.username,
    text,
    image: imageUrl,
  });

  return res.status(201).json({
    post: formatPost(post, req.user._id),
  });
});

// GET /api/posts?page=1&limit=10
const getPosts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const viewerId = req.user ? req.user._id : null;

  // Run total count and page query concurrently; .lean() avoids Mongoose hydration overhead.
  const [totalPosts, rawPosts] = await Promise.all([
    Post.countDocuments(),
    Post.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  const totalPages = totalPosts === 0 ? 0 : Math.ceil(totalPosts / limit);
  const hasMore = page < totalPages;
  const posts = rawPosts.map((post) => formatPost(post, viewerId));

  return res.status(200).json({
    posts,
    page,
    limit,
    totalPosts,
    totalPages,
    hasMore,
  });
});

// PUT /api/posts/:id/like
const toggleLike = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const username = req.user.username;

  // Atomic two-step toggle avoids duplicate likes even under concurrent requests:
  // 1) If the user already liked this post, atomically pull their entry.
  let updatedPost = await Post.findOneAndUpdate(
    { _id: id, "likes.userId": userId },
    { $pull: { likes: { userId } } },
    { returnDocument: "after" }
  ).lean();

  // 2) Otherwise, atomically push only if their userId is still absent ($ne guard).
  if (!updatedPost) {
    updatedPost = await Post.findOneAndUpdate(
      { _id: id, "likes.userId": { $ne: userId } },
      { $push: { likes: { userId, username, likedAt: new Date() } } },
      { returnDocument: "after" }
    ).lean();
  }

  // 3) If neither update matched, either the post does not exist (404) or a concurrent
  //    request inserted the like between steps 1 and 2 — return the current post state.
  if (!updatedPost) {
    const existingPost = await Post.findById(id).lean();
    if (!existingPost) {
      return res.status(404).json({ message: "Post not found" });
    }
    updatedPost = existingPost;
  }

  return res.status(200).json({
    post: formatPost(updatedPost, userId),
  });
});

// POST /api/posts/:id/comment
const addComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const text = req.body.text.trim();

  const updatedPost = await Post.findOneAndUpdate(
    { _id: id },
    {
      $push: {
        comments: {
          userId: req.user._id,
          username: req.user.username,
          text,
          createdAt: new Date(),
        },
      },
    },
    { returnDocument: "after", runValidators: true }
  ).lean();

  if (!updatedPost) {
    return res.status(404).json({ message: "Post not found" });
  }

  return res.status(201).json({
    post: formatPost(updatedPost, req.user._id),
  });
});

module.exports = {
  createPost,
  getPosts,
  toggleLike,
  addComment,
};
