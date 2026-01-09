// src/api/cartApi.js
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL;

const cartApi = axios.create({
  baseURL: `${BASE_URL}/cart`,
});

cartApi.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default cartApi;
