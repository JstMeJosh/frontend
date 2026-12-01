import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_URL?.trim();

if (!apiBaseUrl) {
  console.error(
    "Missing VITE_API_URL. Set it in frontend/.env to the SchoolLedger API base URL.",
  );
}

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  if (!apiBaseUrl) {
    throw new Error(
      "SchoolLedger API is not configured. Set VITE_API_URL in frontend/.env.",
    );
  }
  const token = localStorage.getItem("schooldesk_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      localStorage.getItem("schooldesk_token")
    ) {
      localStorage.removeItem("schooldesk_token");
      window.dispatchEvent(new Event("schoolledger:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export default apiClient;
