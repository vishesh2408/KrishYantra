import axios from 'axios';
import { API_URL } from '../config';

// Create a configured axios instance
// Ideally, you would use an auth interceptor like in AuthContext, 
// but for simplicity we'll pass the token in parameters or reuse the global context if possible.
// Here we assume the caller handles the token or we access it from secure storage if needed.
// For now, I will accept token as an argument or just use the public endpoint if unprotected.
// But market routes are protected. Ideally we need to export `getToken` helper, but keeping it simple:

export const marketService = {
  getPrices: async (token, filters = {}) => {
    try {
        const params = {};
        if (filters.state) params.state = filters.state;
        if (filters.district) params.district = filters.district;
        if (filters.market) params.market = filters.market;
        if (filters.commodity) params.commodity = filters.commodity;

        const response = await axios.get(`${API_URL}/market/prices`, { 
            params,
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    } catch (error) {
        console.error("Market Prices Fetch Error", error);
        return { success: false, data: [] };
    }
  },

  getNews: async (token) => {
    try {
        const response = await axios.get(`${API_URL}/market/news`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    } catch (error) {
        console.error("Market News Fetch Error", error);
        return { success: false, data: [] };
    }
  },

  predictPrice: async (token, data) => {
    try {
        // data: { commodity, current_price, state }
        const response = await axios.post(`${API_URL}/ai/price-prediction`, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    } catch (error) {
        console.error("Price Prediction Error", error);
        throw error;
    }
  }
};
