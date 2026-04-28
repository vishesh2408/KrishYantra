import axios from 'axios';
import https from 'https';

const WEATHER_API_BASE = 'https://api.weatherapi.com/v1';
const httpsAgent = new https.Agent({ rejectUnauthorized: false });

// GET /api/weather?lat=...&lon=... (existing OpenWeather-compatible endpoint)
export const getWeather = async (req, res) => {
    try {
        const { lat, lon, city } = req.query;
        const apiKey = process.env.WEATHERAPI_KEY || process.env.WEATHER_API_KEY;

        if (!city && (!lat || !lon)) {
            console.log('Weather Validation Failed. Query:', req.query);
            return res.status(400).json({ 
                success: false, 
                error: 'Required parameters missing. Provide "city" OR ("lat" AND "lon").',
                received: req.query 
            });
        }

        const query = city ? city : `${lat},${lon}`;
        console.log(`Fetching weather for: ${query}`);

        const response = await axios.get(`${WEATHER_API_BASE}/current.json`, {
            params: { key: apiKey, q: query, aqi: 'no' },
            httpsAgent
        });

        const data = response.data;
        res.json({
            success: true,
            data: {
                city: data.location.name,
                temp: Math.round(data.current.temp_c),
                condition: data.current.condition.text,
                humidity: data.current.humidity,
                windSpeed: Math.round(data.current.wind_kph)
            }
        });
    } catch (error) {
        const status = error.response?.status || 500;
        const errorData = error.response?.data || error.message;
        console.error(`Weather API Error (${status}):`, errorData);
        res.status(status).json({ 
            success: false, 
            error: 'Weather service error',
            details: errorData
        });
    }
};

// GET /api/weather/detailed?lat=...&lon=... (New comprehensive endpoint for WeatherAPI.com)
export const getDetailedWeather = async (req, res) => {
    try {
        const { lat, lon } = req.query;
        const apiKey = process.env.WEATHERAPI_KEY || process.env.WEATHER_API_KEY;

        if (!lat || !lon) {
            return res.status(400).json({ success: false, error: 'lat and lon are required' });
        }

        if (!apiKey) {
            console.error('Weather API Key missing in environment variables');
            return res.status(500).json({ success: false, error: 'Weather API configuration missing' });
        }

        // Fetch forecast (includes current + 3-day forecast + astro)
        const response = await axios.get(`${WEATHER_API_BASE}/forecast.json`, {
            params: { key: apiKey, q: `${lat},${lon}`, days: 3, aqi: 'yes', alerts: 'yes' },
            httpsAgent
        });

        const d = response.data;
        if (!d || !d.location || !d.current || !d.forecast) {
            throw new Error('Invalid response structure from Weather API');
        }

        const result = {
// ... existing lines ...
            // Location
            location: {
                name: d.location.name,
                region: d.location.region,
                country: d.location.country,
                localtime: d.location.localtime,
            },
            // Current
            current: {
                temp_c: d.current.temp_c,
                temp_f: d.current.temp_f,
                feelslike_c: d.current.feelslike_c,
                feelslike_f: d.current.feelslike_f,
                condition: d.current.condition.text,
                icon: d.current.condition.icon,
                wind_kph: d.current.wind_kph,
                wind_dir: d.current.wind_dir,
                humidity: d.current.humidity,
                cloud: d.current.cloud,
                precip_mm: d.current.precip_mm,
                pressure_mb: d.current.pressure_mb,
                vis_km: d.current.vis_km,
                uv: d.current.uv,
                dewpoint_c: d.current.dewpoint_c,
                gust_kph: d.current.gust_kph,
                is_day: d.current.is_day,
                last_updated: d.current.last_updated,
            },
            // 3-Day Forecast
            forecast: d.forecast.forecastday.map(day => ({
                date: day.date,
                maxtemp_c: day.day.maxtemp_c,
                mintemp_c: day.day.mintemp_c,
                avgtemp_c: day.day.avgtemp_c,
                maxwind_kph: day.day.maxwind_kph,
                totalprecip_mm: day.day.totalprecip_mm,
                avghumidity: day.day.avghumidity,
                condition: day.day.condition.text,
                icon: day.day.condition.icon,
                daily_chance_of_rain: day.day.daily_chance_of_rain,
                uv: day.day.uv,
                // Astro
                astro: {
                    sunrise: day.astro.sunrise,
                    sunset: day.astro.sunset,
                    moonrise: day.astro.moonrise,
                    moonset: day.astro.moonset,
                    moon_phase: day.astro.moon_phase,
                },
                // Hourly (every 3 hours for compactness)
                hours: (day.hour || []).filter((_, i) => i % 3 === 0).map(h => ({
                    time: h.time?.split(' ')[1] || '00:00',
                    temp_c: h.temp_c,
                    condition: h.condition?.text || 'N/A',
                    icon: h.condition?.icon || '',
                    chance_of_rain: h.chance_of_rain,
                    wind_kph: h.wind_kph,
                    humidity: h.humidity,
                }))
            })),
            // Alerts
            alerts: d.alerts?.alert || []
        };

        res.json({ success: true, data: result });
    } catch (error) {
        const errorData = error.response?.data;
        console.error('Detailed Weather Error:', JSON.stringify(errorData || error.message));
        
        // Return a more descriptive error if available
        const errorMsg = errorData?.error?.message || 'Weather service unavailable';
        res.status(error.response?.status || 500).json({ 
            success: false, 
            error: errorMsg,
            details: errorData || error.message
        });
    }
};
