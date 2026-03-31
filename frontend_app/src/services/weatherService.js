import axios from 'axios';

import { ENV } from '../config';

const WEATHER_API_URL = ENV.WEATHER_API_URL;
const GEOCODING_API_URL = ENV.GEOCODING_API_URL;

export const weatherService = {
    // Get Current Weather & Soil Data
    getCurrentWeather: async (lat, lon) => {
        try {
            const response = await axios.get(WEATHER_API_URL, {
                params: {
                    latitude: lat,
                    longitude: lon,
                    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,soil_temperature_0cm,soil_moisture_0_to_1cm',
                    daily: 'temperature_2m_max,temperature_2m_min,rain_sum',
                    timezone: 'auto'
                }
            });
            return response.data;
        } catch (error) {
            console.error("Error fetching weather:", error);
            throw error;
        }
    },

    // Search Location by Name
    searchLocation: async (query) => {
        try {
            const response = await axios.get(GEOCODING_API_URL, {
                params: {
                    name: query,
                    count: 1,
                    language: 'en',
                    format: 'json'
                }
            });
            
            if (response.data.results && response.data.results.length > 0) {
                return response.data.results[0];
            }
            return null;
        } catch (error) {
            console.error("Error searching location:", error);
            throw error;
        }
    }
};
