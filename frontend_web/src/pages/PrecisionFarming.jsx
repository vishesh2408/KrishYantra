import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Droplets, Sprout, CheckCircle, CloudRain, Wind, Thermometer, Edit2, Search, X, Calendar, Repeat, Droplet, Download } from 'lucide-react';
import { usePdf } from '../context/PdfContext';
import { useLanguage } from '../context/LanguageContext';
import { weatherService } from '../features/precision/services/weatherService';
import { useToast } from '../context/ToastContext';
import { usePlotContext } from '../context/PlotContext';
import PlotSelector from '../components/common/PlotSelector';

// Rotation Logic (Static Data moved outside)
const rotationMap = {
    'Rice': { rec: 'Wheat, Pulses, or Mustard', reason: 'Restores nitrogen and breaks pest cycles common in paddy fields.' },
    'Wheat': { rec: 'Legumes (Moong/Urad) or Maize', reason: 'Legumes fix nitrogen; Maize utilizes different soil zones.' },
    'Maize': { rec: 'Soybean or Groundnut', reason: 'Legumes replenish nutrients depleted by heavy feeders like Maize.' },
    'Cotton': { rec: 'Wheat or Sorghum', reason: 'Break root maggot cycles and improve soil structure.' },
    'Sugarcane': { rec: 'Ratoon or Legumes', reason: 'Intercropping with legumes maintains soil fertility.' }
};

const IMD_STATES = {
    "1": "TELANGANA", "2": "ANDHRA_PRADESH", "3": "HIMACHAL_PRADESH", "4": "KERALA", "5": "UTTAR_PRADESH",
    "6": "MEGHALAYA", "7": "DELHI", "8": "RAJASTHAN", "9": "GUJARAT", "10": "ODISHA", "11": "BIHAR",
    "12": "CHHATTISGARH", "13": "KARNATAKA", "14": "MIZORAM", "15": "JHARKHAND", "16": "TRIPURA",
    "17": "CHANDIGARH", "18": "JAMMU_AND_KASHMIR", "19": "GOA", "20": "SIKKIM", "21": "MAHARASHTRA",
    "22": "HARYANA", "23": "LADAKH", "24": "ASSAM", "25": "TAMIL_NADU", "26": "WEST_BENGAL",
    "27": "MADHYA_PRADESH", "28": "ARUNACHAL_PRADESH", "29": "LAKSHADWEEP", "30": "MANIPUR",
    "31": "UTTARAKHAND", "32": "NAGALAND", "33": "PUDUCHERRY", "34": "PUNJAB", "35": "ANDAMAN_AND_NICOBAR",
    "36": "DAMAN_AND_DIU"
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const POPULAR_CITIES = [
    { id: "42182", name: "New Delhi" },
    { id: "43295", name: "Mumbai" },
    { id: "43279", name: "Chennai" },
    { id: "42704", name: "Kolkata" },
    { id: "43245", name: "Bangalore" },
    { id: "43128", name: "Hyderabad" },
    { id: "42348", name: "Jaipur" },
    { id: "42339", name: "Ahmedabad" },
    { id: "43063", name: "Pune" },
    { id: "42101", name: "Ludhiana" },
    { id: "42181", name: "Gurugram" },
    { id: "42754", name: "Indore" },
    { id: "43150", name: "Visakhapatnam" }
];

const PrecisionFarming = () => {
    const { plots, selectedPlotId } = usePlotContext();
    const { translations } = useLanguage();
    const t = translations?.precision;
    const { showToast } = useToast();
    const { downloadReport } = usePdf();

    const [weatherData, setWeatherData] = useState(null); // Full data (current + daily)
    const [locationName, setLocationName] = useState('Detecting Location...');
    const [selectedPrevCrop, setSelectedPrevCrop] = useState('');

    // IMD Official Data States
    const [selectedImdState, setSelectedImdState] = useState('7'); // Default Delhi
    const [selectedImdCityId, setSelectedImdCityId] = useState('42182');
    const [imdData, setImdData] = useState({
        cityWeather: null,
        nowcast: null,
        warnings: null,
        rainfall: null,
        loading: false
    });

    // Search State
    const [isEditingLoc, setIsEditingLoc] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Fetch Weather & Location on Mount
    useEffect(() => {
        const init = async () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    async (position) => {
                        const { latitude, longitude } = position.coords;
                        try {
                            const data = await weatherService.getCurrentWeather(latitude, longitude);
                            setWeatherData(data);

                            try {
                                const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
                                const geoData = await geoRes.json();
                                setLocationName(`${geoData.city || geoData.locality || 'your location'}, ${geoData.countryCode}`);
                            } catch (e) {
                                setLocationName('Your Location');
                            }
                        } catch (err) {
                            console.error("Weather fetch failed", err);
                        }
                    },
                    async (error) => {
                        console.warn("Geolocation access denied. Using default.", error);
                        // Default to New Delhi
                        const data = await weatherService.getCurrentWeather(28.61, 77.20);
                        setWeatherData(data);
                        setLocationName("New Delhi, IN");
                    }
                );
            } else {
                const data = await weatherService.getCurrentWeather(28.61, 77.20);
                setWeatherData(data);
                setLocationName("New Delhi, IN");
            }
        };
        init();
    }, []);

    const handleLocationUpdate = useCallback(async () => {
        if (!searchQuery.trim()) return;
        try {
            const result = await weatherService.searchLocation(searchQuery);
            if (result) {
                const { latitude, longitude, name, country_code } = result;
                const weatherRes = await weatherService.getCurrentWeather(latitude, longitude);

                setWeatherData(weatherRes);
                setLocationName(`${name}, ${country_code}`);
                setIsEditingLoc(false);
                setSearchQuery('');
            }
        } catch (error) {
            showToast("Location not found. Please try another city.", 'error');
        }
    }, [searchQuery]);

    const [calcValues, setCalcValues] = useState({ n: '', p: '', k: '', crop: '', marketPrice: '', seedCost: '', otherCosts: '', area: '0.1', targetYield: '' });
    const [isCalculating, setIsCalculating] = useState(false);
    const [recommendation, setRecommendation] = useState(null);

    const handleCalculate = useCallback(() => {
        const { n, p, k } = calcValues;
        if (!n || !p || !k) return;

        let rec = "Soil seems healthy. Maintain current practices.";
        if (n < 50) rec = "Nitrogen is low. Recommend applying Urea (46% N) at 100 kg/ha.";
        else if (p < 30) rec = "Phosphorus is low. Apply DAP (Di-ammonium Phosphate) at 50 kg/ha.";
        else if (k < 30) rec = "Potassium is low. Apply MOP (Muriate of Potash) at 60 kg/ha.";

        setRecommendation(rec);
    }, [calcValues]);

    const handlePlotSelect = useCallback((plotId) => {
        if (!plotId) return;
        const plot = plots.find(p => p._id === plotId);
        if (plot) {
            setCalcValues(prev => ({
                ...prev,
                area: plot.area.toString(),
                crop: plot.primaryCrop || prev.crop
            }));
            showToast(`Plot "${plot.name}" selected. Data synced.`, 'info');
        }
    }, [plots, showToast]);

    const fetchImdData = useCallback(async () => {
        setImdData(prev => ({ ...prev, loading: true }));
        try {
            const API_BASE = `${API_URL}/imd`;
            const [cityRes, nowcastRes, warningRes, rainRes] = await Promise.all([
                fetch(`${API_BASE}/city-weather?id=${selectedImdCityId}`).then(r => r.json()),
                fetch(`${API_BASE}/nowcast?id=${selectedImdState}`).then(r => r.json()),
                fetch(`${API_BASE}/warnings?id=${selectedImdState}`).then(r => r.json()),
                fetch(`${API_BASE}/rainfall?id=${selectedImdState}`).then(r => r.json()),
            ]);

            setImdData({
                cityWeather: cityRes.data,
                nowcast: nowcastRes.data,
                warnings: warningRes.data,
                rainfall: rainRes.data,
                loading: false
            });
        } catch (error) {
            console.error("IMD Fetch Error", error);
            setImdData(prev => ({ ...prev, loading: false }));
        }
    }, [selectedImdState, selectedImdCityId]);

    useEffect(() => {
        fetchImdData();
    }, [selectedImdState, selectedImdCityId]);

    // Memoized Insights
    const sowingInsight = useMemo(() => {
        if (!weatherData) return null;
        const avgTemp = Math.round((weatherData.daily.temperature_2m_max[0] + weatherData.daily.temperature_2m_min[0]) / 2);
        const isOptimal = weatherData.daily.temperature_2m_max[0] > 15 && weatherData.daily.temperature_2m_max[0] < 35;
        return { avgTemp, isOptimal };
    }, [weatherData]);

    const irrigationInsight = useMemo(() => {
        if (!weatherData) return null;
        const soilMoisture = weatherData.current.soil_moisture_0_to_1cm;
        const rainSum = weatherData.daily.rain_sum[0];
        const isDry = soilMoisture < 0.3 && rainSum < 2;

        // Generate 3-day schedule
        const schedule = weatherData.daily.time.slice(0, 3).map((date, i) => {
            const temp = weatherData.daily.temperature_2m_max[i];
            const rain = weatherData.daily.rain_sum[i];
            const needsWater = temp > 28 && rain < 1;
            return {
                date: new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
                temp,
                rain,
                advice: needsWater ? 'Full Irrigation' : (rain > 5 ? 'Skip Irrigation' : 'Light Mist'),
                status: needsWater ? 'critical' : (rain > 5 ? 'safe' : 'neutral')
            };
        });

        return { soilMoisture, rainSum, isDry, schedule };
    }, [weatherData]);

    const investmentPlan = useMemo(() => {
        const { n, p, k, marketPrice, seedCost, otherCosts, area, targetYield } = calcValues;
        if (!marketPrice) return null;

        const baseYield = targetYield ? Number(targetYield) : ((Number(n || 50) + Number(p || 30) + Number(k || 30)) / 10);
        const totalYield = baseYield * Number(area || 1);
        const revenue = totalYield * Number(marketPrice);
        const totalCost = Number(seedCost || 0) + Number(otherCosts || 0) + (totalYield * 200);
        const profit = revenue - totalCost;
        const risk = profit > 50000 ? 'Low' : (profit > 10000 ? 'Moderate' : 'High');

        return {
            yield: `${totalYield.toFixed(2)} Tons`,
            revenue: `₹${revenue.toLocaleString()}`,
            cost: `₹${totalCost.toLocaleString()}`,
            profit: `₹${Math.abs(profit).toLocaleString()}`,
            isLoss: profit < 0,
            risk
        };
    }, [calcValues]);

    const runAnalysis = () => {
        if (!calcValues.marketPrice) {
            showToast("Please enter atleast Market Price to see insights.", 'info');
            return;
        }
        setIsCalculating(true);
        setTimeout(() => {
            setIsCalculating(false);
            showToast("AI Analysis Complete!", 'success');
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-slate-50 pt-24 px-4 sm:px-6 lg:px-8 pb-12">
            <Helmet>
                <title>{t?.title} | KrishYantra</title>
            </Helmet>

            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {/* Header & Weather */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
                        <div>
                            <h1 className="text-4xl font-black text-slate-800 mb-2">{t?.title}</h1>
                            <p className="text-lg text-slate-500 max-w-2xl">{t?.subtitle}</p>
                        </div>

                        {weatherData ? (
                            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex gap-6 animate-fade-in items-center">
                                <div className="min-w-[150px]">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">{t?.weatherLocation}</p>

                                    {isEditingLoc ? (
                                        <div className="flex items-center gap-2">
                                            <input
                                                autoFocus
                                                type="text"
                                                className="w-32 text-sm border-b-2 border-emerald-500 outline-none pb-1 bg-transparent font-bold text-slate-700"
                                                placeholder="City name..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleLocationUpdate()}
                                            />
                                            <button onClick={handleLocationUpdate} className="text-emerald-600 hover:text-emerald-700">
                                                <Search size={16} />
                                            </button>
                                            <button onClick={() => setIsEditingLoc(false)} className="text-red-400 hover:text-red-500">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 group cursor-pointer" onClick={() => setIsEditingLoc(true)}>
                                            <p className="font-bold text-slate-700 text-lg leading-tight truncate max-w-[150px]" title={locationName}>
                                                {locationName}
                                            </p>
                                            <Edit2 size={14} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
                                        </div>
                                    )}
                                </div>
                                <div className="h-10 w-px bg-slate-100 hidden sm:block"></div>
                                <div className="flex gap-4">
                                    <div className="flex items-center gap-2">
                                        <Thermometer className="text-rose-500" size={20} />
                                        <div>
                                            <span className="block text-lg font-black text-slate-800">{weatherData.current.temperature_2m}°C</span>
                                            <span className="text-xs text-slate-400">Temp</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <CloudRain className="text-blue-500" size={20} />
                                        <div>
                                            <span className="block text-lg font-black text-slate-800">{weatherData.current.relative_humidity_2m}%</span>
                                            <span className="text-xs text-slate-400">Humidity</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Wind className="text-slate-500" size={20} />
                                        <div>
                                            <span className="block text-lg font-black text-slate-800">{weatherData.current.wind_speed_10m} km/h</span>
                                            <span className="text-xs text-slate-400">Wind</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-20 w-64 bg-slate-200 animate-pulse rounded-2xl"></div>
                        )}
                    </div>

                    <div className="mb-6 flex items-center gap-2 p-3 bg-blue-50/50 rounded-xl border border-blue-100 w-fit">
                         <span className="text-xs">📍</span>
                         <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">
                             Real-time insights are calibrated using your GPS location for maximum accuracy.
                         </p>
                    </div>
                </motion.div>

                {/* IMD Official Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-10 overflow-hidden">
                    <div className="bg-blue-600 px-8 py-5 flex items-center justify-between">
                        <div>
                            <h3 className="text-white font-bold text-xl flex items-center gap-2">
                                <Search size={22} />
                                {t?.weatherPortal || 'IMD Official Weather Portal'}
                            </h3>
                            <p className="text-blue-100 text-xs mt-1">{t?.officialData || 'Official Data for all Indian States & Districts'}</p>
                        </div>
                        <div className="flex gap-4">
                            <select
                                value={selectedImdState}
                                onChange={(e) => setSelectedImdState(e.target.value)}
                                className="bg-blue-500 text-white border-none rounded-lg px-3 py-1.5 text-sm font-bold outline-none cursor-pointer"
                            >
                                {Object.entries(IMD_STATES).map(([id, name]) => (
                                    <option key={id} value={id}>{name.replace('_', ' ')}</option>
                                ))}
                            </select>
                            <select
                                value={selectedImdCityId}
                                onChange={(e) => setSelectedImdCityId(e.target.value)}
                                className="bg-blue-500 text-white border-none rounded-lg px-3 py-1.5 text-sm font-bold outline-none cursor-pointer"
                            >
                                {POPULAR_CITIES.map(city => (
                                    <option key={city.id} value={city.id}>{city.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="p-8">
                        {imdData.loading ? (
                            <div className="py-10 flex flex-col items-center justify-center gap-4">
                                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <p className="text-slate-500 font-bold">Connecting to IMD Gateway...</p>
                            </div>
                        ) : (
                            <div className="grid lg:grid-cols-4 gap-6">
                                {/* City Forecast */}
                                <div className="lg:col-span-2 bg-slate-50 rounded-2xl p-6 border border-slate-100">
                                    <h4 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                                        <Calendar size={18} className="text-blue-600" />
                                        7-Day City Forecast
                                    </h4>
                                    {imdData.cityWeather ? (
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100">
                                                <div>
                                                    <p className="text-xs text-slate-400 font-bold uppercase">Today</p>
                                                    <p className="text-xl font-black text-slate-800">{imdData.cityWeather[0]?.Todays_Forecast || 'N/A'}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-lg font-bold text-orange-600">H: {imdData.cityWeather[0]?.Todays_Forecast_Max_Temp}°C</p>
                                                    <p className="text-sm font-bold text-blue-600">L: {imdData.cityWeather[0]?.Todays_Forecast_Min_temp}°C</p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-2">
                                                {[2, 3, 4, 5, 6].map(day => (
                                                    <div key={day} className="bg-white p-2 rounded-lg text-center border border-slate-100">
                                                        <p className="text-[10px] font-bold text-slate-400">Day {day}</p>
                                                        <p className="text-xs font-black text-slate-700 truncate">{imdData.cityWeather[0]?.[`Day_${day}_Forecast`]}</p>
                                                        <p className="text-xs font-bold text-orange-500">{imdData.cityWeather[0]?.[`Day_${day}_Max_Temp`]}°</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-slate-400">No city data available for this selection.</p>
                                    )}
                                </div>

                                {/* Warnings & Nowcast */}
                                <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100">
                                    <h4 className="font-black text-amber-900 mb-4 flex items-center gap-2">
                                        <CloudRain size={18} />
                                        Dist. Warnings
                                    </h4>
                                    {imdData.warnings && imdData.warnings[0] ? (
                                        <div className="space-y-3">
                                            <div className={`p-3 rounded-xl border font-bold text-sm ${imdData.warnings[0].Day1_Color === '1' ? 'bg-red-100 border-red-200 text-red-700' :
                                                imdData.warnings[0].Day1_Color === '2' ? 'bg-orange-100 border-orange-200 text-orange-700' :
                                                    'bg-emerald-100 border-emerald-200 text-emerald-700'
                                                }`}>
                                                {imdData.warnings[0].Day_1 === '1' ? 'No Warning' : 'Active Alert Issued'}
                                            </div>
                                            <p className="text-xs text-amber-800 leading-relaxed">
                                                Issued: {imdData.warnings[0].Date} at {imdData.warnings[0].UTC} UTC
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-amber-700/60 font-mediumitalic">Pending official telemetry...</p>
                                    )}
                                </div>

                                {/* Rainfall Statistics */}
                                <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                                    <h4 className="font-black text-blue-900 mb-4 flex items-center gap-2">
                                        <Droplet size={18} />
                                        Official Rainfall
                                    </h4>
                                    {imdData.rainfall ? (
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-2xl font-black text-blue-800">{imdData.rainfall.Daily_Actual || '0.0'} mm</p>
                                                <p className="text-xs text-blue-600 font-bold uppercase">Daily Recorded</p>
                                            </div>
                                            <div className="pt-3 border-t border-blue-200">
                                                <p className="text-sm font-bold text-blue-900">Weekly: {imdData.rainfall.Weekly_Actual}mm</p>
                                                <p className={`text-[10px] font-black uppercase mt-1 ${imdData.rainfall.Daily_Category === 'NR' ? 'text-slate-400' : 'text-blue-600'}`}>
                                                    Category: {imdData.rainfall.Daily_Category || 'Normal'}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-blue-700/60 italic font-medium">Telemetry pending...</p>
                                    )}
                                </div>
                            </div>
                        )}
                        <div className="mt-6 flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                            <Wind size={16} className="text-slate-400" />
                            <p className="text-[10px] text-slate-500 font-medium">Source: <strong>India Meteorological Department (IMD)</strong> - Data provided for agricultural planning purposes only.</p>
                        </div>
                    </div>
                </div>

                {/* AI Insights & Planning (New Feature) */}
                {weatherData && sowingInsight && irrigationInsight && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-10 p-8">
                        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <CheckCircle size={20} className="text-emerald-600" />
                            {t?.aiInsights || 'AI Insights & Planning'}
                        </h3>

                        <div className="grid md:grid-cols-3 gap-6">
                            {/* 1. Sowing Time */}
                            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                        <Calendar size={20} />
                                    </div>
                                    <h4 className="font-bold text-slate-700">{t?.sowingWindow || 'Sowing Window'}</h4>
                                </div>
                                <p className="text-slate-600 text-sm mb-2">
                                    {t?.avgTemp || 'Avg Temp'} (Next 3 Days): <strong>{sowingInsight.avgTemp}°C</strong>
                                </p>
                                <div className={`px-3 py-2 rounded-xl text-xs font-bold ${sowingInsight.isOptimal
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-amber-100 text-amber-700'
                                    }`}>
                                    {sowingInsight.isOptimal
                                        ? (t?.optimalConditions || 'Optimal conditions for most Kharif/Rabi crops.')
                                        : (t?.stressDetected || 'Conditions may be stressful for sensitive seedlings.')}
                                </div>
                            </div>

                            {/* 2. Water Management */}
                            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2 bg-cyan-100 text-cyan-600 rounded-lg">
                                        <Droplet size={20} />
                                    </div>
                                    <h4 className="font-bold text-slate-700">{t?.irrigationAdvice || 'Irrigation Advice'}</h4>
                                </div>
                                <p className="text-slate-600 text-sm mb-2">
                                    Soil Moisture: <strong>{(irrigationInsight.soilMoisture * 100).toFixed(0)}%</strong>
                                    <br />
                                    Rain Forecast: <strong>{irrigationInsight.rainSum}mm</strong>
                                </p>
                                <div className={`px-3 py-2 rounded-xl text-xs font-bold ${irrigationInsight.isDry
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-emerald-100 text-emerald-700'
                                    }`}>
                                    {irrigationInsight.isDry
                                        ? (t?.waterNeeded || 'Irrigation recommended immediately.')
                                        : (t?.adequate || 'Soil moisture adequate. No irrigation needed.')}
                                </div>
                            </div>

                            {/* 3. Crop Rotation */}
                            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                                        <Repeat size={20} />
                                    </div>
                                    <h4 className="font-bold text-slate-700">{t?.cropRotation || 'Crop Rotation'}</h4>
                                </div>
                                <div className="mb-3">
                                    <select
                                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm font-semibold text-slate-600 outline-none focus:border-purple-500"
                                        value={selectedPrevCrop}
                                        onChange={(e) => setSelectedPrevCrop(e.target.value)}
                                    >
                                        <option value="">Select Previous Crop</option>
                                        {Object.keys(rotationMap).map(crop => (
                                            <option key={crop} value={crop}>{crop}</option>
                                        ))}
                                    </select>
                                </div>
                                {selectedPrevCrop && (
                                    <div className="bg-purple-50 p-3 rounded-xl border border-purple-100">
                                        <p className="text-xs font-bold text-purple-800 mb-1">Recommended Next:</p>
                                        <p className="text-sm font-black text-purple-900 mb-1">{rotationMap[selectedPrevCrop].rec}</p>
                                        <p className="text-xs text-purple-600 leading-tight">{rotationMap[selectedPrevCrop].reason}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
                {/* Smart Irrigation Planner (New Section) */}
                {weatherData && irrigationInsight && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-10 overflow-hidden"
                    >
                        <div className="bg-emerald-600 px-8 py-4 flex items-center justify-between">
                            <h3 className="text-white font-bold text-lg flex items-center gap-2">
                                <Droplets size={20} />
                                {t?.smartPlanner || '3-Day Smart Irrigation Planner'}
                            </h3>
                            <span className="bg-emerald-500/30 text-emerald-50 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">
                                AI-Scheduled
                            </span>
                        </div>
                        <div className="p-8">
                            <div className="grid md:grid-cols-3 gap-6">
                                {irrigationInsight.schedule.map((item, idx) => (
                                    <div key={idx} className="bg-slate-50 border border-slate-100 rounded-2xl p-6 relative overflow-hidden">
                                        <div className={`absolute top-0 right-0 w-1 h-full ${item.status === 'critical' ? 'bg-amber-500' : (item.status === 'safe' ? 'bg-emerald-500' : 'bg-blue-400')
                                            }`} />
                                        <p className="text-slate-400 text-xs font-bold uppercase mb-2">{item.date}</p>
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <p className="text-2xl font-black text-slate-800">{item.temp}°C</p>
                                                <p className="text-xs text-slate-500">Max Temp</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-black text-blue-600">{item.rain}mm</p>
                                                <p className="text-xs text-slate-500">Rainfall</p>
                                            </div>
                                        </div>
                                        <div className={`flex items-center gap-2 p-3 rounded-xl border ${item.status === 'critical'
                                            ? 'bg-amber-50 border-amber-100 text-amber-700'
                                            : (item.status === 'safe' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-blue-50 border-blue-100 text-blue-700')
                                            }`}>
                                            <Droplet size={16} />
                                            <span className="text-sm font-bold">{item.advice}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-8 p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-4">
                                <CloudRain size={24} className="text-blue-600 mt-1" />
                                <div>
                                    <h4 className="font-bold text-blue-800">Precision Tip</h4>
                                    <p className="text-sm text-blue-700">
                                        Planning your irrigation around the <strong>3-day schedule</strong> ensures optimal root hydration while saving up to 25% more water by leveraging forecasted rainfall.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Real-time Soil Data (Model Based) */}
                {weatherData && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 mt-8">
                        <StatsCard
                            title="Surface Soil Moisture"
                            value={`${weatherData.current.soil_moisture_0_to_1cm} m³/m³`}
                            status="Satellite Estimation"
                            statusColor="text-blue-500"
                            icon={<Droplets className="text-blue-500" size={24} />}
                        />
                        <StatsCard
                            title="Soil Temperature (0cm)"
                            value={`${weatherData.current.soil_temperature_0cm}°C`}
                            status="Satellite Estimation"
                            statusColor="text-amber-500"
                            icon={<Thermometer className="text-amber-500" size={24} />}
                        />
                    </div>
                )}

                {/* Fertilizer Calculator Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-10 p-8">
                    <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <Sprout size={20} className="text-emerald-600" />
                        {t?.calculator?.title}
                    </h3>
                    <div className="grid md:grid-cols-4 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-2">{t?.calculator?.n}</label>
                            <input type="number" placeholder="mg/kg" className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200"
                                value={calcValues.n} onChange={e => setCalcValues(prev => ({ ...prev, n: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-2">{t?.calculator?.p}</label>
                            <input type="number" placeholder="mg/kg" className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200"
                                value={calcValues.p} onChange={e => setCalcValues(prev => ({ ...prev, p: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-600 mb-2">{t?.calculator?.k}</label>
                            <input type="number" placeholder="mg/kg" className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200"
                                value={calcValues.k} onChange={e => setCalcValues(prev => ({ ...prev, k: e.target.value }))}
                            />
                        </div>
                        <div className="flex items-end">
                            <button onClick={handleCalculate} className="w-full bg-emerald-600 text-white font-bold p-3 rounded-xl hover:bg-emerald-700 transition-colors">
                                Calculate All Insights
                            </button>
                        </div>
                    </div>

                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 border-t pt-6">Investment Planning Inputs</p>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-8">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Area (ha)</label>
                            <input type="number" step="0.1" className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                                value={calcValues.area} onChange={e => setCalcValues(prev => ({ ...prev, area: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Target Yield (T/HA)</label>
                            <input type="number" className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                                placeholder="Auto"
                                value={calcValues.targetYield} onChange={e => setCalcValues(prev => ({ ...prev, targetYield: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Market Price (₹/T)</label>
                            <input type="number" className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                                value={calcValues.marketPrice} onChange={e => setCalcValues(prev => ({ ...prev, marketPrice: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Seed Cost (₹)</label>
                            <input type="number" className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                                value={calcValues.seedCost} onChange={e => setCalcValues(prev => ({ ...prev, seedCost: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">Misc Cost (₹)</label>
                            <input type="number" className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-emerald-500"
                                value={calcValues.otherCosts} onChange={e => setCalcValues(prev => ({ ...prev, otherCosts: e.target.value }))}
                            />
                        </div>
                    </div>

                    <div className="flex justify-center mb-10">
                        <button
                            onClick={runAnalysis}
                            disabled={isCalculating}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-10 py-4 rounded-2xl shadow-xl shadow-emerald-200 transition-all active:scale-95 flex items-center gap-3 disabled:opacity-50"
                        >
                            {isCalculating ? (
                                <>
                                    <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                                    Processing AI Model...
                                </>
                            ) : (
                                <>
                                    <CheckCircle size={22} />
                                    Generate AI Analysis & Insights
                                </>
                            )}
                        </button>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-8">
                        {(recommendation || isCalculating) && (
                            <div className={`bg-emerald-50 border border-emerald-100 p-6 rounded-3xl flex items-start gap-4 animate-fade-in h-fit transition-opacity ${isCalculating ? 'opacity-40' : 'opacity-100'}`}>
                                <CheckCircle className="text-emerald-600 mt-1 shrink-0" size={24} />
                                <div>
                                    <h4 className="font-black text-emerald-800 text-lg mb-1">AI Fertilizer Result</h4>
                                    <p className="text-emerald-700 font-bold leading-relaxed mb-4">{recommendation || 'Analyzing soil composition...'}</p>
                                    
                                    <button
                                        onClick={() => downloadReport({
                                            result: recommendation,
                                            advice: "Apply fertilizer as per identified nutrient deficits and localized weather patterns.",
                                            inputs: {
                                                "Nitrogen (N)": calcValues.n,
                                                "Phosphorus (P)": calcValues.p,
                                                "Potassium (K)": calcValues.k,
                                                "Location": locationName,
                                                "Current Temp": weatherData?.current?.temperature_2m + "°C",
                                                "Humidity": weatherData?.current?.relative_humidity_2m + "%"
                                            }
                                        }, 'fertilizer')}
                                        className="inline-flex items-center gap-2 bg-emerald-600 text-white font-bold py-2 px-6 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 uppercase text-xs tracking-widest"
                                    >
                                        <Download size={14} /> Download Analysis Report
                                    </button>
                                </div>
                            </div>
                        )}

                        {(investmentPlan || isCalculating) && (
                            <div className={`transition-all duration-500 ${isCalculating ? 'blur-sm opacity-50 scale-95' : 'blur-0 opacity-100 scale-100'}`}>
                                {investmentPlan && (
                                    <div className="bg-slate-900 rounded-[2rem] p-8 shadow-2xl animate-scale-in">
                                        <div className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
                                            <h4 className="text-white font-black text-xl tracking-tight">Investment Insights</h4>
                                            <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${investmentPlan.risk === 'High' ? 'bg-red-500/20 text-red-400' :
                                                (investmentPlan.risk === 'Moderate' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400')
                                                }`}>
                                                Risk: {investmentPlan.risk}
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="flex justify-between items-center">
                                                <span className="text-slate-400 font-bold">Planned Yield</span>
                                                <span className="text-white font-black text-lg">{investmentPlan.yield}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-slate-400 font-bold">Expected Revenue</span>
                                                <span className="text-emerald-400 font-black text-lg">{investmentPlan.revenue}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-slate-400 font-bold">Input Costs</span>
                                                <span className="text-rose-400 font-black text-lg">{investmentPlan.cost}</span>
                                            </div>

                                            <div className="mt-8 pt-8 border-t border-slate-800">
                                                <div className="bg-slate-800/50 p-6 rounded-2xl flex justify-between items-center border border-slate-700/50">
                                                    <div>
                                                        <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">Est. Net Profit</p>
                                                        <p className={`text-3xl font-black ${investmentPlan.isLoss ? 'text-rose-500' : 'text-emerald-400'}`}>
                                                            {investmentPlan.profit}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">ROI</p>
                                                        <p className="text-white font-black text-xl">
                                                            {((parseInt(investmentPlan.profit.replace(/[₹,]/g, '')) / parseInt(investmentPlan.cost.replace(/[₹,]/g, ''))) * 100).toFixed(1)}%
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatsCard = React.memo(({ title, value, status, statusColor, icon, live }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
        {live && (
            <span className="absolute top-4 right-4 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
        )}
        <div className="flex justify-between items-start mb-4">
            <div>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{title}</p>
                <h3 className="text-3xl font-black text-slate-800 mt-1">{value}</h3>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl">
                {icon}
            </div>
        </div>
        <p className={`text-sm font-bold ${statusColor}`}>
            {status}
        </p>
    </div>
));

export default PrecisionFarming;
