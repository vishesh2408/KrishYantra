import api from './apiClient';

export const getLegalContent = async (type) => {
    const response = await api.get(`/legal/${type}`);
    return response.data;
};

export const getAllLegalContents = async () => {
    const response = await api.get('/legal');
    return response.data;
};

export const updateLegalContent = async (data) => {
    const response = await api.post('/legal', data);
    return response.data;
};
