import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8001/users/users";

// Create an instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request Interceptor: Har request se pehle token automatically add karega
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const userServices = {
  getAllUsers: () => api.get("/get-all/"),

  createUser: (formData) => api.post("/create-users/", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  }),

  updateUser: (id, userData) => api.put(`/update-user/${id}`, userData),

  deleteUser: (id) => api.delete(`/delete-user/${id}`),
};