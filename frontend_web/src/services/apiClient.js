import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URI || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 429) {
      const message = error.response.data || 'Your current limit reached. Please wait for 24hr to renew.';
      window.dispatchEvent(new CustomEvent('rate-limit-reached', { 
        detail: { message: typeof message === 'string' ? message : 'Your current limit reached. Please wait for 24hr to renew.' } 
      }));
    }
    return Promise.reject(error);
  }
);

export default api;
