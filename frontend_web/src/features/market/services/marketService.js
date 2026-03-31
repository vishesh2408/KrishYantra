import api from '../../../services/apiClient';

export const marketService = {
  getPrices: async (filters = {}) => {
    const params = {};
    if (filters.state) params.state = filters.state;
    if (filters.district) params.district = filters.district;
    if (filters.market) params.market = filters.market;
    if (filters.commodity) params.commodity = filters.commodity;
    
    const response = await api.get('/market/prices', { params });
    return response.data;
  },

  getNews: async () => {
    const response = await api.get('/market/news');
    return response.data;
  },

  getTrends: async (commodity) => {
    const response = await api.get('/market/trends', { params: { commodity } });
    return response.data;
  },
};
