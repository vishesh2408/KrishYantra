import { 
    BACKEND_URI, 
    WEATHER_API_URL, 
    GEOCODING_API_URL, 
    APP_NAME 
} from "@env";

export const ENV = {
    BACKEND_URI: BACKEND_URI || 'http://localhost:5000/api',
    APP_NAME: APP_NAME || 'KrishYantra App',
    WEATHER_API_URL: WEATHER_API_URL || 'https://api.open-meteo.com/v1/forecast',
    GEOCODING_API_URL: GEOCODING_API_URL || 'https://geocoding-api.open-meteo.com/v1/search'
};

export const API_URL = ENV.BACKEND_URI;
console.log('Using API_URL:', API_URL);
export default ENV;
