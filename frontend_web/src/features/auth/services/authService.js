import api from '../../../services/apiClient';

const authService = {
  getCurrentUser: async () => {
    return await api.get('/auth/me');
  },

  register: async (userData) => {
    return await api.post('/auth/register', userData);
  },

  verifyEmail: async (data) => {
    return await api.post('/auth/verifyemail', data);
  },

  login: async (credentials) => {
    return await api.post('/auth/login', credentials);
  },

  forgotPassword: async (email) => {
    return await api.post('/auth/forgotpassword', { email });
  },

  resetPassword: async (data) => {
    return await api.put('/auth/resetpassword', data);
  },
  
  googleLogin: async (token, role) => {
    return await api.post('/auth/google', { token, role });
  },

  updateDetails: async (data) => {
    return await api.put('/auth/updatedetails', data);
  }
};

export default authService;
