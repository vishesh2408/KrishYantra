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

    const getWeatherIcon = (condition, size = 24) => {
        switch (condition?.toLowerCase()) {
            case 'rain': return <CloudRain className="text-blue-400" size={size} />;
            case 'clear': return <Sun className="text-yellow-400" size={size} />;
            case 'clouds': return <Cloud className="text-slate-300" size={size} />;
            default: return <Sun className="text-amber-400" size={size} />;
        }
    };

    return (
        <div className="bg-emerald-600 border-2 border-emerald-500 p-6 rounded-3xl flex items-center justify-between relative overflow-hidden group">
            <div className="relative z-10">
                <div className="flex items-center gap-2 text-white/80 text-sm mb-1">
                    <span className="font-bold truncate max-w-[150px]">{weather?.city}</span>
                    <button
                        onClick={getUserLocation}
                        disabled={locationLoading}
                        className="p-1 hover:bg-white/20 rounded-full transition-colors text-white/60 hover:text-white"
                        title="Update Current Location"
                    >
                        {locationLoading ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} />}
                    </button>
                    <span className="font-medium">• Today</span>
                </div>
                <div className="text-4xl font-black text-white flex items-center gap-2">
                    {weather?.temp}° <span className="text-lg text-white/60 font-medium">C</span>
                </div>
                <div className="text-white/80 font-bold uppercase text-[10px] tracking-widest mt-1">{weather?.condition}</div>
            </div>

            <div className="flex flex-col items-end gap-3 relative z-10">
                <div className="bg-white/20 p-3 rounded-2xl border border-white/30 shadow-sm text-white">
                    {getWeatherIcon(weather?.condition, 32)}
                </div>
                <div className="flex gap-3 text-[10px] font-black text-white/80 uppercase tracking-tight">
                    <div className="flex items-center gap-1">
                        <Droplets size={14} className="text-white/60" /> {weather?.humidity}%
                    </div>
                    <div className="flex items-center gap-1">
                        <Wind size={14} className="text-white/60" /> {weather?.windSpeed} <span className="text-[8px]">KM/H</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WeatherWidget;
