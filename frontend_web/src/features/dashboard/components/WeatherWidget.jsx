import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Cloud, CloudRain, Sun, Wind, Droplets, MapPin, Loader2, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';

const WeatherWidget = () => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [locationLoading, setLocationLoading] = useState(false);

    // Default location fallback (Delhi, India)
    const [location, setLocation] = useState({ lat: 28.61, lon: 77.20 });

    const { translations } = useLanguage();
    const common = translations?.common || {};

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

    const getWeatherTheme = (condition) => {
        const c = condition?.toLowerCase() || '';
        if (c.includes('rain')) return { Icon: CloudRain, color: '#60A5FA', iconClass: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20' };
        if (c.includes('cloud')) return { Icon: Cloud, color: '#94A3B8', iconClass: 'text-slate-300', bg: 'bg-slate-300/10', border: 'border-slate-300/20' };
        return { Icon: Sun, color: '#FBBF24', iconClass: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20' };
    };

    const theme = getWeatherTheme(weather?.condition);

    const renderTrendCurve = () => {
        const path = "M0,80 Q15,40 30,70 T60,60 T90,75 T120,40 T150,65";

        return (
            <div className="flex-1 h-16 relative mx-4">
                <svg viewBox="0 0 150 100" className="w-full h-full" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="curveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor={theme.color} stopOpacity="0.4" />
                            <stop offset="100%" stopColor={theme.color} stopOpacity="0" />
                        </linearGradient>
                    </defs>
                    <path 
                        d={`${path} L150,100 L0,100 Z`} 
                        fill="url(#curveGradient)" 
                    />
                    <path 
                        d={path} 
                        fill="none" 
                        stroke={theme.color} 
                        strokeWidth="2" 
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </div>
        );
    };

    return (
        <div className="bg-[#064E3B] border border-white/5 p-5 rounded-[2.5rem] flex flex-col relative overflow-hidden group shadow-2xl">
            <div className="flex justify-between items-center relative z-10">
                {/* Left Section: Location & Temp */}
                <div className="flex flex-col gap-1 min-w-[100px]">
                    <div className="flex items-center gap-1.5 text-white/70 text-[11px] font-medium">
                        <span className="truncate max-w-[80px]">{weather?.city}</span>
                        <MapPin size={10} />
                        <span>• {common.today || "Today"}</span>
                    </div>
                    <div className="text-5xl font-black text-white leading-none mt-2 flex items-baseline gap-1">
                        {weather?.temp}° <span className="text-xl text-white/40 font-bold">C</span>
                    </div>
                    <div className="text-white/60 font-bold uppercase text-[10px] tracking-widest mt-1">{weather?.condition}</div>
                </div>

                {/* Middle Section: Trend Curve */}
                {renderTrendCurve()}

                {/* Right Section: Large Icon */}
                <div className={`${theme.bg} p-4 rounded-3xl border ${theme.border} backdrop-blur-md shadow-inner transition-colors duration-500`}>
                    <theme.Icon className={theme.iconClass} size={36} />
                </div>
            </div>

            {/* Bottom Stats: Positioned like the reference image */}
            <div className="flex justify-end gap-4 mt-2 pr-2 relative z-10">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-white/60">
                    <Droplets size={14} className="text-white/40" /> {weather?.humidity}%
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-white/60">
                    <Wind size={14} className="text-white/40" /> {weather?.windSpeed} <span className="text-[9px] opacity-60">KM/H</span>
                </div>
                <button
                    onClick={getUserLocation}
                    disabled={locationLoading}
                    className="ml-2 p-1 hover:bg-white/10 rounded-full transition-all text-white/30 hover:text-white"
                >
                    <RefreshCw size={12} className={locationLoading ? 'animate-spin' : ''} />
                </button>
            </div>
        </div>
    );
};


export default WeatherWidget;
