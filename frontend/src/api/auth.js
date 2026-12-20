import api from "./axios";

export async function signupApi({ username, email, password }) {
  const { data } = await api.post("/auth/signup", { username, email, password });
  return data;
}

export async function loginApi({ email, password }) {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}

export async function getMeApi() {
  const { data } = await api.get("/auth/me");
  return data;
}
