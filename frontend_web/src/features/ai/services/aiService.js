import api from '../../../services/apiClient';

export const aiService = {
  predictCrop: async (data) => {
    // data: { N, P, K, temperature, humidity, ph, rainfall }
    const response = await api.post('/ai/crop-recommendation', data);
    return response.data;
  },

  predictFertilizer: async (data) => {
    // data: { N, P, K, temperature, humidity, ph, rainfall, label (crop name) }
    const response = await api.post('/ai/fertilizer-recommendation', data);
    return response.data;
  },

  predictYield: async (data) => {
    // data: { State_Name, District_Name, Crop_Year, Season, Crop, Area }
    const response = await api.post('/ai/yield-prediction', data);
    return response.data;
  },

  getYieldOptions: async () => {
    const response = await api.get('/ai/yield-options');
    return response.data;
  },

  detectDisease: async (formData) => {
    // formData: contains 'image' file
    const response = await api.post('/ai/disease-detection', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  predictPrice: async (data) => {
    // data: { commodity, current_price, state }
    const response = await api.post('/ai/price-prediction', data);
    return response.data;
  },
};
