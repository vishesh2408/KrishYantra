import React, { useState, useEffect, useMemo, useCallback, useContext } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../context/LanguageContext';
import AuthContext from '../features/auth/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/apiClient';
import {
    BarChart3, TrendingUp, Leaf, Droplets, Thermometer,
    Activity, Cloud, ChevronRight, RefreshCw, Loader2,
    CloudRain, Wind, Layers, Zap
} from 'lucide-react';
import { Line, Bar, Radar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, RadialLinearScale, ArcElement,
    Title, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, RadialLinearScale, ArcElement,
    Title, Tooltip, Legend, Filler
);

// Removed local API_URL in favor of apiClient config

// Shared chart options
const chartDefaults = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: true, position: 'top', labels: { font: { family: 'Inter, sans-serif', size: 12, weight: 600 }, usePointStyle: true, padding: 16 } },
        tooltip: { backgroundColor: '#0F172A', titleFont: { family: 'Inter, sans-serif', weight: 700, size: 13 }, bodyFont: { family: 'Inter, sans-serif', size: 12 }, padding: 14, cornerRadius: 10, displayColors: true }
    },
    scales: {
        x: { grid: { display: false }, ticks: { font: { family: 'Inter, sans-serif', size: 11 }, color: '#94A3B8' } },
        y: { grid: { color: '#F1F5F9', lineWidth: 1 }, ticks: { font: { family: 'Inter, sans-serif', size: 11 }, color: '#94A3B8' }, beginAtZero: true }
    }
};

// ====================
// WEATHER CHARTS
// ====================
const WeatherTrendsChart = React.memo(({ weather }) => {
    if (!weather?.forecast?.length) {
        return <EmptyState icon={<Cloud />} title="No Weather Data" desc="Weather data will appear after loading." />;
    }

    const allHours = [];
    weather.forecast.forEach(day => {
        (day.hours || []).forEach(h => {
            allHours.push({ ...h, date: day.date });
        });
    });

    const labels = allHours.map((h, i) => {
        if (i === 0 || allHours[i - 1]?.date !== h.date) {
            return `${h.date?.slice(5)} ${h.time}`;
        }
        return h.time;
    });

    const data = {
        labels,
        datasets: [
            {
                label: 'Temperature (°C)',
                data: allHours.map(h => h.temp_c),
                borderColor: '#F59E0B',
                backgroundColor: 'rgba(245, 158, 11, 0.08)',
                tension: 0.4, fill: true,
                pointBackgroundColor: '#FFF', pointBorderColor: '#F59E0B',
                pointRadius: 3, pointHoverRadius: 6,
            },
            {
                label: 'Humidity (%)',
                data: allHours.map(h => h.humidity),
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.06)',
                tension: 0.4, fill: true,
                pointBackgroundColor: '#FFF', pointBorderColor: '#3B82F6',
                pointRadius: 2, pointHoverRadius: 5,
            }
        ]
    };

    return (
        <div className="h-80">
            <Line data={data} options={{ ...chartDefaults, interaction: { mode: 'index', intersect: false } }} />
        </div>
    );
});

const RainfallChart = React.memo(({ weather }) => {
    if (!weather?.forecast?.length) return null;

    const data = {
        labels: weather.forecast.map(d => {
            const dt = new Date(d.date);
            return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        }),
        datasets: [
            {
                label: 'Precipitation (mm)',
                data: weather.forecast.map(d => d.totalprecip_mm),
                backgroundColor: ['rgba(59, 130, 246, 0.7)', 'rgba(99, 102, 241, 0.7)', 'rgba(139, 92, 246, 0.7)'],
                borderRadius: 12, borderSkipped: false,
            },
            {
                label: 'Rain Chance (%)',
                data: weather.forecast.map(d => d.daily_chance_of_rain),
                backgroundColor: ['rgba(14, 165, 233, 0.4)', 'rgba(56, 189, 248, 0.4)', 'rgba(125, 211, 252, 0.4)'],
                borderRadius: 12, borderSkipped: false,
            }
        ]
    };

    return (
        <div className="h-72">
            <Bar data={data} options={{ ...chartDefaults, plugins: { ...chartDefaults.plugins, legend: { ...chartDefaults.plugins.legend, display: true } } }} />
        </div>
    );
});

const WindUVChart = ({ weather }) => {
    if (!weather?.forecast?.length) return null;

    const data = {
        labels: weather.forecast.map(d => new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' })),
        datasets: [
            {
                label: 'Max Wind (km/h)',
                data: weather.forecast.map(d => d.maxwind_kph),
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4, fill: true,
                pointBackgroundColor: '#10B981', pointRadius: 5, pointHoverRadius: 8,
            },
            {
                label: 'UV Index',
                data: weather.forecast.map(d => d.uv),
                borderColor: '#EF4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                tension: 0.4, fill: true,
                pointBackgroundColor: '#EF4444', pointRadius: 5, pointHoverRadius: 8,
            }
        ]
    };

    return (
        <div className="h-72">
            <Line data={data} options={chartDefaults} />
        </div>
    );
};

// ====================
// YIELD CHARTS
// ====================
const YieldOverTimeChart = ({ records }) => {
    if (!records?.length) {
        return <EmptyState icon={<TrendingUp />} title="No Yield Data" desc="Predict yields on the Yield Predictor page to see analytics." />;
    }

    const sorted = [...records].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-15);
    const labels = sorted.map((r, i) => `${r.crop || 'Crop'} #${i + 1}`);

    const data = {
        labels,
        datasets: [
            {
                label: 'Predicted Yield (tons)',
                data: sorted.map(r => r.predictedYield),
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                tension: 0.4, fill: true,
                pointBackgroundColor: '#FFF', pointBorderColor: '#10B981', pointBorderWidth: 2,
                pointRadius: 4, pointHoverRadius: 7,
            },
            ...(sorted.some(r => r.correctedYield) ? [{
                label: 'Corrected Yield (tons)',
                data: sorted.map(r => r.correctedYield || null),
                borderColor: '#8B5CF6',
                borderDash: [5, 5],
                pointBackgroundColor: '#8B5CF6', pointRadius: 4,
                tension: 0.3,
            }] : [])
        ]
    };

    return (
        <div className="h-80">
            <Line data={data} options={{ ...chartDefaults, interaction: { mode: 'index', intersect: false } }} />
        </div>
    );
};

const CropDistributionChart = ({ records }) => {
    if (!records?.length) return null;

    const cropCounts = {};
    records.forEach(r => {
        const crop = r.crop || r.cropType || 'Unknown';
        cropCounts[crop] = (cropCounts[crop] || 0) + 1;
    });

    const sortedCrops = Object.entries(cropCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const colors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

    const data = {
        labels: sortedCrops.map(([crop]) => crop),
        datasets: [{
            data: sortedCrops.map(([, count]) => count),
            backgroundColor: colors.slice(0, sortedCrops.length).map(c => c + 'CC'),
            borderColor: colors.slice(0, sortedCrops.length),
            borderWidth: 2,
            hoverOffset: 8,
        }]
    };

    return (
        <div className="h-72 flex justify-center">
            <Doughnut data={data} options={{
                responsive: true, maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { font: { family: 'Inter, sans-serif', size: 12, weight: 600 }, usePointStyle: true, padding: 12 } },
                    tooltip: chartDefaults.plugins.tooltip
                },
                cutout: '60%'
            }} />
        </div>
    );
};

const YieldBySeasonChart = React.memo(({ records }) => {
    if (!records?.length) return null;

    const seasonData = {};
    records.forEach(r => {
        const season = r.season || 'Unknown';
        if (!seasonData[season]) seasonData[season] = [];
        seasonData[season].push(r.predictedYield);
    });

    const seasons = Object.keys(seasonData);
    const avgYields = seasons.map(s => {
        const yields = seasonData[s];
        return +(yields.reduce((a, b) => a + b, 0) / yields.length).toFixed(2);
    });

    const colors = { Kharif: '#10B981', Rabi: '#3B82F6', Zaid: '#F59E0B', Whole: '#8B5CF6', Unknown: '#94A3B8' };

    const data = {
        labels: seasons,
        datasets: [{
            label: 'Average Yield (tons)',
            data: avgYields,
            backgroundColor: seasons.map(s => (colors[s] || '#94A3B8') + '99'),
            borderColor: seasons.map(s => colors[s] || '#94A3B8'),
            borderWidth: 2, borderRadius: 12, borderSkipped: false,
        }]
    };

    return (
        <div className="h-72">
            <Bar data={data} options={chartDefaults} />
        </div>
    );
});

// ====================
// SOIL CHARTS
// ====================
const SoilRadarChart = ({ records }) => {
    if (!records?.length) {
        return <EmptyState icon={<Layers />} title="No Soil Data" desc="Get crop recommendations on the Crop Advisor page to see soil analytics." />;
    }

    const latest = records[0];
    const avg = {
        nitrogen: +(records.reduce((a, r) => a + r.nitrogen, 0) / records.length).toFixed(1),
        phosphorus: +(records.reduce((a, r) => a + r.phosphorus, 0) / records.length).toFixed(1),
        potassium: +(records.reduce((a, r) => a + r.potassium, 0) / records.length).toFixed(1),
        ph: +(records.reduce((a, r) => a + r.ph, 0) / records.length).toFixed(1),
        humidity: +(records.reduce((a, r) => a + r.humidity, 0) / records.length).toFixed(1),
        temperature: +(records.reduce((a, r) => a + r.temperature, 0) / records.length).toFixed(1),
    };

    const data = {
        labels: ['Nitrogen', 'Phosphorus', 'Potassium', 'pH ×10', 'Humidity', 'Temperature'],
        datasets: [
            {
                label: 'Latest Test',
                data: [latest.nitrogen, latest.phosphorus, latest.potassium, latest.ph * 10, latest.humidity, latest.temperature],
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                borderColor: '#10B981', borderWidth: 2,
                pointBackgroundColor: '#10B981', pointRadius: 4,
            },
            {
                label: 'Average',
                data: [avg.nitrogen, avg.phosphorus, avg.potassium, avg.ph * 10, avg.humidity, avg.temperature],
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                borderColor: '#6366F1', borderWidth: 2, borderDash: [4, 4],
                pointBackgroundColor: '#6366F1', pointRadius: 3,
            }
        ]
    };

    return (
        <div className="h-80 flex justify-center">
            <Radar data={data} options={{
                responsive: true, maintainAspectRatio: false,
                scales: { r: { beginAtZero: true, grid: { color: '#E2E8F0' }, angleLines: { color: '#E2E8F0' }, pointLabels: { font: { family: 'Inter, sans-serif', size: 12, weight: 600 }, color: '#475569' }, ticks: { display: false } } },
                plugins: { legend: chartDefaults.plugins.legend, tooltip: chartDefaults.plugins.tooltip }
            }} />
        </div>
    );
};

const NPKTrendChart = ({ records }) => {
    if (!records?.length || records.length < 2) return null;

    const sorted = [...records].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-12);
    const labels = sorted.map((_, i) => `Test #${i + 1}`);

    const data = {
        labels,
        datasets: [
            { label: 'Nitrogen (N)', data: sorted.map(r => r.nitrogen), borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.08)', tension: 0.4, fill: false, pointRadius: 3 },
            { label: 'Phosphorus (P)', data: sorted.map(r => r.phosphorus), borderColor: '#F59E0B', backgroundColor: 'rgba(245,158,11,0.08)', tension: 0.4, fill: false, pointRadius: 3 },
            { label: 'Potassium (K)', data: sorted.map(r => r.potassium), borderColor: '#8B5CF6', backgroundColor: 'rgba(139,92,246,0.08)', tension: 0.4, fill: false, pointRadius: 3 },
        ]
    };

    return (
        <div className="h-72">
            <Line data={data} options={{ ...chartDefaults, interaction: { mode: 'index', intersect: false } }} />
        </div>
    );
};

const PHDistributionChart = ({ records }) => {
    if (!records?.length) return null;

    const ranges = { 'Acidic (<6)': 0, 'Slightly Acidic (6-6.5)': 0, 'Neutral (6.5-7.5)': 0, 'Slightly Alkaline (7.5-8)': 0, 'Alkaline (>8)': 0 };
    records.forEach(r => {
        if (r.ph < 6) ranges['Acidic (<6)']++;
        else if (r.ph < 6.5) ranges['Slightly Acidic (6-6.5)']++;
        else if (r.ph <= 7.5) ranges['Neutral (6.5-7.5)']++;
        else if (r.ph <= 8) ranges['Slightly Alkaline (7.5-8)']++;
        else ranges['Alkaline (>8)']++;
    });

    const activeRanges = Object.entries(ranges).filter(([, v]) => v > 0);
    const phColors = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6'];

    const data = {
        labels: activeRanges.map(([label]) => label),
        datasets: [{
            data: activeRanges.map(([, count]) => count),
            backgroundColor: phColors.slice(0, activeRanges.length).map(c => c + 'BB'),
            borderColor: phColors.slice(0, activeRanges.length),
            borderWidth: 2, borderRadius: 12, borderSkipped: false,
        }]
    };

    return (
        <div className="h-72">
            <Bar data={data} options={chartDefaults} />
        </div>
    );
};

const CropRecommendationsChart = ({ records }) => {
    if (!records?.length) return null;

    const cropCounts = {};
    records.forEach(r => {
        const crop = r.cropRecommended || r.correctedCrop || 'Unknown';
        cropCounts[crop] = (cropCounts[crop] || 0) + 1;
    });

    const sorted = Object.entries(cropCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const colors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

    const data = {
        labels: sorted.map(([c]) => c),
        datasets: [{
            data: sorted.map(([, v]) => v),
            backgroundColor: colors.map(c => c + 'CC'),
            borderColor: colors,
            borderWidth: 2, hoverOffset: 6,
        }]
    };

    return (
        <div className="h-72 flex justify-center">
            <Doughnut data={data} options={{
                responsive: true, maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { font: { family: 'Inter, sans-serif', size: 12, weight: 600 }, usePointStyle: true, padding: 12 } },
                    tooltip: chartDefaults.plugins.tooltip
                },
                cutout: '55%'
            }} />
        </div>
    );
};

// ====================
// COMMON COMPONENTS
// ====================
const EmptyState = ({ icon, title, desc }) => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-4">
            {icon}
        </div>
        <p className="font-bold text-slate-700 mb-1">{title}</p>
        <p className="text-sm text-slate-400 max-w-xs">{desc}</p>
    </div>
);

const ChartCard = ({ title, subtitle, icon, children, delay = 0, className = '' }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay }}
        className={`bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden ${className}`}
    >
        <div className="px-6 pt-5 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl text-emerald-600">
                    {icon}
                </div>
                <div>
                    <h3 className="font-bold text-slate-800 text-base">{title}</h3>
                    {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
                </div>
            </div>
        </div>
        <div className="p-5">
            {children}
        </div>
    </motion.div>
);

const StatCard = ({ icon, label, value, trend, color, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay }}
        className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all"
    >
        <div className="flex items-start justify-between mb-3">
            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${color}`}>
                {icon}
            </div>
            {trend && (
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${trend > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                    {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                </span>
            )}
        </div>
        <p className="text-2xl font-black text-slate-800">{value}</p>
        <p className="text-xs text-slate-400 font-medium mt-1">{label}</p>
    </motion.div>
);

const TabButton = React.memo(({ active, onClick, icon, label }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${active
            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200'
            : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'
            }`}
    >
        {icon} {label}
    </button>
));

// ====================
// MAIN ANALYTICS PAGE
// ====================
export default function Analytics() {
    const { translations } = useLanguage();
    const t = translations?.analytics || {};
    const [activeTab, setActiveTab] = useState('weather');
    const [weather, setWeather] = useState(null);
    const [yieldRecords, setYieldRecords] = useState([]);
    const [soilRecords, setSoilRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [location, setLocation] = useState({ lat: 28.61, lon: 77.20 });

    // Token is handled by api interceptor
    const { token } = useContext(AuthContext);

    // Fetch all data
    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [weatherRes, yieldRes, soilRes] = await Promise.allSettled([
                api.get(`/weather/detailed?lat=${location.lat}&lon=${location.lon}`),
                token ? api.get('/yield') : Promise.resolve(null),
                token ? api.get('/soil') : Promise.resolve(null),
            ]);

            if (weatherRes.status === 'fulfilled' && weatherRes.value?.data?.success) {
                setWeather(weatherRes.value.data.data);
            }
            if (yieldRes.status === 'fulfilled' && yieldRes.value?.data?.success) {
                setYieldRecords(yieldRes.value.data.data || []);
            }
            if (soilRes.status === 'fulfilled' && soilRes.value?.data?.success) {
                setSoilRecords(soilRes.value.data.data || []);
            }
        } catch (err) {
            console.error('Analytics fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, [location, token, headers]);

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
                () => { } // use default Delhi
            );
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Stats summaries
    const stats = useMemo(() => {
        const avgTemp = weather?.forecast?.length
            ? (weather.forecast.reduce((a, d) => a + d.avgtemp_c, 0) / weather.forecast.length).toFixed(1)
            : '--';
        const totalRain = weather?.forecast?.reduce((a, d) => a + d.totalprecip_mm, 0)?.toFixed(1) || '0';
        const avgYield = yieldRecords.length
            ? (yieldRecords.reduce((a, r) => a + r.predictedYield, 0) / yieldRecords.length).toFixed(1)
            : '--';
        const avgPH = soilRecords.length
            ? (soilRecords.reduce((a, r) => a + r.ph, 0) / soilRecords.length).toFixed(1)
            : '--';

        return { avgTemp, totalRain, avgYield, avgPH, yieldCount: yieldRecords.length, soilCount: soilRecords.length };
    }, [weather, yieldRecords, soilRecords]);

    return (
        <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-16 px-4 sm:px-6">
            <Helmet>
                <title>{t.title || 'Analytics & Insights'} | KrishYantra</title>
                <meta name="description" content="Data visualization and analytics for weather trends, yield predictions, and soil health metrics." />
            </Helmet>

            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
                                <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl text-white">
                                    <BarChart3 size={24} />
                                </div>
                                {t.title || 'Analytics & Insights'}
                            </h1>
                            <p className="text-slate-500 mt-1 text-sm font-medium">
                                {t.subtitle || 'Visualize weather trends, yield predictions, and soil health metrics'}
                            </p>
                        </div>
                        <button
                            onClick={fetchData}
                            disabled={loading}
                            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-200 transition-all disabled:opacity-50"
                        >
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                            {t.refresh || 'Refresh Data'}
                        </button>
                    </div>
                </motion.div>

                {/* Summary Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                    <StatCard icon={<Thermometer size={18} className="text-white" />} label={t.avgTemp || "Avg Temperature"} value={`${stats.avgTemp}°C`} color="from-amber-400 to-orange-500" delay={0} />
                    <StatCard icon={<CloudRain size={18} className="text-white" />} label={t.totalRain || "Total Rainfall"} value={`${stats.totalRain}mm`} color="from-blue-400 to-blue-600" delay={0.05} />
                    <StatCard icon={<TrendingUp size={18} className="text-white" />} label={t.avgYield || "Avg Yield"} value={`${stats.avgYield}t`} color="from-emerald-400 to-emerald-600" delay={0.1} />
                    <StatCard icon={<Activity size={18} className="text-white" />} label={t.avgPH || "Avg Soil pH"} value={stats.avgPH} color="from-violet-400 to-purple-600" delay={0.15} />
                    <StatCard icon={<Leaf size={18} className="text-white" />} label={t.yieldCount || "Yield Predictions"} value={stats.yieldCount} color="from-teal-400 to-cyan-600" delay={0.2} />
                    <StatCard icon={<Layers size={18} className="text-white" />} label={t.soilCount || "Soil Tests"} value={stats.soilCount} color="from-pink-400 to-rose-600" delay={0.25} />
                </div>

                {/* Tab Navigation */}
                <div className="flex flex-wrap gap-3 mb-8">
                    <TabButton active={activeTab === 'weather'} onClick={() => setActiveTab('weather')} icon={<Cloud size={16} />} label={t.weatherTab || "Weather Trends"} />
                    <TabButton active={activeTab === 'yield'} onClick={() => setActiveTab('yield')} icon={<TrendingUp size={16} />} label={t.yieldTab || "Yield Predictions"} />
                    <TabButton active={activeTab === 'soil'} onClick={() => setActiveTab('soil')} icon={<Layers size={16} />} label={t.soilTab || "Soil Health"} />
                </div>

                {/* Charts Grid */}
                {loading ? (
                    <div className="flex items-center justify-center py-24">
                        <Loader2 size={40} className="animate-spin text-emerald-500" />
                    </div>
                ) : (
                    <AnimatePresence mode="wait">
                        {activeTab === 'weather' && (
                            <motion.div key="weather" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <ChartCard title="Temperature & Humidity Trends" subtitle="Hourly forecast over 3 days" icon={<Thermometer size={18} />} delay={0}>
                                    <WeatherTrendsChart weather={weather} />
                                </ChartCard>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <ChartCard title="Rainfall Forecast" subtitle="Precipitation & rain probability" icon={<CloudRain size={18} />} delay={0.1}>
                                        <RainfallChart weather={weather} />
                                    </ChartCard>
                                    <ChartCard title="Wind & UV Index" subtitle="3-day forecast" icon={<Wind size={18} />} delay={0.15}>
                                        <WindUVChart weather={weather} />
                                    </ChartCard>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'yield' && (
                            <motion.div key="yield" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <ChartCard title="Yield Predictions Over Time" subtitle="Your prediction history" icon={<TrendingUp size={18} />} delay={0}>
                                    <YieldOverTimeChart records={yieldRecords} />
                                </ChartCard>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <ChartCard title="Crop Distribution" subtitle="Crops you've predicted yields for" icon={<Leaf size={18} />} delay={0.1}>
                                        <CropDistributionChart records={yieldRecords} />
                                    </ChartCard>
                                    <ChartCard title="Average Yield by Season" subtitle="Seasonal comparison" icon={<Zap size={18} />} delay={0.15}>
                                        <YieldBySeasonChart records={yieldRecords} />
                                    </ChartCard>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'soil' && (
                            <motion.div key="soil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <ChartCard title="Soil Health Profile" subtitle="Latest vs. average values" icon={<Activity size={18} />} delay={0} className="md:row-span-2">
                                        <SoilRadarChart records={soilRecords} />
                                    </ChartCard>
                                    <ChartCard title="pH Distribution" subtitle="Acidity/alkalinity of your soil samples" icon={<Droplets size={18} />} delay={0.1}>
                                        <PHDistributionChart records={soilRecords} />
                                    </ChartCard>
                                    <ChartCard title="Crop Recommendations" subtitle="Most recommended crops from soil analysis" icon={<Leaf size={18} />} delay={0.15}>
                                        <CropRecommendationsChart records={soilRecords} />
                                    </ChartCard>
                                </div>
                                <ChartCard title="NPK Nutrient Trends" subtitle="Nitrogen, phosphorus & potassium across tests" icon={<Layers size={18} />} delay={0.2}>
                                    <NPKTrendChart records={soilRecords} />
                                </ChartCard>
                            </motion.div>
                        )}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
}
