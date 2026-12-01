import apiClient from "./apiClient";

export async function registerSchool(details) {
  const { data } = await apiClient.post("/api/auth/register", details);
  return data;
}

export async function loginSchool(credentials) {
  const { data } = await apiClient.post("/api/auth/login", credentials);
  return data;
}

export async function getCurrentUser() {
  const { data } = await apiClient.get("/api/auth/me");
  return data.user;
}
