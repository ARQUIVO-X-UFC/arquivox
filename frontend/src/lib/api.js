import axios from 'axios';

// A URL do backend que configuramos
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
});

// Interceptor para injetar o token JWT em todas as requisições
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('arquivox_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar respostas e erros globais (ex: token expirado)
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Se não autorizado, remove o token (pode redirecionar pro login dependendo do caso)
      console.warn("Token expirado ou inválido.");
      localStorage.removeItem('arquivox_token');
      localStorage.removeItem('arquivox_user');
      // window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default api;
