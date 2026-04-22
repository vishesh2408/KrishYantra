import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/expert` : 'http://localhost:5000/api/expert';

// Get token helper
const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const getPendingReviews = async () => {
    const response = await axios.get(`${API_URL}/pending`, {
        headers: getAuthHeader()
    });
    return response.data.data;
};

const submitReview = async (reviewData) => {
    const response = await axios.post(`${API_URL}/submit`, reviewData, {
        headers: getAuthHeader()
    });
    return response.data;
};

const getExpertStats = async () => {
    const response = await axios.get(`${API_URL}/stats`, {
        headers: getAuthHeader()
    });
    return response.data.data;
};

const expertService = {
    getPendingReviews,
    submitReview,
    getExpertStats
};

export default expertService;
