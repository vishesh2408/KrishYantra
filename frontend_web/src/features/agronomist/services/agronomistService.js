import api from '../../../services/apiClient';

const agronomistService = {
  // Get verification status of current user
  getVerificationStatus: async () => {
    return await api.get('/agronomist/me');
  },

  // Submit new agronomist application
  submitApplication: async (formData) => {
    return await api.post('/agronomist', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
  },

  // Admin: Get all agronomist applications
  getAllApplications: async () => {
    return await api.get('/agronomist');
  },

  // Admin: Update application status (approve/reject)
  updateApplicationStatus: async (id, status) => {
    return await api.put(`/agronomist/${id}`, { status });
  }
};

export default agronomistService;
