import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ENV } from '../config';

const API_URL = `${ENV.BACKEND_URI}/expert`;

const getAuthHeader = async () => {
    try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            return {
                Authorization: `Bearer ${token}`
            };
        }
    } catch (error) {
        console.error("Error retrieving token", error);
    }
    return {};
};

const getPendingReviews = async () => {
    const headers = await getAuthHeader();
    const response = await axios.get(`${API_URL}/pending`, { headers });
    return response.data.data; // Return the inner data object { soil: [], ... }
};

const submitReview = async (reviewData) => {
    const headers = await getAuthHeader();
    const response = await axios.post(`${API_URL}/submit`, reviewData, { headers });
    return response.data;
};

const getExpertStats = async () => {
    const headers = await getAuthHeader();
    const response = await axios.get(`${API_URL}/stats`, { headers });
    return response.data.data;
};

export default {
    getPendingReviews,
    submitReview,
    getExpertStats
};
