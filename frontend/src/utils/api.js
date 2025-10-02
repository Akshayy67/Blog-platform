import axios from "axios";
import { mockApi } from "./mockApi.js";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Flag to determine if we should use mock data
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK === "true" || false;

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Helper function to handle API calls with fallback to mock data
const apiCall = async (apiFunction, mockFunction, ...args) => {
  if (USE_MOCK_DATA) {
    return await mockFunction(...args);
  }

  try {
    const result = await apiFunction(...args);
    return result.data || result;
  } catch (error) {
    console.warn("API call failed, falling back to mock data:", error.message);
    return await mockFunction(...args);
  }
};

// Auth API
export const authAPI = {
  register: (userData) =>
    apiCall(
      () => api.post("/auth/register", userData),
      () => mockApi.register(userData)
    ),
  login: (credentials) =>
    apiCall(
      () => api.post("/auth/login", credentials),
      () => mockApi.login(credentials)
    ),
  getProfile: () =>
    apiCall(
      () => api.get("/auth/profile"),
      () => mockApi.getCurrentUser()
    ),
  updateProfile: (userData) =>
    apiCall(
      () => api.put("/auth/profile", userData),
      () => mockApi.updateProfile(userData)
    ),
  changePassword: (passwordData) =>
    apiCall(
      () => api.put("/auth/change-password", passwordData),
      () => mockApi.changePassword(passwordData)
    ),
};

// Posts API
export const postsAPI = {
  getAllPosts: (params = {}) =>
    apiCall(
      () => api.get("/posts", { params }),
      () => mockApi.getPosts(params)
    ),
  getPostById: (id) =>
    apiCall(
      () => api.get(`/posts/${id}`),
      () => mockApi.getPostById(id)
    ),
  getPostBySlug: (slug) =>
    apiCall(
      () => api.get(`/posts/slug/${slug}`),
      () => mockApi.getPostBySlug(slug)
    ),
  createPost: (postData) =>
    apiCall(
      () => api.post("/posts", postData),
      () => mockApi.createPost(postData)
    ),
  updatePost: (id, postData) =>
    apiCall(
      () => api.put(`/posts/${id}`, postData),
      () => mockApi.updatePost(id, postData)
    ),
  deletePost: (id) =>
    apiCall(
      () => api.delete(`/posts/${id}`),
      () => mockApi.deletePost(id)
    ),
  getUserPosts: (userId, params = {}) =>
    apiCall(
      () => api.get(`/posts/user/${userId}`, { params }),
      () => mockApi.getUserPosts(userId, params)
    ),
  getPopularPosts: (params = {}) =>
    apiCall(
      () => api.get("/posts/popular", { params }),
      () => mockApi.getPopularPosts(params)
    ),
  getRecentPosts: (params = {}) =>
    apiCall(
      () => api.get("/posts/recent", { params }),
      () => mockApi.getRecentPosts(params)
    ),
};

// Comments API
export const commentsAPI = {
  getCommentsByPostId: (postId) =>
    apiCall(
      () => api.get(`/comments/post/${postId}`),
      () => mockApi.getComments(postId)
    ),
  createComment: (commentData) =>
    apiCall(
      () => api.post("/comments", commentData),
      () => mockApi.createComment(commentData)
    ),
  updateComment: (id, commentData) =>
    apiCall(
      () => api.put(`/comments/${id}`, commentData),
      () => mockApi.updateComment(id, commentData)
    ),
  deleteComment: (id) =>
    apiCall(
      () => api.delete(`/comments/${id}`),
      () => mockApi.deleteComment(id)
    ),
  getUserComments: (userId, params = {}) =>
    apiCall(
      () => api.get(`/comments/user/${userId}`, { params }),
      () => mockApi.getUserComments(userId, params)
    ),
  getRecentComments: (params = {}) =>
    apiCall(
      () => api.get("/comments/recent", { params }),
      () => mockApi.getRecentComments(params)
    ),
  moderateComment: (id, status) =>
    apiCall(
      () => api.put(`/comments/${id}/moderate`, { status }),
      () => mockApi.moderateComment(id, status)
    ),
  getPendingComments: (params = {}) =>
    apiCall(
      () => api.get("/comments/pending", { params }),
      () => mockApi.getPendingComments(params)
    ),
};

// Likes API
export const likesAPI = {
  togglePostLike: (postId) =>
    apiCall(
      () => api.post(`/likes/posts/${postId}`),
      () => mockApi.togglePostLike(postId)
    ),
  toggleCommentLike: (commentId) =>
    apiCall(
      () => api.post(`/likes/comments/${commentId}`),
      () => mockApi.toggleCommentLike(commentId)
    ),
  getPostLikes: (postId, params = {}) =>
    apiCall(
      () => api.get(`/likes/posts/${postId}`, { params }),
      () => mockApi.getPostLikes(postId, params)
    ),
  getCommentLikes: (commentId, params = {}) =>
    apiCall(
      () => api.get(`/likes/comments/${commentId}`, { params }),
      () => mockApi.getCommentLikes(commentId, params)
    ),
  getUserLikedPosts: (userId, params = {}) =>
    apiCall(
      () => api.get(`/likes/users/${userId}/posts`, { params }),
      () => mockApi.getUserLikedPosts(userId, params)
    ),
  getUserLikedComments: (userId, params = {}) =>
    apiCall(
      () => api.get(`/likes/users/${userId}/comments`, { params }),
      () => mockApi.getUserLikedComments(userId, params)
    ),
  getUserLikeStats: (userId) =>
    apiCall(
      () => api.get(`/likes/users/${userId}/stats`),
      () => mockApi.getUserLikeStats(userId)
    ),
};

// Admin API
export const adminAPI = {
  getDashboardStats: () => api.get("/admin/dashboard"),
  getAllUsers: (params = {}) => api.get("/admin/users", { params }),
  updateUserRole: (userId, role) =>
    api.put(`/admin/users/${userId}/role`, { role }),
  getAllPosts: (params = {}) => api.get("/admin/posts", { params }),
  deletePost: (id) => api.delete(`/admin/posts/${id}`),
  deleteComment: (id) => api.delete(`/admin/comments/${id}`),
};

export default api;
