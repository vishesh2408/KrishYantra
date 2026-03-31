import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Cloud, CloudRain, Sun, Wind, Droplets, MapPin, Loader2 } from 'lucide-react';

const WeatherWidget = () => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [locationLoading, setLocationLoading] = useState(false);

    // Default location fallback (Delhi, India)
    const [location, setLocation] = useState({ lat: 28.61, lon: 77.20 });

    const getUserLocation = () => {
        setLocationLoading(true);
        if (navigator.geolocation) {

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    console.log("📍 Got User Location:", position.coords);
                    setLocation({
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    });
                    setLocationLoading(false);
                },
                (err) => {
                    console.warn("Location access denied or failed.", err);
                    setLocationLoading(false);
                }
            );
        } else {
            console.warn("Geolocation not supported");
            setLocationLoading(false);
        }
    };

    useEffect(() => {
        // Try getting location on mount
        getUserLocation();
    }, []);

    useEffect(() => {
        const fetchWeather = async () => {
            setLoading(true);
            try {
                const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                const url = `${apiUrl}/weather?lat=${location.lat}&lon=${location.lon}`;

                const res = await axios.get(url);

                if (res.data.success) {
                    setWeather(res.data.data);
                } else {
                    setError("Weather data unavailable");
                }
            } catch (err) {
                console.error("Weather fetch failed", err);
                setError("Weather service unavailable");
            } finally {
                setLoading(false);
            }
        };

        fetchWeather();
    }, [location]);

    if (loading && !weather) return <div className="animate-pulse h-32 bg-slate-100 rounded-2xl w-full"></div>;
    if (error) return <div className="h-32 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center p-4 text-center text-sm">{error}</div>;

    const getWeatherIcon = (condition) => {
        switch (condition?.toLowerCase()) {
            case 'rain': return <CloudRain className="text-blue-500" size={32} />;
            case 'clear': return <Sun className="text-yellow-500" size={32} />;
            case 'clouds': return <Cloud className="text-slate-500" size={32} />;
            default: return <Sun className="text-orange-500" size={32} />;
        }
    };

    return (
        <div className="bg-white/80 backdrop-blur-md border border-white/50 p-6 rounded-3xl shadow-sm flex items-center justify-between relative overflow-hidden group">
            <div>
                <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                    <span className="font-medium truncate max-w-[150px]">{weather?.city}</span>
                    <button
                        onClick={getUserLocation}
                        disabled={locationLoading}
                        className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-emerald-600"
                        title="Update Current Location"
                    >
                        {locationLoading ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} />}
                    </button>
                    <span>• Today</span>
                </div>
                <div className="text-4xl font-black text-slate-800 flex items-center gap-2">
                    {weather?.temp}° <span className="text-lg text-slate-400 font-medium">C</span>
                </div>
                <div className="text-slate-500 font-medium">{weather?.condition}</div>
            </div>

            <div className="flex flex-col items-end gap-3">
                {getWeatherIcon(weather?.condition)}
                <div className="flex gap-3 text-xs font-bold text-slate-400">
                    <div className="flex items-center gap-1">
                        <Droplets size={14} /> {weather?.humidity}%
                    </div>
                    <div className="flex items-center gap-1">
                        <Wind size={14} /> {weather?.windSpeed} km/h
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WeatherWidget;
