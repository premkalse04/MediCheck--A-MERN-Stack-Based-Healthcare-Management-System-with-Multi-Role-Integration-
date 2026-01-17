import axios from 'axios';

// Use relative paths - backend will serve both API and frontend from the same port
const api = axios.create({
  baseURL: '/api', // Relative path - works in both dev and production
  withCredentials: false,
});

export default api;
