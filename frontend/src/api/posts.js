import api from "./axios";

export async function getPostsApi({ page = 1, limit = 10 } = {}) {
  const { data } = await api.get("/posts", { params: { page, limit } });
  return data;
}

export async function createPostApi({ text, image }) {
  const formData = new FormData();
  if (typeof text === "string" && text.trim()) {
    formData.append("text", text.trim());
  }
  if (image) {
    formData.append("image", image);
  }

  const { data } = await api.post("/posts", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function toggleLikeApi(postId) {
  const { data } = await api.put(`/posts/${postId}/like`);
  return data;
}

export async function addCommentApi(postId, text) {
  const { data } = await api.post(`/posts/${postId}/comment`, { text });
  return data;
}
