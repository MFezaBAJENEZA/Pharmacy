// src/api/productApi.js
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL;

const productApi = axios.create({
  baseURL: `${BASE_URL}/products`,
});

productApi.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default productApi;
