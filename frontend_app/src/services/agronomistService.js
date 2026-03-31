import client from './apiClient';

const agronomistService = {
    submitApplication: async (formData) => {
        return await client.post('/agronomist', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },

    getVerificationStatus: async () => {
        return await client.get('/agronomist/me');
    },

    getAllApplications: async () => {
        return await client.get('/agronomist');
    },

    updateApplicationStatus: async (id, status) => {
        return await client.put(`/agronomist/${id}`, { status });
    },
};

export default agronomistService;
