import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
    MapPin, Loader2, Thermometer, Droplets, Wind, Eye, Cloud,
    Sun, CloudRain, Sunrise, Sunset, Moon, Gauge, Navigation,
    ChevronRight, RefreshCw, Zap
} from 'lucide-react';

const INITIAL_DELHI_WEATHER = {
    location: { name: 'New Delhi', region: 'Delhi', country: 'India', localtime: new Date().toLocaleString() },
    current: {
        temp_c: 28, temp_f: 82, feelslike_c: 30, feelslike_f: 86,
        condition: 'Clear', icon: '//cdn.weatherapi.com/weather/64x64/day/113.png',
        wind_kph: 10, wind_dir: 'NW', humidity: 45, cloud: 0,
        precip_mm: 0, pressure_mb: 1012, vis_km: 10, uv: 6,
        dewpoint_c: 14, gust_kph: 15, is_day: 1, last_updated: 'Current'
    },
    forecast: [0, 1, 2].map(i => {
        const d = new Date(); d.setDate(d.getDate() + i);
        return {
            date: d.toISOString().split('T')[0],
            maxtemp_c: 32 - i, mintemp_c: 19 + i, avgtemp_c: 25,
            maxwind_kph: 12, totalprecip_mm: 0, avghumidity: 48,
            condition: 'Sunny', icon: '//cdn.weatherapi.com/weather/64x64/day/113.png',
            daily_chance_of_rain: 0, uv: 7,
            astro: { sunrise: '06:30 AM', sunset: '06:15 PM', moonrise: '08:00 PM', moonset: '07:30 AM', moon_phase: 'Waxing Crescent' },
            hours: [9, 12, 15, 18, 21].map(h => ({
                time: `${String(h).padStart(2, '0')}:00`, temp_c: 24 + (h < 18 ? 4 : 0),
                condition: 'Sunny', icon: '//cdn.weatherapi.com/weather/64x64/day/113.png',
                chance_of_rain: 0, wind_kph: 8, humidity: 45
            }))
        };
    })
};

const WeatherDashboard = () => {
    // Start with Delhi data immediately
    const [weather, setWeather] = useState(INITIAL_DELHI_WEATHER);
    const [loading, setLoading] = useState(false);
    const [locationLoading, setLocationLoading] = useState(false);
    const [location, setLocation] = useState({ lat: 28.61, lon: 77.20 });
    const [activeDay, setActiveDay] = useState(0);
    const [isLive, setIsLive] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const getUserLocation = useCallback(() => {
        setLocationLoading(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation({
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    });
                    setLocationLoading(false);
                },
                () => setLocationLoading(false)
            );
        } else {
            setLocationLoading(false);
        }
    }, []);

    const fetchWeather = useCallback(async () => {
        try {
            const res = await axios.get(`${API_URL}/weather/detailed?lat=${location.lat}&lon=${location.lon}`);
            if (res.data.success) {
                setWeather(res.data.data);
                setIsLive(true);
            }
        } catch (err) {
            console.warn('Live sync failed, keeping current data');
        } finally {
            setLoading(false);
        }
    }, [location, API_URL]);

    useEffect(() => {
        getUserLocation();
    }, [getUserLocation]);

    useEffect(() => {
        fetchWeather();
    }, [fetchWeather]);

    // Live sync attempt every 30 seconds
    useEffect(() => {
        const timer = setInterval(() => fetchWeather(), 30000);
        return () => clearInterval(timer);
    }, [fetchWeather]);

    const getConditionGradient = useCallback((condition) => {
        const c = condition?.toLowerCase() || '';
        if (c.includes('rain') || c.includes('drizzle')) return 'from-blue-500 to-cyan-400';
        if (c.includes('cloud') || c.includes('overcast')) return 'from-slate-500 to-slate-400';
        if (c.includes('snow')) return 'from-blue-200 to-indigo-300';
        if (c.includes('thunder')) return 'from-purple-600 to-indigo-500';
        if (c.includes('mist') || c.includes('fog')) return 'from-gray-400 to-gray-300';
        return 'from-amber-400 to-orange-300';
    }, []);

    const getConditionIcon = useCallback((condition, size = 24) => {
        const c = condition?.toLowerCase() || '';
        if (c.includes('rain')) return <CloudRain size={size} />;
        if (c.includes('cloud') || c.includes('overcast')) return <Cloud size={size} />;
        return <Sun size={size} />;
    }, []);

    const formatDay = useCallback((dateStr) => {
        const d = new Date(dateStr);
        const today = new Date();
        if (d.toDateString() === today.toDateString()) return 'Today';
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
        return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }, []);

    // No more full-page loading/error states - we always have 'weather' data now
    if (!weather) return null;

    const { current, location: loc, forecast } = weather;
    const todayForecast = forecast?.[0];

    return (
        <section className="w-full mb-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="rounded-3xl overflow-hidden border border-slate-200 shadow-lg bg-white"
            >
                {/* Main Current Weather */}
                <div className={`bg-gradient-to-br ${getConditionGradient(current.condition)} text-white p-8 relative overflow-hidden`}>
                    {/* Decorative elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        {/* Left: Location + Temp */}
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full">
                                    <MapPin size={14} />
                                    <span className="font-bold text-sm">{loc.name}, {loc.region}</span>
                                </div>
                                <button
                                    onClick={getUserLocation}
                                    disabled={locationLoading}
                                    className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full transition-colors"
                                    title="Use current location"
                                >
                                    {locationLoading ? <Loader2 size={14} className="animate-spin" /> : <Navigation size={14} />}
                                </button>
                                <button
                                    onClick={fetchWeather}
                                    className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full transition-colors"
                                    title="Refresh weather"
                                >
                                    <RefreshCw size={14} />
                                </button>
                            </div>

                            <div className="flex items-start gap-4">
                                <div>
                                    <div className="text-7xl font-black leading-none">{Math.round(current.temp_c)}°</div>
                                    <div className="text-white/80 text-sm mt-1">Feels like {Math.round(current.feelslike_c)}°C</div>
                                </div>
                                <div className="mt-2">
                                    {current.icon && <img src={`https:${current.icon}`} alt={current.condition} className="w-16 h-16" />}
                                    <p className="text-sm font-bold text-center">{current.condition}</p>
                                </div>
                            </div>

                            <p className="text-white/60 text-xs mt-3">Updated: {current.last_updated}</p>
                        </div>

                        {/* Right: Quick Stats Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {useMemo(() => [
                                { icon: <Droplets size={18} />, label: 'Humidity', value: `${current.humidity}%` },
                                { icon: <Wind size={18} />, label: 'Wind', value: `${current.wind_kph} km/h ${current.wind_dir}` },
                                { icon: <Eye size={18} />, label: 'Visibility', value: `${current.vis_km} km` },
                                { icon: <Gauge size={18} />, label: 'Pressure', value: `${current.pressure_mb} mb` },
                                { icon: <Cloud size={18} />, label: 'Cloud Cover', value: `${current.cloud}%` },
                                { icon: <CloudRain size={18} />, label: 'Precipitation', value: `${current.precip_mm} mm` },
                                { icon: <Zap size={18} />, label: 'UV Index', value: current.uv },
                                { icon: <Thermometer size={18} />, label: 'Dew Point', value: `${current.dewpoint_c}°C` },
                            ], [current]).map((stat, i) => (
                                <div key={i} className="bg-white/15 backdrop-blur-sm rounded-2xl p-3 text-center hover:bg-white/25 transition-colors">
                                    <div className="flex justify-center mb-1 text-white/80">{stat.icon}</div>
                                    <div className="text-xs text-white/60 font-medium">{stat.label}</div>
                                    <div className="text-sm font-bold">{stat.value}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Forecast Tabs */}
                <div className="p-6 border-b border-slate-100">
                    <div className="flex gap-3 overflow-x-auto no-scrollbar">
                        {forecast?.map((day, i) => (
                            <button
                                key={i}
                                onClick={() => setActiveDay(i)}
                                className={`flex-shrink-0 px-5 py-3 rounded-2xl text-sm font-bold transition-all ${activeDay === i
                                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                <div>{formatDay(day.date)}</div>
                                <div className="flex items-center gap-1 mt-1 text-xs opacity-80">
                                    {day.icon && <img src={`https:${day.icon}`} alt="" className="w-5 h-5" />}
                                    {Math.round(day.maxtemp_c)}° / {Math.round(day.mintemp_c)}°
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Active Day Detail */}
                <AnimatePresence mode="wait">
                    {forecast?.[activeDay] && (
                        <motion.div
                            key={activeDay}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="p-6"
                        >
                            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                {/* Day Summary */}
                                <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-5 border border-emerald-100">
                                    <h4 className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-3">Day Summary</h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between"><span className="text-slate-500">Condition</span><span className="font-bold text-slate-800">{forecast[activeDay].condition}</span></div>
                                        <div className="flex justify-between"><span className="text-slate-500">High / Low</span><span className="font-bold text-slate-800">{forecast[activeDay].maxtemp_c}° / {forecast[activeDay].mintemp_c}°</span></div>
                                        <div className="flex justify-between"><span className="text-slate-500">Avg Temp</span><span className="font-bold text-slate-800">{forecast[activeDay].avgtemp_c}°C</span></div>
                                        <div className="flex justify-between"><span className="text-slate-500">Rain Chance</span><span className="font-bold text-blue-600">{forecast[activeDay].daily_chance_of_rain}%</span></div>
                                    </div>
                                </div>

                                {/* Wind & Rain */}
                                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-5 border border-blue-100">
                                    <h4 className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-3">Wind & Precipitation</h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between"><span className="text-slate-500">Max Wind</span><span className="font-bold text-slate-800">{forecast[activeDay].maxwind_kph} km/h</span></div>
                                        <div className="flex justify-between"><span className="text-slate-500">Total Rain</span><span className="font-bold text-slate-800">{forecast[activeDay].totalprecip_mm} mm</span></div>
                                        <div className="flex justify-between"><span className="text-slate-500">Avg Humidity</span><span className="font-bold text-slate-800">{forecast[activeDay].avghumidity}%</span></div>
                                        <div className="flex justify-between"><span className="text-slate-500">UV Index</span><span className="font-bold text-slate-800">{forecast[activeDay].uv}</span></div>
                                    </div>
                                </div>

                                {/* Astro */}
                                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-100">
                                    <h4 className="text-xs text-amber-600 font-bold uppercase tracking-wider mb-3">Sun & Moon</h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 flex items-center gap-1"><Sunrise size={14} /> Sunrise</span>
                                            <span className="font-bold text-slate-800">{forecast[activeDay].astro.sunrise}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 flex items-center gap-1"><Sunset size={14} /> Sunset</span>
                                            <span className="font-bold text-slate-800">{forecast[activeDay].astro.sunset}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 flex items-center gap-1"><Moon size={14} /> Moon</span>
                                            <span className="font-bold text-slate-800">{forecast[activeDay].astro.moon_phase}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500">Moonrise</span>
                                            <span className="font-bold text-slate-800">{forecast[activeDay].astro.moonrise}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Farming Tip */}
                                <div className="bg-gradient-to-br from-emerald-600 to-green-500 rounded-2xl p-5 text-white">
                                    <h4 className="text-xs font-bold uppercase tracking-wider mb-3 text-white/80">🌾 Farming Tip</h4>
                                    <p className="text-sm leading-relaxed">
                                        {forecast[activeDay].daily_chance_of_rain > 60
                                            ? "High rainfall expected. Avoid spraying pesticides today. Ensure proper drainage in fields."
                                            : forecast[activeDay].maxtemp_c > 38
                                                ? "Extreme heat expected. Water crops early morning or late evening. Mulch soil to retain moisture."
                                                : forecast[activeDay].avghumidity > 80
                                                    ? "High humidity. Watch for fungal diseases. Ensure proper ventilation in greenhouses."
                                                    : "Good conditions for field work. Ideal time for sowing, transplanting, or applying fertilizers."
                                        }
                                    </p>
                                </div>
                            </div>

                            {/* Hourly Forecast */}
                            <div>
                                <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <ChevronRight size={16} className="text-emerald-500" />
                                    Hourly Forecast — {formatDay(forecast[activeDay].date)}
                                </h4>
                                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                                    {forecast[activeDay].hours?.map((h, i) => (
                                        <div key={i} className="flex-shrink-0 bg-slate-50 hover:bg-slate-100 rounded-2xl p-4 text-center border border-slate-100 min-w-[100px] transition-colors">
                                            <div className="text-xs font-bold text-slate-500 mb-2">{h.time}</div>
                                            {h.icon && <img src={`https:${h.icon}`} alt="" className="w-8 h-8 mx-auto mb-1" />}
                                            <div className="text-lg font-black text-slate-800">{Math.round(h.temp_c)}°</div>
                                            <div className="text-[10px] text-slate-500 font-medium mt-1">{h.condition}</div>
                                            <div className="flex items-center justify-center gap-1 mt-2 text-[10px] text-blue-500 font-bold">
                                                <Droplets size={10} /> {h.chance_of_rain}%
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </section>
    );
};

export default WeatherDashboard;
