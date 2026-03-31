import axios from 'axios';

// Using Open-Meteo for free weather data (No API Key required)
const BASE_URL = import.meta.env.VITE_WEATHER_API_URL || 'https://api.open-meteo.com/v1/forecast';

export const weatherService = {
  getCurrentWeather: async (lat, lon) => {
    try {
      const response = await axios.get(BASE_URL, {
        params: {
          latitude: lat,
          longitude: lon,
          current: 'temperature_2m,relative_humidity_2m,rain,wind_speed_10m,soil_temperature_0cm,soil_moisture_0_to_1cm',
          daily: 'temperature_2m_max,temperature_2m_min,rain_sum',
          timezone: 'auto'
        }
      });
      return response.data;
    } catch (error) {
      console.error("Weather fetch failed", error);
      throw error;
    }
  },

  searchLocation: async (query) => {
    try {
      const response = await axios.get(import.meta.env.VITE_GEOCODING_API_URL || 'https://geocoding-api.open-meteo.com/v1/search', {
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
      throw new Error('Location not found');
    } catch (error) {
      console.error("Location search failed", error);
      throw error;
    }
  }
};
