import api from './apiClient';

const getUsers = async () => {
    return await api.get('/admin/users');
};

const updateUserRole = async (id, role) => {
    return await api.put(`/admin/users/${id}`, { role });
};

const deleteUser = async (id) => {
    return await api.delete(`/admin/users/${id}`);
};

const getSystemStats = async () => {
    return await api.get('/admin/stats');
};

const getSettings = async () => {
    return await api.get('/admin/settings');
};

const updateSettings = async (settings) => {
    return await api.put('/admin/settings', settings);
};


const getDiseaseCures = async () => {
    return await api.get('/admin/disease-cures');
};

const createOrUpdateDiseaseCure = async (data) => {
    return await api.post('/admin/disease-cures', data);
};

const deleteDiseaseCure = async (id) => {
    return await api.delete(`/admin/disease-cures/${id}`);
};

const adminService = {
    getUsers,
    updateUserRole,
    deleteUser,
    getSystemStats,
    getSettings,
    updateSettings,
    getDiseaseCures,
    createOrUpdateDiseaseCure,
    deleteDiseaseCure
};

export default adminService;
