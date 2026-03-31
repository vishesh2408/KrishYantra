import api from './apiClient';

const plotService = {
  // Get all plots for current user
  getPlots: async () => {
    return await api.get('/plots');
  },

  // Get single plot
  getPlot: async (id) => {
    return await api.get(`/plots/${id}`);
  },

  // Create new plot
  createPlot: async (plotData) => {
    return await api.post('/plots', plotData);
  },

  // Update plot
  updatePlot: async (id, plotData) => {
    return await api.put(`/plots/${id}`, plotData);
  },

  // Delete plot
  deletePlot: async (id) => {
    return await api.delete(`/plots/${id}`);
  }
};

export default plotService;
