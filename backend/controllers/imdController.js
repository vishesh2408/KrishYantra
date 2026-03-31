import axios from 'axios';

// IMD Base URLs
const IMD_CITY_API = 'https://city.imd.gov.in/api';
const IMD_MAUSAM_API = 'https://mausam.imd.gov.in/api';

// Common headers to avoid being blocked by IMD (they often block simple axios bots)
const imdHeaders = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
};

const axiosConfig = {
    headers: imdHeaders,
    timeout: 10000, // 10s timeout
};

const handleImdError = (res, error, serviceName) => {
    console.error(`[IMD Error] ${serviceName}:`, error.response?.status, error.response?.data || error.message);
    const status = error.response?.status || 500;
    const message = error.response?.data?.message || error.message;
    res.status(status).json({ 
        success: false, 
        error: `IMD ${serviceName} failed`, 
        message 
    });
};

export const getCityWeather = async (req, res) => {
    try {
        const { id } = req.query; // e.g. 42182 for Delhi
        const response = await axios.get(`${IMD_CITY_API}/cityweather.php?id=${id || '42182'}`, axiosConfig);
        res.json({ success: true, data: response.data });
    } catch (error) {
        handleImdError(res, error, 'City Weather API');
    }
};

export const getDistrictNowcast = async (req, res) => {
    try {
        const { id } = req.query; // District ID
        const response = await axios.get(`${IMD_MAUSAM_API}/nowcast_district_api.php?id=${id || '1'}`, axiosConfig);
        res.json({ success: true, data: response.data });
    } catch (error) {
        handleImdError(res, error, 'Nowcast API');
    }
};

export const getDistrictWarnings = async (req, res) => {
    try {
        const { id } = req.query; // District ID
        const response = await axios.get(`${IMD_MAUSAM_API}/warnings_district_api.php?id=${id || '1'}`, axiosConfig);
        res.json({ success: true, data: response.data });
    } catch (error) {
        handleImdError(res, error, 'Warnings API');
    }
};

export const getDistrictRainfall = async (req, res) => {
    try {
        const { id } = req.query; // District ID
        const response = await axios.get(`${IMD_MAUSAM_API}/districtwise_rainfall_api.php?id=${id || '1'}`, axiosConfig);
        res.json({ success: true, data: response.data });
    } catch (error) {
        handleImdError(res, error, 'Rainfall API');
    }
};

export const getStateRainfall = async (req, res) => {
    try {
        const response = await axios.get(`${IMD_MAUSAM_API}/statewise_rainfall_api.php`, axiosConfig);
        res.json({ success: true, data: response.data });
    } catch (error) {
        handleImdError(res, error, 'State Rainfall API');
    }
};

export const getAWSData = async (req, res) => {
    try {
        const { sid } = req.query; // State ID
        const url = sid ? `${IMD_CITY_API}/aws_data_api.php?sid=${sid}` : `${IMD_CITY_API}/aws_data_api.php`;
        const response = await axios.get(url, axiosConfig);
        res.json({ success: true, data: response.data });
    } catch (error) {
        handleImdError(res, error, 'AWS Data API');
    }
};
