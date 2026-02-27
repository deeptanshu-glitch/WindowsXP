import axios from "axios";

// the proxy in vite.config.js will forward /api to the backend
const API = axios.create({
  baseURL: "/api/v1/users",
  withCredentials: true, // send cookies automatically
});

// endpoints relative to /api/v1/users
export const signup = (formData) => API.post("/register", formData);
export const login = (data) => API.post("/login", data);
export const logout = () => API.post("/logout");
// additional helpers if you add later
export const getMe = () => API.get("/me");

export default API;