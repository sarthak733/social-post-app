/**
 * Normalizes a Post document (Mongoose doc or lean object) into the single
 * consistent API response shape consumed by the frontend.
 */
const formatPost = (post, currentUserId = null) => {
  const viewerId = currentUserId ? currentUserId.toString() : null;
  const likesArray = Array.isArray(post.likes) ? post.likes : [];
  const commentsArray = Array.isArray(post.comments) ? post.comments : [];

  const likes = likesArray.map((like) => ({
    userId: like.userId,
    username: like.username,
  }));

  const comments = commentsArray.map((comment) => ({
    _id: comment._id,
    userId: comment.userId,
    username: comment.username,
    text: comment.text,
    createdAt: comment.createdAt,
  }));

  const likedByMe = viewerId
    ? likesArray.some((like) => like.userId && like.userId.toString() === viewerId)
    : false;

  return {
    _id: post._id,
    user: post.user,
    username: post.username,
    text: post.text || "",
    image: post.image || "",
    likes,
    comments,
    likesCount: likes.length,
    commentsCount: comments.length,
    likedByMe,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
};

module.exports = formatPost;
