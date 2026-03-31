import api from './apiClient';

const getQueries = async () => {
    return await api.get('/verified-queries');
};

const createQuery = async (queryData) => {
    return await api.post('/verified-queries', queryData);
};

const updateQuery = async (id, queryData) => {
    return await api.put(`/verified-queries/${id}`, queryData);
};

const deleteQuery = async (id) => {
    return await api.delete(`/verified-queries/${id}`);
};

const verifiedQueryService = {
    getQueries,
    createQuery,
    updateQuery,
    deleteQuery
};

export default verifiedQueryService;
