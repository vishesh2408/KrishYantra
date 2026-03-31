import api from './apiClient';

const createBug = async (data) => {
    return await api.post('/support/bugs', data);
};

const getBugs = async () => {
    return await api.get('/support/bugs');
};

const supportService = {
    createBug,
    getBugs
};

export default supportService;
