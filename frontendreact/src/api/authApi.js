// src/api/authApi.js
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL;

const authApi = axios.create({
  baseURL: `${BASE_URL}/auth`,
});

// Add JWT token automatically
authApi.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default authApi;
