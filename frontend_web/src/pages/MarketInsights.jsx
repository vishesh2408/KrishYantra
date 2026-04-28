import React, { useState, useMemo, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Search, Filter } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { marketService } from '../features/market/services/marketService';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import SkeletonLoader from '../components/common/SkeletonLoader';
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

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const options = {
    responsive: true,
    plugins: {
        legend: {
            position: 'top',
        },
        title: {
            display: false,
        },
    },
    scales: {
        y: {
            beginAtZero: false,
        }
    }
};

const MarketInsights = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [prices, setPrices] = useState([]);
    const [news, setNews] = useState([]);
    const [trends, setTrends] = useState(null);
    const [loading, setLoading] = useState(true);
    const { showToast } = useToast();
    const { translations } = useLanguage();
    const t_m = translations?.market || {};

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const [priceRes, newsRes, trendRes] = await Promise.all([
                    marketService.getPrices(),
                    marketService.getNews(),
                    marketService.getTrends('Wheat') // Default trend for wheat
                ]);

                if (priceRes.success) setPrices(priceRes.data.slice(0, 6));
                if (newsRes.success) setNews(newsRes.data);
                if (trendRes.success) setTrends(trendRes.data);
            } catch (err) {
                console.error("Market data load failed", err);
                showToast("Failed to load market data", "error");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [showToast]);

    const priceChartData = useMemo(() => {
        if (!trends) return { labels: [], datasets: [] };
        return {
            labels: trends.map(t => t.date),
            datasets: [
                {
                    label: 'Price Trend (₹/Qt)',
                    data: trends.map(t => t.price),
                    borderColor: 'rgb(16, 185, 129)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        };
    }, [trends]);

    return (
        <div className="min-h-screen bg-slate-50 pt-24 px-4 sm:px-6 lg:px-8 pb-12">
            <Helmet>
                <title>Market Insights | KrishYantra</title>
            </Helmet>

            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                        <div>
                            <h1 className="text-4xl font-black text-slate-800 mb-2">
                                {t_m.title?.split(' ')[0] || "Market"} <span className="text-emerald-600">{t_m.title?.split(' ').slice(1).join(' ') || "Insights"}</span>
                            </h1>
                            <p className="text-lg text-slate-500">{t_m.subtitle || "Real-time mandi prices and agricultural trends."}</p>
                        </div>
                        <div className="flex gap-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    placeholder={t_m.searchPlaceholder || "Search crop..."}
                                    className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full md:w-64"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <button className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600">
                                <Filter size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Top Movers Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                        {loading ? (
                            [1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-2xl animate-pulse" />)
                        ) : (
                            prices.slice(0, 3).map(p => (
                                <PriceCard
                                    key={p._id}
                                    crop={p.commodity}
                                    price={`₹ ${p.modal_price}`}
                                    change={p.price_change || '0%'}
                                    trend={p.trend || 'up'}
                                    location={`${p.market}, ${p.state}`}
                                />
                            ))
                        )}
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Main Chart */}
                        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                             <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                <TrendingUp size={20} className="text-emerald-600" />
                                {t_m.priceTrends || t_m.trendAnalysis || "Price Trends (Historical)"}
                            </h3>
                            <div className="h-80 w-full flex items-center justify-center">
                                {loading ? (
                                    <div className="w-full h-full flex items-center justify-center bg-slate-50 rounded-xl">
                                        <SkeletonLoader count={1} />
                                    </div>
                                ) : trends ? (
                                    <Line data={priceChartData} options={options} />
                                ) : (
                                    <p className="text-slate-400 italic">{t_m.noPrices || "No trend data available"}</p>
                                )}
                            </div>
                        </div>

                        {/* News Feed */}
                         <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                            <h3 className="text-xl font-bold text-slate-800 mb-6">{t_m.latestUpdates || "Latest Updates"}</h3>
                            <div className="space-y-6">
                                {news.map(item => (
                                    <NewsItem key={item.id} item={item} />
                                ))}
                            </div>
                             <button className="w-full mt-6 py-2 text-sm font-bold text-slate-500 hover:text-emerald-600 border border-dashed border-slate-200 rounded-xl hover:bg-slate-50 transition-all">
                                {t_m.viewAll || "View All News"}
                            </button>
                        </div>
                    </div>

                </motion.div>
            </div>
        </div>
    );
};

const PriceCard = React.memo(({ crop, price, change, trend, location }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start">
            <div>
                <h3 className="font-bold text-slate-700 text-lg">{crop}</h3>
                <p className="text-xs text-slate-400">{location}</p>
            </div>
            <div className={`flex items-center gap-1 text-sm font-bold ${trend === 'up' ? 'text-emerald-500' : 'text-red-500'}`}>
                {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {change}
            </div>
        </div>
         <div className="mt-4">
            <span className="text-3xl font-black text-slate-800">{price}</span>
            <span className="text-sm text-slate-400 ml-1">{translations?.market?.unit || "/ Qt"}</span>
        </div>
    </div>
));

const NewsItem = React.memo(({ item }) => (
    <div className="border-b border-slate-50 last:border-0 pb-4 last:pb-0">
        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">{item.tag}</span>
        <h4 className="font-bold text-slate-700 mt-2 hover:text-emerald-600 cursor-pointer transition-colors">{item.title}</h4>
        <div className="flex justify-between items-center mt-2 text-xs text-slate-400">
            <span>{item.source}</span>
            <span>{item.time}</span>
        </div>
    </div>
));

export default MarketInsights;
