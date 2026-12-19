const express = require("express");
const {
  createPost,
  getPosts,
  toggleLike,
  addComment,
} = require("../controllers/postController");
const { protect, optionalAuth } = require("../middleware/auth");
const upload = require("../middleware/upload");
const { validateObjectId, validateComment } = require("../middleware/validate");

const router = express.Router();

// Public feed: attaches req.user when a valid Bearer token is present.
router.get("/", optionalAuth, getPosts);

// Protected post creation with optional image file in field "image".
router.post("/", protect, upload.single("image"), createPost);

// Protected atomic like toggle and comment creation.
router.put("/:id/like", protect, validateObjectId("id"), toggleLike);
router.post("/:id/comment", protect, validateObjectId("id"), validateComment, addComment);

module.exports = router;
