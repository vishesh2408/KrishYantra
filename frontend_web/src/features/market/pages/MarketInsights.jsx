import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Search, Filter, Loader, X } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';
import { marketService } from '../services/marketService';
import { useLanguage } from '../../../context/LanguageContext';
import { aiService } from '../../ai/services/aiService';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

// Debounce Utility
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
};

const MarketInsights = () => {
    const { translations, language } = useLanguage();
    const t = translations?.market;

    const [prices, setPrices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [news, setNews] = useState([]);

    const [filters, setFilters] = useState({ state: '', district: '', market: '', commodity: '' });
    const debouncedMarket = useDebounce(filters.market, 500);
    const debouncedCommodity = useDebounce(filters.commodity, 500);

    const [locationData, setLocationData] = useState({ locations: {} });
    const [forecastData, setForecastData] = useState(null);
    const [isForecasting, setIsForecasting] = useState(false);
    const [showForecastModal, setShowForecastModal] = useState(false);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 9;

    const handleForecast = async (item) => {
        setIsForecasting(true);
        setShowForecastModal(true);
        try {
            const res = await aiService.predictPrice({
                commodity: item.commodity,
                current_price: item.modal_price,
                state: item.state
            });
            setForecastData(res.data);
        } catch (err) {
            console.error("Forecast error:", err);
        } finally {
            setIsForecasting(false);
        }
    };

    const fetchData = useCallback(async (currentFilters = {}) => {
        setLoading(true);
        setError(null);
        try {
            const res = await marketService.getPrices(currentFilters);
            if (res.success && Array.isArray(res.data)) {
                setPrices(res.data);
            } else if (Array.isArray(res)) {
                setPrices(res);
            } else {
                setPrices([]);
            }

            const newsRes = await marketService.getNews();
            if (newsRes.success) setNews(newsRes.data);

        } catch (err) {
            setError(t?.error || 'Failed to load market prices.');
        } finally {
            setLoading(false);
        }
    }, [language]);

    useEffect(() => {
        fetchData({
            ...filters,
            market: debouncedMarket,
            commodity: debouncedCommodity
        });
        setCurrentPage(1);
    }, [debouncedMarket, debouncedCommodity, filters.state, filters.district, fetchData]);

    useEffect(() => {
        const init = async () => {
            try {
                const locRes = await aiService.getYieldOptions();
                let validData = null;
                if (locRes?.locations) validData = locRes;
                else if (locRes?.data?.locations) validData = locRes.data;

                if (validData) {
                    setLocationData(validData);
                }
            } catch (e) {
                console.error("Failed to load locations", e);
            }
        };
        init();
    }, []);

    const chartData = useMemo(() => {
        return {
            labels: prices.slice(0, 10).map(p => p.market),
            datasets: [
                {
                    label: `${t?.unit || 'Price'} (₹/Qt)`,
                    data: prices.slice(0, 10).map(p => p.modal_price),
                    borderColor: 'rgb(16, 185, 129)',
                    backgroundColor: 'rgba(16, 185, 129, 0.5)',
                    tension: 0.3
                }
            ]
        };
    }, [prices, t?.unit]);

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'top' },
        },
        scales: {
            y: { grid: { borderDash: [4, 4], color: '#f1f5f9' }, beginAtZero: false },
            x: { grid: { display: false } }
        }
    };

    const currentPrices = useMemo(() => {
        const indexOfLastItem = currentPage * itemsPerPage;
        const indexOfFirstItem = indexOfLastItem - itemsPerPage;
        return prices.slice(indexOfFirstItem, indexOfLastItem);
    }, [currentPage, prices]);

    const totalPages = Math.ceil(prices.length / itemsPerPage);

    return (
        <div className="min-h-screen bg-slate-50 pt-24 px-4 sm:px-6 lg:px-8 pb-12">
            <Helmet>
                <title>{t?.title} | KrishYantra</title>
            </Helmet>

            <div className="max-w-7xl mx-auto text-slate-900">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                        <div>
                            <h1 className="text-4xl font-black text-slate-800 mb-2">
                                {t?.title?.split(' ')[0]} <span className="text-emerald-600">{t?.title?.split(' ').slice(1).join(' ')}</span>
                            </h1>
                            <p className="text-lg text-slate-500">{t?.subtitle}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 mb-8">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-bold text-slate-700 flex items-center gap-2">
                                <Filter size={20} className="text-emerald-600" />
                                {t?.filterTitle}
                            </h2>
                            <button
                                onClick={() => {
                                    setFilters({ state: '', district: '', market: '', commodity: '' });
                                    fetchData({});
                                }}
                                className="text-sm font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-widest text-[10px]"
                            >
                                {t?.clearAll}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t?.state}</label>
                                <select
                                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                    value={filters.state}
                                    onChange={(e) => setFilters(prev => ({ ...prev, state: e.target.value, district: '' }))}
                                >
                                    <option value="">{t?.allStates}</option>
                                    {locationData?.locations && Object.keys(locationData.locations).sort().map(s => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t?.district}</label>
                                <select
                                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all disabled:opacity-50"
                                    value={filters.district}
                                    onChange={(e) => setFilters(prev => ({ ...prev, district: e.target.value }))}
                                    disabled={!filters.state}
                                >
                                    <option value="">{t?.allDistricts}</option>
                                    {filters.state && locationData?.locations?.[filters.state] && locationData.locations[filters.state].map(d => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t?.market}</label>
                                <input
                                    type="text"
                                    placeholder={t?.searchPlaceholder}
                                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                    value={filters.market}
                                    onChange={(e) => setFilters(prev => ({ ...prev, market: e.target.value }))}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t?.commodity}</label>
                                <input
                                    type="text"
                                    placeholder={t?.searchPlaceholder}
                                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                    value={filters.commodity}
                                    onChange={(e) => setFilters(prev => ({ ...prev, commodity: e.target.value }))}
                                />
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="py-24 flex flex-col items-center justify-center gap-4">
                            <Loader className="animate-spin text-emerald-600" size={40} />
                            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">{t?.loading || 'Loading market data...'}</p>
                        </div>
                    ) : error ? (
                        <div className="py-12 text-center bg-white rounded-3xl border border-slate-100 mb-8">
                             <TrendingUp size={40} className="mx-auto text-slate-200 mb-4" />
                             <p className="text-slate-500 font-bold">{error}</p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                                {currentPrices.length > 0 ? (
                                    currentPrices.map((item, index) => (
                                        <PriceCard
                                            key={index}
                                            item={item}
                                            onForecast={() => handleForecast(item)}
                                            unit={t?.unit}
                                            btnText={t?.forecast}
                                        />
                                    ))
                                ) : (
                                    <div className="col-span-full py-12 text-center bg-white rounded-3xl border border-slate-100">
                                        <p className="text-slate-400 font-bold">{t?.noPrices}</p>
                                    </div>
                                )}
                            </div>
                            
                            {/* Pagination (Optional UI addition if multiple pages) */}
                            {totalPages > 1 && (
                                <div className="flex justify-center gap-2 mb-10">
                                    {[...Array(totalPages)].map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setCurrentPage(i + 1)}
                                            className={`w-10 h-10 rounded-xl font-bold transition-all ${currentPage === i + 1 ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'}`}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </>
                    )}

                    {/* Forecast Modal */}
                    <AnimatePresence>
                        {showForecastModal && (
                            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    onClick={() => setShowForecastModal(false)}
                                    className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                                />
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                                    animate={{ scale: 1, opacity: 1, y: 0 }}
                                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                                    className="relative bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl p-8 md:p-10 overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 p-6">
                                        <button onClick={() => setShowForecastModal(false)} className="text-slate-300 hover:text-rose-500 transition-colors">
                                            <X size={24} />
                                        </button>
                                    </div>

                                    {isForecasting ? (
                                        <div className="py-20 flex flex-col items-center">
                                            <Loader className="animate-spin text-emerald-600 mb-6" size={48} />
                                            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] text-center">{t?.analysing}</p>
                                        </div>
                                    ) : forecastData ? (
                                        <div>
                                            <div className="mb-8">
                                                <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest">{t?.aiPrediction}</span>
                                                <h3 className="text-3xl font-black text-slate-800 mt-3 uppercase tracking-tight">{forecastData.commodity}</h3>
                                                <p className="text-xs text-slate-400 font-bold leading-relaxed pr-8 mt-2 uppercase tracking-tight">{t?.outlook}</p>
                                            </div>

                                            <div className="space-y-4">
                                                {forecastData.forecast.map((f, i) => (
                                                    <div key={i} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 group transition-all hover:bg-white hover:shadow-xl hover:shadow-emerald-500/5">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-slate-400 border border-slate-100">
                                                                {t?.monthLabel}{f.month}
                                                            </div>
                                                            <div>
                                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t?.expectedPrice}</p>
                                                                <p className="text-xl font-black text-slate-800">₹{f.price.toLocaleString()}</p>
                                                            </div>
                                                        </div>
                                                        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-black text-xs uppercase tracking-widest ${f.trend === 'up' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                            {f.trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                                            {Math.abs(f.change)}%
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-8 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                                                <p className="text-[9px] text-amber-700 font-bold leading-relaxed text-center uppercase tracking-tight">
                                                    {t?.disclaimer}
                                                </p>
                                            </div>
                                        </div>
                                    ) : null}
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>

                    {/* Chart and News Sections */}
                    <div className="grid lg:grid-cols-3 gap-8 mb-12">
                        {/* Price Trend Chart */}
                        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-2xl transition-all duration-700">
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">
                                        {t?.trendAnalysis?.split(' ')[0]} <span className="text-emerald-600">{t?.trendAnalysis?.split(' ').slice(1).join(' ')}</span>
                                    </h3>
                                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">{t?.topMarkets}</p>
                                </div>
                                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-full border border-emerald-100">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="text-[9px] font-black text-emerald-700 uppercase tracking-[0.2em]">{t?.liveData}</span>
                                </div>
                            </div>
                            <div className="h-[400px]">
                                <Line data={chartData} options={chartOptions} />
                            </div>
                        </div>

                        {/* Market Updates / News */}
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-2xl transition-all duration-700">
                            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-6 flex items-center gap-2">
                                <span className="p-2 bg-slate-100 rounded-xl"><TrendingUp size={20} className="text-emerald-600" /></span>
                                {t?.latestUpdates?.split(' ')[0]} <span className="text-emerald-600">{t?.latestUpdates?.split(' ').slice(1).join(' ')}</span>
                            </h3>
                            <div className="space-y-6 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                                {news && news.length > 0 ? (
                                    news.map((item, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.1 }}
                                            className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100 group cursor-pointer hover:bg-emerald-50 hover:border-emerald-100 transition-all duration-300"
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest bg-white border border-slate-100 px-2.5 py-1 rounded-lg">
                                                    {item.category || t?.note || 'Market Note'}
                                                </span>
                                                <span className="text-[9px] font-bold text-slate-300">{item.time || t?.today || 'Today'}</span>
                                            </div>
                                            <p className="text-sm font-bold text-slate-700 leading-snug group-hover:text-emerald-900 transition-colors">
                                                {item.content || item.title}
                                            </p>
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="py-20 flex flex-col items-center justify-center opacity-30">
                                        <TrendingUp size={48} className="mb-4 text-slate-300" />
                                        <p className="text-xs font-black uppercase tracking-widest text-slate-400">{t?.noAlerts}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                </motion.div>
            </div>
        </div>
    );
};

const PriceCard = React.memo(({ item, onForecast, unit, btnText }) => (
    <div className="bg-white p-7 rounded-[2.5rem] border border-slate-200 group hover:border-emerald-500 transition-all duration-500 flex flex-col justify-between h-full">
        <div className="flex flex-col gap-5">
            <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-black text-slate-800 text-xl uppercase tracking-tight truncate flex-1" title={item.commodity}>
                            {item.commodity}
                        </h3>
                        {item.is_live === false && (
                            <span className="text-[8px] font-black bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full uppercase tracking-widest whitespace-nowrap">
                                Estimated
                            </span>
                        )}
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1.5">
                        <TrendingUp size={12} className="text-emerald-500 shrink-0" />
                        <span className="truncate">{item.market}, {item.district}</span>
                    </p>
                </div>
            </div>
            
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                    <Search size={10} className="text-slate-300" />
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{item.date}</p>
                </div>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onForecast();
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shrink-0"
                >
                    {btnText}
                </button>
            </div>
        </div>

        <div className="mt-8 flex items-baseline gap-1.5 pt-6 border-t border-slate-50">
            <span className="text-4xl font-black text-slate-900">₹{item.modal_price}</span>
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{unit}</span>
        </div>
    </div>
));

export default MarketInsights;
