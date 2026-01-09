// src/api/orderApi.js
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4001/api';

const orderApi = axios.create({
  baseURL: `${BASE_URL}/orders`,
});

orderApi.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default orderApi;
