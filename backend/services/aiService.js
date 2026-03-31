import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

const getAiServiceUrl = () => process.env.AI_SERVICE_URL || 'http://localhost:5001';

// Predict optimized crop based on soil/weather data
export const predictCrop = async (data) => {
    try {
        const response = await axios.post(`${getAiServiceUrl()}/predict_crop`, data);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.error || 'AI Service Error');
    }
};

// Predict fertilizer
export const predictFertilizer = async (data) => {
    try {
        const response = await axios.post(`${getAiServiceUrl()}/predict_fertilizer`, data);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.error || 'AI Service Error');
    }
};

// Predict yield
export const predictYield = async (data) => {
    try {
        const response = await axios.post(`${getAiServiceUrl()}/predict_yield`, data);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.error || 'AI Service Error');
    }
};

export const getYieldOptions = async () => {
    try {
        const response = await axios.get(`${getAiServiceUrl()}/yield_options`);
        return response.data;
    } catch (error) {
        console.error("AI Service Error (yield_options):", error.message);
        if (error.code) console.error("Error Code:", error.code);
        if (error.response) console.error("Response:", error.response.status, error.response.data);
        throw new Error(error.response?.data?.error || 'AI Service Error');
    }
};

// Detect disease from image
export const detectDisease = async (imagePath) => {
    try {
        const form = new FormData();
        form.append('image', fs.createReadStream(imagePath));

        const response = await axios.post(`${getAiServiceUrl()}/predict_disease`, form, {
            headers: {
                ...form.getHeaders()
            }
        });
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.error || 'AI Service Error');
    }
};

export const predictPrice = async (data) => {
    try {
        const response = await axios.post(`${getAiServiceUrl()}/predict_price`, data);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.error || 'AI Service Error');
    }
};
