import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Droplets, Sprout, CheckCircle, CloudRain, Wind, Thermometer, Edit2, Search, X, Calendar, Repeat, Droplet, Download, Plus } from 'lucide-react';
import { usePdf } from '../context/PdfContext';
import { useLanguage } from '../context/LanguageContext';
import { weatherService } from '../features/precision/services/weatherService';
import { useToast } from '../context/ToastContext';
import { usePlotContext } from '../context/PlotContext';
import PlotSelector from '../components/common/PlotSelector';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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
    const { translations, language } = useLanguage();
    const t = translations?.precision;
    const { showToast } = useToast();
    const pdfContext = usePdf();
    const downloadReport = pdfContext ? pdfContext.downloadReport : () => console.warn("PDF Context not available");

    // Multilingual Rotation logic (Dynamic data mapped to translations if possible, but keeping logic here for now)
    const rotationMap = useMemo(() => t?.rotationData || {}, [t]);

    const [weatherData, setWeatherData] = useState(null); 
    const [locationName, setLocationName] = useState(t?.advice?.detecting || "Detecting Location...");
    const [selectedPrevCrop, setSelectedPrevCrop] = useState('');

    const [selectedImdState, setSelectedImdState] = useState('7'); 
    const [selectedImdCityId, setSelectedImdCityId] = useState('42182');
    const [imdData, setImdData] = useState({
        cityWeather: null,
        nowcast: null,
        warnings: null,
        rainfall: null,
        loading: false
    });

    const [isEditingLoc, setIsEditingLoc] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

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
                                const GEO_REVERSE_URL = import.meta.env.VITE_GEO_REVERSE_API_URL || 'https://api.bigdatacloud.net/data/reverse-geocode-client';
                                const geoRes = await fetch(`${GEO_REVERSE_URL}?latitude=${latitude}&longitude=${longitude}&localityLanguage=${language}`);
                                const geoData = await geoRes.json();
                                setLocationName(`${geoData.city || geoData.locality || t?.advice?.yourLocation || 'your location'}, ${geoData.countryCode}`);
                            } catch (e) {
                                setLocationName(t?.advice?.yourLocation || 'Your Location');
                            }
                        } catch (err) {
                            console.error("Weather fetch failed", err);
                        }
                    },
                    async (error) => {
                        console.warn("Geolocation access denied. Using default.", error);
                        const data = await weatherService.getCurrentWeather(31.226, 75.772);
                        setWeatherData(data);
                        setLocationName("Phagwara, IN");
                    }
                );
            } else {
                const data = await weatherService.getCurrentWeather(31.226, 75.772);
                setWeatherData(data);
                setLocationName("Phagwara, IN");
            }
        };
        init();
    }, [language]);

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
            showToast(t?.advice?.locationNotFound || "Location not found. Please try another city.", 'error');
        }
    }, [searchQuery, language, showToast]);

    const [calcValues, setCalcValues] = useState({ n: '', p: '', k: '', crop: '', marketPrice: '', seedCost: '', otherCosts: '', area: '0.1', targetYield: '' });
    const [isCalculating, setIsCalculating] = useState(false);
    const [recommendation, setRecommendation] = useState(null);

    const handleCalculate = useCallback(() => {
        const { n, p, k } = calcValues;
        if (!n || !p || !k) return;

        let rec = t?.advice?.healthy || "Soil seems healthy. Maintain current practices.";
        if (n < 50) rec = t?.advice?.lowN || "Nitrogen is low. Recommend applying Urea (46% N) at 100 kg/ha.";
        else if (p < 30) rec = t?.advice?.lowP || "Phosphorus is low. Apply DAP (Di-ammonium Phosphate) at 50 kg/ha.";
        else if (k < 30) rec = t?.advice?.lowK || "Potassium is low. Apply MOP (Muriate of Potash) at 60 kg/ha.";

        setRecommendation(rec);
    }, [calcValues, language]);
    const handlePlotSelect = useCallback((plotId) => {
        if (!plotId) {
            setCalcValues(prev => ({ ...prev, n: '', p: '', k: '', area: '0.1', targetYield: '', marketPrice: '', seedCost: '', otherCosts: '' }));
            return;
        }
        const plot = plots.find(p => p._id === plotId);
        if (plot) {
            // Priority: Fertilizer specific analysis > General Crop soil data
            const n = plot.fertilizer?.nitrogen ?? plot.crop?.nitrogen ?? '';
            const p = plot.fertilizer?.phosphorus ?? plot.crop?.phosphorus ?? '';
            const k = plot.fertilizer?.potassium ?? plot.crop?.potassium ?? '';

            setCalcValues(prev => ({
                ...prev,
                area: plot.area.toString(),
                crop: plot.primaryCrop || prev.crop,
                n: n.toString(),
                p: p.toString(),
                k: k.toString(),
                targetYield: plot.yield?.targetYield?.toString() || ''
            }));

            showToast(
                t?.plotSelected?.replace('{name}', plot.name) || (language === 'hi' 
                    ? `प्लॉट "${plot.name}" चुना गया। डेटा सिंक किया गया।` 
                    : `Plot "${plot.name}" selected. Data synced.`), 
                'info'
            );
        }
    }, [plots, showToast, language, t]);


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
    }, [selectedImdState, selectedImdCityId, fetchImdData]);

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

        const schedule = weatherData.daily.time.slice(0, 3).map((date, i) => {
            const temp = weatherData.daily.temperature_2m_max[i];
            const rain = weatherData.daily.rain_sum[i];
            const needsWater = temp > 28 && rain < 1;
            
            let advice = t?.lightMist;
            if (needsWater) advice = t?.fullIrrigation;
            else if (rain > 5) advice = t?.skipIrrigation;

            return {
                date: new Date(date).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
                temp,
                rain,
                advice,
                status: needsWater ? 'critical' : (rain > 5 ? 'safe' : 'neutral')
            };
        });

        return { soilMoisture, rainSum, isDry, schedule };
    }, [weatherData, language, t]);

    const investmentPlan = useMemo(() => {
        const { n, p, k, marketPrice, seedCost, otherCosts, area, targetYield } = calcValues;
        if (!marketPrice) return null;

        const baseYield = targetYield ? Number(targetYield) : ((Number(n || 50) + Number(p || 30) + Number(k || 30)) / 10);
        const totalYield = baseYield * Number(area || 1);
        const revenue = totalYield * Number(marketPrice);
        const totalCost = Number(seedCost || 0) + Number(otherCosts || 0) + (totalYield * 200);
        const profit = revenue - totalCost;
        
        let risk = t?.low || (language === 'hi' ? 'कम' : 'Low');
        if (profit < 10000) risk = t?.high || (language === 'hi' ? 'उच्च' : 'High');
        else if (profit < 50000) risk = t?.moderate || (language === 'hi' ? 'मध्यम' : 'Moderate');

        return {
            yield: `${totalYield.toFixed(2)} ${t?.tons || (language === 'hi' ? 'टन' : 'Tons')}`,
            revenue: `₹${revenue.toLocaleString()}`,
            cost: `₹${totalCost.toLocaleString()}`,
            profit: `₹${Math.abs(profit).toLocaleString()}`,
            isLoss: profit < 0,
            risk
        };
    }, [calcValues, language, t]);

    const runAnalysis = () => {
        if (!calcValues.marketPrice) {
            showToast(t?.advice?.enterMarketPrice || "Please enter atleast Market Price to see insights.", 'info');
            return;
        }

        setIsCalculating(true);
        setTimeout(() => {
            setIsCalculating(false);
            showToast(t?.advice?.analysisComplete || "AI Analysis Complete!", 'success');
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
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
                        <div>
                            <h1 className="text-4xl font-black text-slate-800 mb-2">
                                {t?.title?.split(' ')[0]} <span className="text-emerald-600">{t?.title?.split(' ').slice(1).join(' ')}</span>
                            </h1>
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
                                                className="w-40 text-sm border-2 border-emerald-500/30 rounded-lg px-2 py-1 outline-none bg-white font-bold text-slate-700 placeholder-slate-400"
                                                placeholder={t?.cityPlaceholder || (language === 'hi' ? "शहर का नाम..." : "City name...")}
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
                                            <span className="text-xs text-slate-400">{t?.temp || (language === 'hi' ? 'तापमान' : 'Temp')}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <CloudRain className="text-emerald-500" size={20} />
                                        <div>
                                            <span className="block text-lg font-black text-slate-800">{weatherData.current.relative_humidity_2m}%</span>
                                            <span className="text-xs text-slate-400">{t?.humidity || (language === 'hi' ? 'नमी' : 'Humidity')}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Wind className="text-slate-500" size={20} />
                                        <div>
                                            <span className="block text-lg font-black text-slate-800">{weatherData.current.wind_speed_10m} km/h</span>
                                            <span className="text-xs text-slate-400">{t?.wind || (language === 'hi' ? 'हवा' : 'Wind')}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="h-20 w-64 bg-slate-200 animate-pulse rounded-2xl"></div>
                        )}
                    </div>

                    <div className="mb-6 flex items-center gap-2 p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 w-fit">
                         <span className="text-xs">📍</span>
                         <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">
                             {t?.gpsNotice || (language === 'hi' ? 'वास्तविक समय की जानकारी अधिकतम सटीकता के लिए आपके जीपीएस स्थान का उपयोग करके निकाली गई है।' : 'Real-time insights are calibrated using your GPS location for maximum accuracy.')}
                         </p>
                    </div>
                </motion.div>

                {/* IMD Official Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-10">
                    <div className="bg-emerald-600 px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div>
                            <h3 className="text-white font-bold text-xl flex items-center gap-2">
                                <Search size={22} />
                                {t?.weatherPortal}
                            </h3>
                            <p className="text-emerald-100 text-xs mt-1">{t?.officialData}</p>
                        </div>
                        <div className="flex gap-4">
                            <select
                                value={selectedImdState}
                                onChange={(e) => setSelectedImdState(e.target.value)}
                                className="bg-white text-emerald-800 border border-emerald-400 rounded-lg px-3 py-1.5 text-sm font-bold outline-none cursor-pointer shadow-sm hover:bg-emerald-50 focus:ring-2 focus:ring-emerald-500 transition-colors"
                            >
                                {Object.entries(IMD_STATES).map(([id, name]) => (
                                    <option key={id} value={id} className="bg-white text-slate-700">{name.replace('_', ' ')}</option>
                                ))}
                            </select>
                            <select
                                value={selectedImdCityId}
                                onChange={(e) => setSelectedImdCityId(e.target.value)}
                                className="bg-white text-emerald-800 border border-emerald-400 rounded-lg px-3 py-1.5 text-sm font-bold outline-none cursor-pointer shadow-sm hover:bg-emerald-50 focus:ring-2 focus:ring-emerald-500 transition-colors"
                            >
                                {POPULAR_CITIES.map(city => (
                                    <option key={city.id} value={city.id} className="bg-white text-slate-700">{city.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="p-8">
                        {imdData.loading ? (
                            <div className="py-10 flex flex-col items-center justify-center gap-4">
                                <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                                <p className="text-slate-500 font-bold">{t?.connectingImd}</p>
                            </div>
                        ) : (
                            <div className="grid lg:grid-cols-4 gap-6">
                                <div className="lg:col-span-2 bg-slate-50 rounded-2xl p-6 border border-slate-100">
                                    <h4 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                                        <Calendar size={18} className="text-emerald-600" />
                                        {t?.cityForecast7Day}
                                    </h4>
                                    {imdData.cityWeather ? (
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100">
                                                <div>
                                                    <p className="text-xs text-slate-400 font-bold uppercase">{t?.today}</p>
                                                    <p className="text-xl font-black text-slate-800">{imdData.cityWeather[0]?.Todays_Forecast || 'N/A'}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-lg font-bold text-orange-600">H: {imdData.cityWeather[0]?.Todays_Forecast_Max_Temp}°C</p>
                                                    <p className="text-sm font-bold text-emerald-600">L: {imdData.cityWeather[0]?.Todays_Forecast_Min_temp}°C</p>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-2">
                                                {[2, 3, 4, 5, 6].map(day => (
                                                    <div key={day} className="bg-white p-2 rounded-lg text-center border border-slate-100">
                                                        <p className="text-[10px] font-bold text-slate-400">{t?.day || (language === 'hi' ? 'दिन' : 'Day')} {day}</p>
                                                        <p className="text-xs font-black text-slate-700 truncate">{imdData.cityWeather[0]?.[`Day_${day}_Forecast`]}</p>
                                                        <p className="text-xs font-bold text-orange-500">{imdData.cityWeather[0]?.[`Day_${day}_Max_Temp`]}°</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-slate-400">{t?.noData || (language === 'hi' ? 'इस चयन के लिए कोई डेटा उपलब्ध नहीं है।' : 'No city data available for this selection.')}</p>
                                    )}
                                </div>

                                <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100">
                                    <h4 className="font-black text-amber-900 mb-4 flex items-center gap-1.5">
                                        <CloudRain size={18} />
                                        {t?.distWarnings}
                                    </h4>
                                    {imdData.warnings && imdData.warnings[0] ? (
                                        <div className="space-y-3">
                                            <div className={`p-3 rounded-xl border font-bold text-xs uppercase tracking-tight ${imdData.warnings[0].Day1_Color === '1' ? 'bg-emerald-100 border-emerald-200 text-emerald-700' :
                                                imdData.warnings[0].Day1_Color === '2' ? 'bg-orange-100 border-orange-200 text-orange-700' :
                                                     'bg-red-100 border-red-200 text-red-700'
                                                }`}>
                                                {imdData.warnings[0].Day_1 === '1' ? t?.noWarning : t?.activeAlert}
                                            </div>
                                            <p className="text-[10px] text-amber-800/80 leading-relaxed font-bold">
                                                {t?.issued || (language === 'hi' ? 'जारी किया गया' : 'Issued')}: {imdData.warnings[0].Date} at {imdData.warnings[0].UTC} UTC
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-amber-700/60 font-medium italic">{t?.telemetryPending}</p>
                                    )}
                                </div>

                                <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
                                    <h4 className="font-black text-slate-900 mb-4 flex items-center gap-2">
                                        <Droplet size={18} className="text-emerald-600" />
                                        {t?.officialRainfall}
                                    </h4>
                                    {imdData.rainfall ? (
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-2xl font-black text-slate-800">{imdData.rainfall.Daily_Actual || '0.0'} mm</p>
                                                <p className="text-xs text-slate-500 font-bold uppercase">{t?.dailyRecorded}</p>
                                            </div>
                                            <div className="pt-3 border-t border-emerald-200">
                                                <p className="text-sm font-bold text-slate-900">{t?.weekly}: {imdData.rainfall.Weekly_Actual}mm</p>
                                                <p className={`text-[10px] font-black uppercase mt-1 ${imdData.rainfall.Daily_Category === 'NR' ? 'text-slate-400' : 'text-emerald-600'}`}>
                                                    {t?.category}: {imdData.rainfall.Daily_Category || t?.normal || (language === 'hi' ? 'सामान्य' : 'Normal')}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-slate-500 italic font-medium">{t?.telemetryPending}</p>
                                    )}
                                </div>
                            </div>
                        )}
                        <div className="mt-6 flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                            <Wind size={16} className="text-slate-400" />
                            <p className="text-[10px] text-slate-500 font-medium">{t?.sourceImd}</p>
                        </div>
                    </div>
                </div>

                {/* AI Insights & Planning */}
                {weatherData && sowingInsight && irrigationInsight && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-10 p-8">
                        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <CheckCircle size={20} className="text-emerald-600" />
                            {t?.aiInsights}
                        </h3>

                        <div className="grid md:grid-cols-3 gap-6">
                            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                                        <Calendar size={20} />
                                    </div>
                                    <h4 className="font-bold text-slate-700">{t?.sowingWindow}</h4>
                                </div>
                                <p className="text-slate-600 text-sm mb-2">
                                    {t?.avgTempLabel} ({t?.next3Days || (language === 'hi' ? 'अगले 3 दिन' : 'Next 3 Days')}): <strong>{sowingInsight.avgTemp}°C</strong>
                                </p>
                                <div className={`px-3 py-2 rounded-xl text-xs font-bold ${sowingInsight.isOptimal
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-amber-100 text-amber-700'
                                    }`}>
                                    {sowingInsight.isOptimal ? t?.optimalConditions : t?.stressDetected}
                                </div>
                            </div>

                            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2 bg-cyan-100 text-cyan-600 rounded-lg">
                                        <Droplet size={20} />
                                    </div>
                                    <h4 className="font-bold text-slate-700">{t?.irrigationAdvice}</h4>
                                </div>
                                <p className="text-slate-600 text-sm mb-2">
                                    {t?.soilMoistureLabel || (language === 'hi' ? 'मिट्टी की नमी' : 'Soil Moisture')}: <strong>{(irrigationInsight.soilMoisture * 100).toFixed(0)}%</strong>
                                    <br />
                                    {t?.rainForecast || (language === 'hi' ? 'वर्षा पूर्वानुमान' : 'Rain Forecast')}: <strong>{irrigationInsight.rainSum}mm</strong>
                                </p>
                                <div className={`px-3 py-2 rounded-xl text-xs font-bold ${irrigationInsight.isDry
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-emerald-100 text-emerald-700'
                                    }`}>
                                    {irrigationInsight.isDry ? t?.waterNeeded : t?.adequate}
                                </div>
                            </div>

                            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                                        <Repeat size={20} />
                                    </div>
                                    <h4 className="font-bold text-slate-700">{t?.cropRotation}</h4>
                                </div>
                                <div className="mb-3">
                                    <select
                                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm font-semibold text-slate-600 outline-none focus:border-purple-500"
                                        value={selectedPrevCrop}
                                        onChange={(e) => setSelectedPrevCrop(e.target.value)}
                                    >
                                        <option value="">{t?.selectPrevCrop}</option>
                                        {Object.keys(rotationMap).map(crop => (
                                            <option key={crop} value={crop}>{t?.crops?.[crop.toLowerCase()] || (language === 'hi' ? (crop === 'Rice' ? 'चावल' : crop === 'Wheat' ? 'गेहूं' : crop === 'Maize' ? 'मक्का' : crop === 'Cotton' ? 'कपास' : 'गन्ना') : crop)}</option>
                                        ))}
                                    </select>
                                </div>
                                {selectedPrevCrop && (
                                    <div className="bg-purple-50 p-3 rounded-xl border border-purple-100 animate-in fade-in slide-in-from-top-1">
                                        <p className="text-[10px] font-black text-purple-800 mb-1 uppercase tracking-widest">{t?.recNext}:</p>
                                        <p className="text-sm font-black text-purple-900 mb-1">{rotationMap[selectedPrevCrop].rec}</p>
                                        <p className="text-xs text-purple-600 leading-tight font-medium">{rotationMap[selectedPrevCrop].reason}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Smart Irrigation Planner */}
                {weatherData && irrigationInsight && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-10"
                    >
                        <div className="bg-emerald-600 px-8 py-4 flex items-center justify-between">
                            <h3 className="text-white font-bold text-lg flex items-center gap-2">
                                <Droplets size={20} />
                                {t?.smartPlanner}
                            </h3>
                            <span className="bg-emerald-500/30 text-emerald-50 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm uppercase tracking-widest">
                                {t?.aiScheduled}
                            </span>
                        </div>
                        <div className="p-8">
                            <div className="grid md:grid-cols-3 gap-6">
                                {irrigationInsight.schedule.map((item, idx) => (
                                    <div key={idx} className="bg-slate-50 border border-slate-100 rounded-2xl p-6 relative overflow-hidden group hover:border-emerald-200 transition-all">
                                        <div className={`absolute top-0 right-0 w-1.5 h-full transition-all ${item.status === 'critical' ? 'bg-amber-500' : (item.status === 'safe' ? 'bg-emerald-500' : 'bg-emerald-400')
                                            }`} />
                                        <p className="text-slate-400 text-[10px] font-black uppercase mb-3 tracking-widest">{item.date}</p>
                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <p className="text-2xl font-black text-slate-800">{item.temp}°C</p>
                                                <p className="text-xs text-slate-400 font-bold uppercase">{t?.maxTemp}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-black text-emerald-600">{item.rain}mm</p>
                                                <p className="text-xs text-slate-400 font-bold uppercase">{t?.humidity || (language === 'hi' ? 'वर्षा' : 'Rainfall')}</p>
                                            </div>
                                        </div>
                                        <div className={`flex items-center gap-2 p-3 rounded-xl border font-bold text-[13px] ${item.status === 'critical'
                                            ? 'bg-amber-50 border-amber-100 text-amber-700 shadow-sm'
                                            : (item.status === 'safe' ? 'bg-emerald-50 border-emerald-100 text-emerald-700 shadow-sm' : 'bg-emerald-50 border-emerald-100 text-emerald-700 shadow-sm')
                                            }`}>
                                            <Droplet size={14} className="shrink-0" />
                                            <span>{item.advice}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-8 p-6 bg-emerald-50/50 border border-emerald-100 rounded-[2rem] flex flex-col sm:flex-row items-center sm:items-start gap-4">
                                <div className="bg-white p-3 rounded-2xl shadow-sm text-emerald-600 border border-emerald-100">
                                    <CloudRain size={24} />
                                </div>
                                <div>
                                    <h4 className="font-black text-emerald-800 mb-1">{t?.precisionTip}</h4>
                                    <p className="text-sm text-emerald-700/80 font-medium leading-relaxed">
                                        {t?.precisionTipDesc}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Satellite Estimated Soil Data */}
                {weatherData && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 mt-8">
                        <StatsCard
                            title={t?.soilMoisture}
                            value={`${weatherData.current.soil_moisture_0_to_1cm} m³/m³`}
                            status={t?.satelliteEst}
                            statusColor="text-emerald-500"
                            icon={<Droplets className="text-emerald-500" size={24} />}
                        />
                        <StatsCard
                            title={t?.soilTemp}
                            value={`${weatherData.current.soil_temperature_0cm}°C`}
                            status={t?.satelliteEst}
                            statusColor="text-amber-500"
                            icon={<Thermometer className="text-amber-500" size={24} />}
                        />
                    </div>
                )}

                {/* Fertilizer Calculator & Investment Planner */}
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden mb-10 p-8 sm:p-10">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                            <Sprout size={28} className="text-emerald-600" />
                            {t?.calculator?.title}
                        </h3>
                        <PlotSelector onSelect={handlePlotSelect} className="w-full md:w-auto" />
                    </div>

                    <div className="grid md:grid-cols-4 gap-6 mb-10">
                        <InputGroup label={t?.calculator?.n} value={calcValues.n} onChange={v => setCalcValues(p => ({ ...p, n: v }))} unit="mg/kg" />
                        <InputGroup label={t?.calculator?.p} value={calcValues.p} onChange={v => setCalcValues(p => ({ ...p, p: v }))} unit="mg/kg" />
                        <InputGroup label={t?.calculator?.k} value={calcValues.k} onChange={v => setCalcValues(p => ({ ...p, k: v }))} unit="mg/kg" />
                        <div className="flex items-end">
                            <button onClick={handleCalculate} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest text-[11px] h-[52px] rounded-2xl transition-all active:scale-95 border border-emerald-500/20">
                                {t?.calculator?.btn}
                            </button>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-10 mb-8">
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">{t?.calculator?.investmentInputs}</p>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                            <InputGroup label={t?.calculator?.area} value={calcValues.area} onChange={v => setCalcValues(p => ({ ...p, area: v }))} />
                            <InputGroup label={t?.calculator?.targetYield} value={calcValues.targetYield} onChange={v => setCalcValues(p => ({ ...p, targetYield: v }))} placeholder={t?.normal || (language === 'hi' ? 'ऑटो' : 'Auto')} />
                            <InputGroup label={t?.calculator?.marketPrice} value={calcValues.marketPrice} onChange={v => setCalcValues(p => ({ ...p, marketPrice: v }))} />
                            <InputGroup label={t?.calculator?.seedCost} value={calcValues.seedCost} onChange={v => setCalcValues(p => ({ ...p, seedCost: v }))} />
                            <InputGroup label={t?.calculator?.miscCost} value={calcValues.miscCost} onChange={v => setCalcValues(p => ({ ...p, otherCosts: v }))} />
                        </div>
                    </div>

                    <div className="flex justify-center mb-12">
                        <button
                            onClick={runAnalysis}
                            disabled={isCalculating}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-12 py-5 rounded-3xl transition-all active:scale-95 flex items-center gap-4 disabled:opacity-50 group uppercase tracking-widest text-xs border border-emerald-500/20"
                        >
                            {isCalculating ? (
                                <>
                                    <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                                    {t?.calculator?.processing}
                                </>
                            ) : (
                                <>
                                    <CheckCircle size={22} className="group-hover:scale-110 transition-transform" />
                                    {t?.calculator?.generateBtn}
                                </>
                            )}
                        </button>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-10">
                        {(recommendation || isCalculating) && (
                            <div className={`bg-emerald-50/50 border border-emerald-100 p-8 rounded-[2.5rem] flex items-start gap-6 animate-fade-in h-fit transition-all duration-500 ${isCalculating ? 'opacity-40 blur-sm' : 'opacity-100 blur-0 shadow-sm'}`}>
                                <div className="bg-emerald-600 p-3 rounded-2xl text-white shadow-lg shadow-emerald-200">
                                    <CheckCircle size={24} />
                                </div>
                                <div className="flex-grow">
                                    <h4 className="font-black text-emerald-900 text-xl mb-2">{t?.calculator?.result}</h4>
                                    <p className="text-emerald-700 font-bold leading-relaxed mb-6 text-sm">{recommendation || t?.analyzingSoil || (language === 'hi' ? 'मृदा संरचना का विश्लेषण किया जा रहा है...' : 'Analyzing soil composition...')}</p>
                                    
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
                                        className="inline-flex items-center gap-3 bg-white text-emerald-700 border border-emerald-200 font-black py-3 px-8 rounded-2xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm uppercase text-[11px] tracking-widest"
                                    >
                                        <Download size={16} /> {t?.calculator?.download}
                                    </button>
                                </div>
                            </div>
                        )}

                        {(investmentPlan || isCalculating) && (
                            <div className={`transition-all duration-700 ${isCalculating ? 'blur-md opacity-30 scale-95' : 'blur-0 opacity-100 scale-100'}`}>
                                {investmentPlan && (
                                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-xl dark:shadow-3xl animate-scale-in border border-slate-100 dark:border-slate-800">
                                        <div className="flex justify-between items-center mb-10 border-b border-slate-100 dark:border-slate-800 pb-6">
                                            <h4 className="text-slate-900 dark:text-white font-black text-2xl tracking-tight">{t?.investmentInsights || (language === 'hi' ? 'निवेश अंतर्दृष्टि' : 'Investment Insights')}</h4>
                                            <div className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg ${investmentPlan.risk === (t?.high || (language === 'hi' ? 'उच्च' : 'High')) ? 'bg-red-500 text-white shadow-red-500/20' :
                                                (investmentPlan.risk === (t?.moderate || (language === 'hi' ? 'मध्यम' : 'Moderate')) ? 'bg-amber-500 text-white shadow-amber-500/20' : 'bg-emerald-500 text-white shadow-emerald-500/20')
                                                }`}>
                                                {t?.calculator?.risk}: {investmentPlan.risk}
                                            </div>
                                        </div>

                                        <div className="space-y-8">
                                            <InsightRow label={t?.calculator?.plannedYield} value={investmentPlan.yield} color="text-slate-900 dark:text-white" />
                                            <InsightRow label={t?.calculator?.expectedRev} value={investmentPlan.revenue} color="text-emerald-600 dark:text-emerald-400" />
                                            <InsightRow label={t?.calculator?.inputCosts} value={investmentPlan.cost} color="text-rose-600 dark:text-rose-400" />

                                            <div className="mt-10 pt-10 border-t border-slate-100 dark:border-slate-800">
                                                <div className="bg-slate-50 dark:bg-slate-800/40 p-8 rounded-3xl flex justify-between items-center border border-slate-100 dark:border-white/5 backdrop-blur-sm">
                                                    <div>
                                                        <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{t?.calculator?.netProfit}</p>
                                                        <p className={`text-4xl font-black ${investmentPlan.isLoss ? 'text-rose-600 dark:text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                                            {investmentPlan.profit}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{t?.calculator?.roi}</p>
                                                        <p className="text-slate-900 dark:text-white font-black text-2xl">
                                                            {((parseInt(investmentPlan.profit.replace(/[₹,]/g, '')) / Math.max(1, parseInt(investmentPlan.cost.replace(/[₹,]/g, '')))) * 100).toFixed(1)}%
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="mt-8 flex justify-center">
                                                    <button
                                                        onClick={() => downloadReport({
                                                            result: investmentPlan.profit,
                                                            advice: `Risk Level: ${investmentPlan.risk}. Based on market price ₹${calcValues.marketPrice} and area ${calcValues.area} acres.`,
                                                            inputs: {
                                                                "Target Crop": calcValues.crop || "Generic",
                                                                "Land Area": calcValues.area + " Acres",
                                                                "Planned Yield": investmentPlan.yield,
                                                                "Expected Revenue": investmentPlan.revenue,
                                                                "Total Input Costs": investmentPlan.cost,
                                                                "Risk Level": investmentPlan.risk,
                                                                "ROI Projection": ((parseInt(investmentPlan.profit.replace(/[₹,]/g, '')) / Math.max(1, parseInt(investmentPlan.cost.replace(/[₹,]/g, '')))) * 100).toFixed(1) + "%"
                                                            }
                                                        }, 'investment')}
                                                        className="inline-flex items-center gap-3 bg-emerald-600 text-white font-black py-4 px-10 rounded-2xl hover:bg-emerald-700 hover:scale-[1.02] transition-all shadow-lg shadow-emerald-200 dark:shadow-emerald-900/20 uppercase text-[11px] tracking-widest border border-emerald-500/20 active:scale-95"
                                                    >
                                                        <Download size={18} /> {t?.calculator?.download || (language === 'hi' ? 'रिपोर्ट डाउनलोड करें' : 'Download Report')}
                                                    </button>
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

const StatsCard = ({ title, value, status, statusColor, icon }) => (
    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-6 group hover:shadow-xl transition-all hover:border-slate-200">
        <div className="bg-slate-50 p-4 rounded-3xl group-hover:scale-110 transition-transform duration-500 shadow-inner">
            {icon}
        </div>
        <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
            <h3 className="text-2xl font-black text-slate-800 mb-1">{value}</h3>
            <p className={`text-[10px] font-bold uppercase tracking-tight ${statusColor}`}>{status}</p>
        </div>
    </div>
);

const InputGroup = ({ label, value, onChange, placeholder = "0", unit = "" }) => (
    <div className="group">
        <div className="flex justify-between items-baseline mb-2">
            <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest group-focus-within:text-emerald-600 transition-colors">{label}</label>
            {unit && <span className="text-[9px] font-bold text-slate-300">{unit}</span>}
        </div>
        <input
            type="number"
            placeholder={placeholder}
            className="w-full h-12 p-4 bg-white rounded-xl border-2 border-slate-200 outline-none focus:border-emerald-500 focus:shadow-md transition-all font-bold text-slate-700 placeholder-slate-400 shadow-sm"
            value={value}
            onChange={e => onChange(e.target.value)}
        />
    </div>
);

const InsightRow = ({ label, value, color }) => (
    <div className="flex justify-between items-center group">
        <span className="text-slate-500 font-bold text-sm uppercase tracking-widest group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors">{label}</span>
        <span className={`font-black text-xl tracking-tight ${color}`}>{value}</span>
    </div>
);

export default PrecisionFarming;
