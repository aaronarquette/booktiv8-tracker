import axios from "axios";
import { SERVER_URL } from "../constants/url";

const api = axios.create({
  baseURL: SERVER_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getErrorMessage = (error, fallback = "Something went wrong") => {
  return error?.response?.data?.message || error?.message || fallback;
};

export const authApi = {
  register(payload) {
    return api.post("/auth/register", payload);
  },
  login(payload) {
    return api.post("/auth/login", payload);
  },
  googleLogin(googleIdToken) {
    return api.post("/auth/google-login", {}, {
      headers: {
        access_token_google: googleIdToken,
      },
    });
  },
};

export const searchApi = {
  searchByTitle({ q, limit = 10, page = 1 }) {
    return api.get("/search/title", {
      params: { q, limit, page },
    });
  },
  getDescription(workId) {
    return api.get(`/search/desc/${workId}`);
  },
};

export const myBooksApi = {
  getAll() {
    return api.get("/mybooks/");
  },
  getById(id) {
    return api.get(`/mybooks/${id}`);
  },
  addByBookId(bookId) {
    return api.post(`/mybooks/${bookId}/add`);
  },
  toggleStatus(id) {
    return api.patch(`/mybooks/${id}/status`);
  },
  updateNotes(id, notes) {
    return api.patch(`/mybooks/${id}/notes`, { notes });
  },
  delete(id) {
    return api.delete(`/mybooks/${id}`);
  },
  generateSummary(id) {
    return api.get(`/mybooks/${id}/summary`);
  },
};

export default api;
