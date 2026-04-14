/**
 * DealFlow - CRM & Sales Pipeline Management
 * Developed by Adi Suswiantara
 * 
 * "Code with heart, build with logic."
 */

import axios from 'axios';

// Bikin instance axios biar gampang manggil API backend
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor buat nempelin token JWT ke setiap request
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('dealflow_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor buat jagain kalo dapet error 401 (gak boleh akses / token abis)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      // Hapus data login terus tendang ke halaman login
      localStorage.removeItem('dealflow_token');
      localStorage.removeItem('dealflow_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

