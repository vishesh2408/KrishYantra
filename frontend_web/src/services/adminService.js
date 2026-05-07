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

const getLegalContents = async () => {
    return await api.get('/legal');
};

const getLegalByType = async (type, lang = 'en') => {
    return await api.get(`/legal/${type}?lang=${lang}`);
};

const updateLegalContent = async (data) => {
    return await api.post('/legal', data);
};

const getDeletionRequests = async () => {
    return await api.get('/admin/deletion-requests');
};

const updateDeletionRequestStatus = async (id, status) => {
    return await api.put(`/admin/deletion-requests/${id}`, { status });
};

const getAdminAlerts = async () => {
    return await api.get('/alerts/admin');
};

const createAlert = async (data) => {
    return await api.post('/alerts', data);
};

const updateAlert = async (id, data) => {
    return await api.put(`/alerts/${id}`, data);
};

const deleteAlert = async (id) => {
    return await api.delete(`/alerts/${id}`);
};

const getSystemActivities = async () => {
    return await api.get('/admin/activities');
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
    deleteDiseaseCure,
    getLegalContents,
    getLegalByType,
    updateLegalContent,
    getDeletionRequests,
    updateDeletionRequestStatus,
    getAdminAlerts,
    createAlert,
    updateAlert,
    deleteAlert,
    getSystemActivities
};

export default adminService;
