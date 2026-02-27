import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Attach token on every request
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('ems_user');
  if (stored) {
    const user = JSON.parse(stored);
    if (user?.token) {
      config.headers['Authorization'] = `Bearer ${user.token}`;
    }
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ems_user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default api;
