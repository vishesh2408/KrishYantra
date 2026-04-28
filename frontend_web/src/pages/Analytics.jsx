import React, { useState, useEffect, useMemo, useCallback, useContext } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../context/LanguageContext';
import { AuthContext } from '../features/auth/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/apiClient';
import {
    BarChart3, TrendingUp, Leaf, Droplets, Thermometer,
    Activity, Cloud, ChevronRight, RefreshCw, Loader2,
    CloudRain, Wind, Layers, Zap, Sprout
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
const WeatherTrendsChart = React.memo(({ weather, t }) => {
    if (!weather?.forecast?.length) {
        return <EmptyState icon={<Cloud />} title={t?.empty?.weather} desc={t?.empty?.weatherDesc} />;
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
                label: t?.charts?.temp,
                data: allHours.map(h => h.temp_c),
                borderColor: '#F59E0B',
                backgroundColor: 'rgba(245, 158, 11, 0.08)',
                tension: 0.4, fill: true,
                pointBackgroundColor: '#FFF', pointBorderColor: '#F59E0B',
                pointRadius: 3, pointHoverRadius: 6,
            },
            {
                label: t?.charts?.humidity,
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

const RainfallChart = React.memo(({ weather, t, language }) => {
    if (!weather?.forecast?.length) return null;

    const data = {
        labels: weather.forecast.map(d => {
            const dt = new Date(d.date);
            return dt.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        }),
        datasets: [
            {
                label: t?.charts?.precipitation,
                data: weather.forecast.map(d => d.totalprecip_mm),
                backgroundColor: ['rgba(59, 130, 246, 0.7)', 'rgba(99, 102, 241, 0.7)', 'rgba(139, 92, 246, 0.7)'],
                borderRadius: 12, borderSkipped: false,
            },
            {
                label: t?.charts?.rainChance,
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

const WindUVChart = ({ weather, t, language }) => {
    if (!weather?.forecast?.length) return null;

    const data = {
        labels: weather.forecast.map(d => new Date(d.date).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', { weekday: 'short' })),
        datasets: [
            {
                label: t?.charts?.wind,
                data: weather.forecast.map(d => d.maxwind_kph),
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4, fill: true,
                pointBackgroundColor: '#10B981', pointRadius: 5, pointHoverRadius: 8,
            },
            {
                label: t?.charts?.uv,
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
const YieldOverTimeChart = ({ records, t, language }) => {
    if (!records?.length) {
        return <EmptyState icon={<TrendingUp />} title={t?.empty?.yield} desc={t?.empty?.yieldDesc} />;
    }

    const sorted = [...records].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-15);
    const labels = sorted.map((r, i) => `${r.crop || (language === 'hi' ? 'फसल' : 'Crop')} ${t?.charts?.cropNum}${i + 1}`);

    const data = {
        labels,
        datasets: [
            {
                label: t?.charts?.predictedYield,
                data: sorted.map(r => r.predictedYield),
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                tension: 0.4, fill: true,
                pointBackgroundColor: '#FFF', pointBorderColor: '#10B981', pointBorderWidth: 2,
                pointRadius: 4, pointHoverRadius: 7,
            },
            ...(sorted.some(r => r.correctedYield) ? [{
                label: t?.charts?.correctedYield,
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

const YieldBySeasonChart = React.memo(({ records, t }) => {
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

    const colors = { 
        Kharif: '#10B981', Rabi: '#3B82F6', Zaid: '#F59E0B', Whole: '#8B5CF6', Unknown: '#94A3B8',
        [t?.charts?.kharif || 'Kharif']: '#10B981',
        [t?.charts?.rabi || 'Rabi']: '#3B82F6',
        [t?.charts?.zaid || 'Zaid']: '#F59E0B',
        [t?.charts?.whole || 'Whole Year']: '#8B5CF6'
    };

    const data = {
        labels: seasons.map(s => t?.charts?.[s.toLowerCase()] || s),
        datasets: [{
            label: t?.charts?.avgYieldLabel,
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
const SoilRadarChart = ({ records, t }) => {
    if (!records?.length) {
        return <EmptyState icon={<Layers />} title={t?.empty?.soil} desc={t?.empty?.soilDesc} />;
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
        labels: [
            t?.charts?.temp?.split(' ')[0] || 'Temperature',
            t?.charts?.humidity?.split(' ')[0] || 'Humidity',
            t?.charts?.nitrogenReq?.split(' ')[0] || 'Nitrogen', 
            t?.charts?.phosphorus?.split(' ')[0] || 'Phosphorus', 
            t?.charts?.potassium?.split(' ')[0] || 'Potassium', 
            t?.charts?.ph?.split(' ')[0] || 'pH'
        ],
        datasets: [
            {
                label: t?.charts?.latestTest,
                data: [latest.nitrogen, latest.phosphorus, latest.potassium, latest.ph * 10, latest.humidity, latest.temperature],
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                borderColor: '#10B981', borderWidth: 2,
                pointBackgroundColor: '#10B981', pointRadius: 4,
            },
            {
                label: t?.charts?.average,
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

const NPKTrendChart = ({ records, t }) => {
    if (!records?.length || records.length < 2) return null;

    const sorted = [...records].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-12);
    const labels = sorted.map((_, i) => `${t?.charts?.testNum}${i + 1}`);

    const data = {
        labels,
        datasets: [
            { label: t?.charts?.nitrogenReq || 'Nitrogen (N)', data: sorted.map(r => r.nitrogen), borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.08)', tension: 0.4, fill: false, pointRadius: 3 },
            { label: t?.charts?.phosphorus || 'Phosphorus (P)', data: sorted.map(r => r.phosphorus), borderColor: '#F59E0B', backgroundColor: 'rgba(245,158,11,0.08)', tension: 0.4, fill: false, pointRadius: 3 },
            { label: t?.charts?.potassium || 'Potassium (K)', data: sorted.map(r => r.potassium), borderColor: '#8B5CF6', backgroundColor: 'rgba(139,92,246,0.08)', tension: 0.4, fill: false, pointRadius: 3 },
        ]
    };

    return (
        <div className="h-72">
            <Line data={data} options={{ ...chartDefaults, interaction: { mode: 'index', intersect: false } }} />
        </div>
    );
};

const PHDistributionChart = ({ records, language }) => {
    if (!records?.length) return null;

    const ranges = { 
        [language === 'hi' ? 'अम्लीय (<6)' : 'Acidic (<6)']: 0, 
        [language === 'hi' ? 'हल्का अम्लीय (6-6.5)' : 'Slightly Acidic (6-6.5)']: 0, 
        [language === 'hi' ? 'तटस्थ (6.5-7.5)' : 'Neutral (6.5-7.5)']: 0, 
        [language === 'hi' ? 'हल्का क्षारीय (7.5-8)' : 'Slightly Alkaline (7.5-8)']: 0, 
        [language === 'hi' ? 'क्षारीय (>8)' : 'Alkaline (>8)']: 0 
    };
    records.forEach(r => {
        if (r.ph < 6) ranges[language === 'hi' ? 'अम्लीय (<6)' : 'Acidic (<6)']++;
        else if (r.ph < 6.5) ranges[language === 'hi' ? 'हल्का अम्लीय (6-6.5)' : 'Slightly Acidic (6-6.5)']++;
        else if (r.ph <= 7.5) ranges[language === 'hi' ? 'तटस्थ (6.5-7.5)' : 'Neutral (6.5-7.5)']++;
        else if (r.ph <= 8) ranges[language === 'hi' ? 'हल्का क्षारीय (7.5-8)' : 'Slightly Alkaline (7.5-8)']++;
        else ranges[language === 'hi' ? 'क्षारीय (>8)' : 'Alkaline (>8)']++;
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

const FertilizerDistributionChart = ({ records }) => {
    if (!records?.length) return null;

    const fertCounts = {};
    records.forEach(r => {
        const fert = r.fertilizerRecommended || r.correctedFertilizer || 'Unknown';
        fertCounts[fert] = (fertCounts[fert] || 0) + 1;
    });

    const sorted = Object.entries(fertCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const colors = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];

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

const FertilizerTimelineChart = ({ records, t }) => {
    if (!records?.length) {
        return <EmptyState icon={<Zap />} title={t?.empty?.fert} desc={t?.empty?.fertDesc} />;
    }

    const sorted = [...records].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-10);
    const labels = sorted.map((_, i) => `${t?.charts?.testNum}${i + 1}`);

    const data = {
        labels,
        datasets: [
            {
                label: t?.charts?.nitrogenReq,
                data: sorted.map(r => r.nitrogen),
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                yAxisID: 'y',
            },
            {
                label: t?.charts?.humidity,
                data: sorted.map(r => r.moisture),
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                yAxisID: 'y1',
            }
        ]
    };

    const options = {
        ...chartDefaults,
        scales: {
            y: {
                type: 'linear',
                display: true,
                position: 'left',
                grid: { color: '#F1F5F9' }
            },
            y1: {
                type: 'linear',
                display: true,
                position: 'right',
                grid: { drawOnChartArea: false },
                ticks: { callback: value => `${value}%` }
            }
        }
    };

    return (
        <div className="h-80">
            <Line data={data} options={options} />
        </div>
    );
};

const DiseasePrevalenceChart = ({ records }) => {
    if (!records?.length) return null;

    const diseaseCounts = {};
    records.forEach(r => {
        const name = r.diseaseName || t?.charts?.healthy || 'Healthy';
        diseaseCounts[name] = (diseaseCounts[name] || 0) + 1;
    });

    const sorted = Object.entries(diseaseCounts).sort((a,b) => b[1]-a[1]).slice(0, 5);
    const colors = ['#EF4444', '#F59E0B', '#3B82F6', '#10B981', '#8B5CF6'];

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

const ConfidenceTimelineChart = ({ records, t }) => {
    if (!records?.length) {
        return <EmptyState icon={<Sprout />} title={t?.empty?.disease} desc={t?.empty?.diseaseDesc} />;
    }

    const sorted = [...records].sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(-15);
    const labels = sorted.map((_, i) => `${t?.charts?.scanNum}${i + 1}`);

    const data = {
        labels,
        datasets: [
            {
                label: t?.charts?.confidenceTime,
                data: sorted.map(r => r.confidence * 100),
                borderColor: '#EF4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#FFF',
                pointBorderColor: '#EF4444',
            }
        ]
    };

    return (
        <div className="h-80">
            <Line data={data} options={{
                ...chartDefaults,
                scales: {
                    ...chartDefaults.scales,
                    y: { ...chartDefaults.scales.y, max: 100, ticks: { ...chartDefaults.scales.y.ticks, callback: v => `${v}%` } }
                }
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

const StatCard = ({ icon, label, value, trend, color, delay = 0 }) => {
    const isLongValue = String(value).length > 12;
    const isVeryLongValue = String(value).length > 20;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay }}
            className="bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-md transition-all flex flex-col justify-between"
        >
            <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-xl bg-gradient-to-br ${color} shrink-0`}>
                    {React.cloneElement(icon, { size: 16 })}
                </div>
                {trend && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${trend > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                    </span>
                )}
            </div>
            <div>
                <p className={`font-black text-slate-800 leading-tight break-words line-clamp-2 ${
                    isVeryLongValue ? 'text-sm' : isLongValue ? 'text-lg' : 'text-2xl'
                }`}>
                    {value}
                </p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
                    {label}
                </p>
            </div>
        </motion.div>
    );
};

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
    const { translations, language } = useLanguage();
    const t = translations?.analytics || {};
    const [activeTab, setActiveTab] = useState('weather');
    const [weather, setWeather] = useState(null);
    const [yieldRecords, setYieldRecords] = useState([]);
    const [soilRecords, setSoilRecords] = useState([]);
    const [fertilizerRecords, setFertilizerRecords] = useState([]);
    const [diseaseRecords, setDiseaseRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [location, setLocation] = useState({ lat: 28.61, lon: 77.20 });

    // Token is handled by api interceptor
    const { token } = useContext(AuthContext);

    // Fetch all data
    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [weatherRes, yieldRes, soilRes, fertRes, diseaseRes] = await Promise.allSettled([
                api.get(`/weather/detailed?lat=${location.lat}&lon=${location.lon}`),
                token ? api.get('/yield') : Promise.resolve(null),
                token ? api.get('/soil') : Promise.resolve(null),
                token ? api.get('/ai/fertilizer-history') : Promise.resolve(null),
                token ? api.get('/ai/disease-history') : Promise.resolve(null),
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
            if (fertRes.status === 'fulfilled' && fertRes.value?.data?.success) {
                setFertilizerRecords(fertRes.value.data.data || []);
            }
            if (diseaseRes.status === 'fulfilled' && diseaseRes.value?.data?.success) {
                setDiseaseRecords(diseaseRes.value.data.data || []);
            }
        } catch (err) {
            console.error('Analytics fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, [location, token]);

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
        const avgYieldValue = yieldRecords.length
            ? (yieldRecords.reduce((a, r) => a + r.predictedYield, 0) / yieldRecords.length).toFixed(1)
            : '--';
        const avgPHValue = soilRecords.length
            ? (soilRecords.reduce((a, r) => a + r.ph, 0) / soilRecords.length).toFixed(1)
            : '--';
        
        // Modal Fertilizer
        const fertMap = {};
        fertilizerRecords.forEach(f => {
            const name = f.fertilizerRecommended || 'Unknown';
            fertMap[name] = (fertMap[name] || 0) + 1;
        });
        const topFertName = Object.entries(fertMap).sort((a,b) => b[1]-a[1])[0]?.[0] || '--';

        // Top Disease
        const diseaseMap = {};
        diseaseRecords.forEach(d => {
            const name = d.diseaseName || t?.charts?.healthy || 'Healthy';
            diseaseMap[name] = (diseaseMap[name] || 0) + 1;
        });
        const topDiseaseName = Object.entries(diseaseMap).sort((a,b) => b[1]-a[1])[0]?.[0] || '--';

        return { 
            avgTemp, totalRain, avgYield: avgYieldValue, avgPH: avgPHValue, topFert: topFertName, topDisease: topDiseaseName,
            yieldCount: yieldRecords.length, 
            soilCount: soilRecords.length,
            fertCount: fertilizerRecords.length,
            diseaseCount: diseaseRecords.length
        };
    }, [weather, yieldRecords, soilRecords, fertilizerRecords, diseaseRecords]);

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
                                {t.title?.split(' ')[0]} <span className="text-emerald-600">{t.title?.split(' ').slice(1).join(' ')}</span>
                            </h1>
                            <p className="text-slate-500 mt-1 text-sm font-medium">
                                {t.subtitle}
                            </p>
                        </div>
                        <button
                            onClick={fetchData}
                            disabled={loading}
                            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-200 transition-all disabled:opacity-50"
                        >
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                            {t.refresh}
                        </button>
                    </div>
                </motion.div>

                {/* Summary Stats - Top Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-10">
                    <StatCard icon={<Thermometer />} label={t.avgTemp} value={`${stats.avgTemp}°C`} color="from-orange-400 to-orange-500 text-white" delay={0.1} />
                    <StatCard icon={<CloudRain />} label={t.totalRain} value={`${stats.totalRain}mm`} color="from-blue-400 to-blue-500 text-white" delay={0.2} />
                    <StatCard icon={<TrendingUp />} label={t.avgYield} value={stats.avgYield !== '--' ? `${stats.avgYield} T` : stats.avgYield} color="from-emerald-400 to-emerald-500 text-white" delay={0.3} />
                    <StatCard icon={<Droplets />} label={t.avgPH} value={stats.avgPH} color="from-cyan-400 to-cyan-500 text-white" delay={0.4} />
                    <StatCard icon={<Zap />} label={t.topFert} value={stats.topFert} color="from-indigo-400 to-indigo-500 text-white" delay={0.5} />
                    <StatCard icon={<Activity />} label={t.topDisease} value={stats.topDisease} color="from-rose-400 to-rose-500 text-white" delay={0.6} />
                </div>

                {/* Tabs Navigation */}
                <div className="flex overflow-x-auto pb-4 gap-3 no-scrollbar mb-8">
                    <TabButton active={activeTab === 'weather'} onClick={() => setActiveTab('weather')} icon={<Cloud size={18} />} label={t.weatherTab} />
                    <TabButton active={activeTab === 'yield'} onClick={() => setActiveTab('yield')} icon={<TrendingUp size={18} />} label={t.yieldTab} />
                    <TabButton active={activeTab === 'soil'} onClick={() => setActiveTab('soil')} icon={<Leaf size={18} />} label={t.soilTab} />
                    <TabButton active={activeTab === 'fertilizer'} onClick={() => setActiveTab('fertilizer')} icon={<Zap size={18} />} label={t.fertTab} />
                    <TabButton active={activeTab === 'disease'} onClick={() => setActiveTab('disease')} icon={<Activity size={18} />} label={t.diseaseTab} />
                </div>

                {/* Tab Contents */}
                <AnimatePresence mode="wait">
                    {activeTab === 'weather' && (
                        <motion.div key="weather" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="grid md:grid-cols-2 gap-8">
                            <ChartCard title={t?.charts?.temp} subtitle={t?.charts?.humidity} icon={<Thermometer />} className="md:col-span-2">
                                <WeatherTrendsChart weather={weather} t={t} />
                            </ChartCard>
                            <ChartCard title={t?.charts?.precipitation} subtitle={t?.charts?.rainChance} icon={<CloudRain />}>
                                <RainfallChart weather={weather} t={t} language={language} />
                            </ChartCard>
                            <ChartCard title={t?.charts?.wind} subtitle={t?.charts?.uv} icon={<Wind />}>
                                <WindUVChart weather={weather} t={t} language={language} />
                            </ChartCard>
                        </motion.div>
                    )}

                    {activeTab === 'yield' && (
                        <motion.div key="yield" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="grid md:grid-cols-2 gap-8">
                            <div className="grid grid-cols-2 gap-4 h-fit md:col-span-2">
                                <StatCard icon={<TrendingUp />} label={t.yieldCount} value={stats.yieldCount} color="from-emerald-400 to-emerald-500 text-white" />
                                <StatCard icon={<Sprout />} label={t.cropTab} value={yieldRecords[0]?.crop || '--'} color="from-blue-400 to-blue-500 text-white" />
                            </div>
                            <ChartCard title={t?.charts?.predictedYield} subtitle={t?.charts?.correctedYield} icon={<TrendingUp />} className="md:col-span-2">
                                <YieldOverTimeChart records={yieldRecords} t={t} language={language} />
                            </ChartCard>
                            <ChartCard title={t?.charts?.cropDist} icon={<Layers />}>
                                <CropDistributionChart records={yieldRecords} />
                            </ChartCard>
                            <ChartCard title={t?.charts?.yieldSeason} icon={<Cloud />}>
                                <YieldBySeasonChart records={yieldRecords} t={t} />
                            </ChartCard>
                        </motion.div>
                    )}

                    {activeTab === 'soil' && (
                        <motion.div key="soil" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="grid md:grid-cols-2 gap-8">
                            <div className="grid grid-cols-2 gap-4 h-fit md:col-span-2">
                                <StatCard icon={<Droplets />} label={t.soilCount} value={stats.soilCount} color="from-cyan-400 to-cyan-500 text-white" />
                                <StatCard icon={<Leaf />} label={t.avgPH} value={stats.avgPH} trend={-2} color="from-emerald-400 to-emerald-500 text-white" />
                            </div>
                            <ChartCard title={t?.charts?.soilComposition} subtitle={t?.charts?.latestTest} icon={<Layers />} className="md:col-span-2">
                                <SoilRadarChart records={soilRecords} t={t} />
                            </ChartCard>
                            <ChartCard title={t?.charts?.npkTrend} icon={<Activity />}>
                                <NPKTrendChart records={soilRecords} t={t} />
                            </ChartCard>
                            <ChartCard title={t?.charts?.phDist} icon={<Droplets />}>
                                <PHDistributionChart records={soilRecords} language={language} />
                            </ChartCard>
                            <ChartCard title={t?.charts?.cropRecs} subtitle={language === 'hi' ? 'मिट्टी के आंकड़ों पर आधारित' : 'Based on soil data'} icon={<Sprout />} className="md:col-span-2">
                                <CropRecommendationsChart records={soilRecords} />
                            </ChartCard>
                        </motion.div>
                    )}

                    {activeTab === 'fertilizer' && (
                        <motion.div key="fertilizer" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="grid md:grid-cols-2 gap-8">
                            <div className="grid grid-cols-2 gap-4 h-fit md:col-span-2">
                                <StatCard icon={<Zap />} label={t.fertHistory} value={stats.fertCount} color="from-indigo-400 to-indigo-500 text-white" />
                                <StatCard icon={<Sprout />} label={t.topFert} value={stats.topFert} color="from-emerald-400 to-emerald-500 text-white" />
                            </div>
                            <ChartCard title={t?.charts?.fertTimeline} subtitle={language === 'hi' ? 'अनुरोधित पोषक तत्व और नमी' : 'Requested nutrients & moisture'} icon={<Zap />} className="md:col-span-2">
                                <FertilizerTimelineChart records={fertilizerRecords} t={t} />
                            </ChartCard>
                            <ChartCard title={t?.charts?.fertUsage} icon={<BarChart3 />} className="md:col-span-2">
                                <FertilizerDistributionChart records={fertilizerRecords} />
                            </ChartCard>
                        </motion.div>
                    )}

                    {activeTab === 'disease' && (
                        <motion.div key="disease" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }} className="grid md:grid-cols-2 gap-8">
                            <div className="grid grid-cols-2 gap-4 h-fit md:col-span-2">
                                <StatCard icon={<TrendingUp />} label={t.diseaseScans} value={stats.diseaseCount} color="from-rose-400 to-rose-500 text-white" />
                                <StatCard icon={<Activity />} label={t.topDisease} value={stats.topDisease} color="from-orange-400 to-orange-500 text-white" />
                            </div>
                            <ChartCard title={t?.charts?.confidenceTime} subtitle={language === 'hi' ? 'समय के साथ स्कैन सटीकता' : 'Scan precision over time'} icon={<TrendingUp />} className="md:col-span-2">
                                <ConfidenceTimelineChart records={diseaseRecords} t={t} />
                            </ChartCard>
                            <ChartCard title={t?.charts?.diseasePrev} icon={<Activity />} className="md:col-span-2">
                                <DiseasePrevalenceChart records={diseaseRecords} />
                            </ChartCard>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

const EmptyStateContainer = ({ icon, title, desc }) => (
    <div className="flex flex-col items-center justify-center py-12 text-center h-full">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-4">
            {icon}
        </div>
        <p className="font-bold text-slate-700 mb-1">{title}</p>
        <p className="text-sm text-slate-400 max-w-xs">{desc}</p>
    </div>
);
