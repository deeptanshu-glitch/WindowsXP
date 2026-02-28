import axios from "axios";
import API_BASE_URL from "../utils/apiConfig";

// Use backend URL from environment or fallback to proxy for development
const API = axios.create({
  baseURL: `${API_BASE_URL}/api/v1/users`,
  withCredentials: true, // send cookies automatically
});

// endpoints relative to /api/v1/users
export const signup = (formData) => API.post("/register", formData);
export const login = (data) => API.post("/login", data);
export const logout = () => API.post("/logout");
// additional helpers if you add later
export const getMe = () => API.get("/me");

export default API;