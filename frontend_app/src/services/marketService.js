import { API_URL } from '../config';

const marketService = {
  getPrices: async (token, filters = {}) => {
    try {
        const queryParams = new URLSearchParams();
        if (filters.state) queryParams.append('state', filters.state);
        if (filters.district) queryParams.append('district', filters.district);
        if (filters.market) queryParams.append('market', filters.market);
        if (filters.commodity) queryParams.append('commodity', filters.commodity);

        const response = await fetch(`${API_URL}/market/prices?${queryParams.toString()}`, {
            method: 'GET',
            headers: { 
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Market Prices Fetch Error", error);
        return { success: false, data: [] };
    }
  },

  getNews: async (token) => {
    try {
        const response = await fetch(`${API_URL}/market/news`, {
            method: 'GET',
            headers: { 
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Market News Fetch Error", error);
        return { success: false, data: [] };
    }
  },

  predictPrice: async (token, data) => {
    try {
        const response = await fetch(`${API_URL}/ai/price-prediction`, {
            method: 'POST',
            headers: { 
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error("Price Prediction Error", error);
        throw error;
    }
  }
};

export default marketService;
export { marketService };
