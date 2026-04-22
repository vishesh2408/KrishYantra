import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, UserPlus, Bell } from 'lucide-react';
import useAuth from '../../auth/hooks/useAuth';
import WeatherWidget from './WeatherWidget';
import { useLanguage } from '../../../context/LanguageContext';
import axios from 'axios';
import { AnimatePresence } from 'framer-motion';

const Hero = ({ onJoinClick }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { translations, language } = useLanguage();
    const t = translations?.dashboard || {};
    const [alerts, setAlerts] = useState([]);
    const [activeAlertIndex, setActiveAlertIndex] = useState(0);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const res = await axios.get(`${API_URL}/alerts?lang=${language}`);
                if (res.data.success) {
                    setAlerts(res.data.data);
                }
            } catch (err) {
                console.error("Alerts fetch error", err);
            }
        };
        fetchAlerts();
    }, [language, API_URL]);

    useEffect(() => {
        if (alerts.length > 2) {
            const timer = setInterval(() => {
                setActiveAlertIndex(current => (current + 1) % alerts.length);
            }, 5000);
            return () => clearInterval(timer);
        }
    }, [alerts]);

    return (
        <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-32 overflow-hidden">
            {/* Background Orbs */}
            <div className="absolute top-0 -left-20 w-72 h-72 bg-emerald-200/30 dark:bg-emerald-900/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 -right-20 w-96 h-96 bg-green-200/20 dark:bg-slate-900/50 rounded-full blur-3xl" />

            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        {user && (
                            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full text-sm font-bold mb-6 border border-emerald-100">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                {translations?.nav?.welcome}, {user.name?.split(' ')[0]}!
                            </div>
                        )}
                        <h1 className="text-5xl lg:text-7xl font-black text-slate-900 dark:text-white leading-[1.1] mb-6">
                            {t.heroTitle} <span className="text-emerald-600 dark:text-emerald-400">KrishYantra</span>
                        </h1>
                        <p className="text-lg text-slate-600 mb-8 max-w-lg leading-relaxed">
                            {t.heroSubtitle}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 max-w-xs sm:max-w-sm lg:max-w-md">
                            <button
                                onClick={() => navigate('/yield-predictor')}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 lg:px-6 lg:py-2.5 rounded-2xl font-bold text-lg shadow-xl shadow-emerald-200 transition-all flex items-center justify-center gap-2 sm:w-fit whitespace-nowrap"
                            >
                                {t.predictYield} <TrendingUp size={20} />
                            </button>

                            {user?.role === 'farmer' && (
                                <button
                                    onClick={onJoinClick}
                                    className="bg-white dark:bg-slate-800 border-2 border-emerald-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-slate-600 hover:bg-emerald-50 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-400 px-5 py-2 lg:px-6 lg:py-2.5 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-2 sm:w-fit whitespace-nowrap"
                                >
                                    Join as Agronomist <UserPlus size={20} />
                                </button>
                            )}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="relative"
                    >
                        <div className="aspect-square bg-gradient-to-br from-emerald-100 to-green-50 dark:from-slate-800 dark:to-slate-900 rounded-[3rem] overflow-hidden shadow-2xl relative p-8 flex flex-col justify-center gap-6 border dark:border-slate-700">

                            {/* Live Weather Widget */}
                            <WeatherWidget />

                            {/* Dynamic Alert Section */}
                            {alerts.length > 0 && (
                                <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-md p-6 rounded-[2rem] border border-white/50 dark:border-slate-700/50 shadow-inner">
                                    <div className="flex items-center justify-between mb-5">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2.5 bg-red-50 dark:bg-red-950/30 text-rose-500 rounded-2xl border border-red-100 dark:border-red-900/50 shadow-sm">
                                                <Bell size={20} className="animate-bounce" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-black text-slate-800 dark:text-slate-100 uppercase text-xs tracking-widest">Recent Alerts</span>
                                                    <span className="flex h-1.5 w-1.5">
                                                        <span className="animate-ping absolute inline-flex h-1.5 w-1.5 rounded-full bg-red-400 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-slate-400 font-bold tracking-tight">
                                                    Last Updated: {alerts.length > 0 ? new Date(Math.max(...alerts.map(a => new Date(a.createdAt)))).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '---'}
                                                </p>
                                            </div>
                                        </div>
                                        {alerts.length > 2 && (
                                            <div className="bg-slate-100 dark:bg-slate-700/50 px-2 py-1 rounded-lg">
                                                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400">{activeAlertIndex + 1} <span className="opacity-40">/</span> {alerts.length}</span>
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div className="relative h-[185px] overflow-hidden">
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={activeAlertIndex}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -20 }}
                                                transition={{ duration: 0.5 }}
                                                className="space-y-3"
                                            >
                                                {alerts.length <= 2 ? (
                                                    alerts.map((item) => (
                                                        <div key={item._id} className="bg-white/80 dark:bg-slate-900/80 p-4 rounded-2xl text-sm shadow-sm border border-slate-100 dark:border-slate-800 hover:border-emerald-200 transition-colors flex gap-4">
                                                            <div className="flex flex-col items-center justify-center border-r border-slate-100 dark:border-slate-700 pr-3 min-w-[50px]">
                                                                <span className="text-[10px] font-black text-emerald-600 uppercase italic">Live</span>
                                                                <span className="text-[11px] font-bold text-slate-400">
                                                                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-slate-800 dark:text-slate-100 mb-0.5">{item.title}</p>
                                                                <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">{item.message}</p>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    [0, 1].map(offset => {
                                                        const idx = (activeAlertIndex + offset) % alerts.length;
                                                        const item = alerts[idx];
                                                        return (
                                                            <div key={item._id} className="bg-white/80 dark:bg-slate-900/80 p-4 rounded-2xl text-sm shadow-sm border border-slate-100 dark:border-slate-800 flex gap-4">
                                                                <div className="flex flex-col items-center justify-center border-r border-slate-100 dark:border-slate-700 pr-3 min-w-[50px]">
                                                                    <span className="text-[10px] font-black text-emerald-600 uppercase italic">Live</span>
                                                                    <span className="text-[11px] font-bold text-slate-400">
                                                                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                                                                    </span>
                                                                </div>
                                                                <div>
                                                                    <p className="font-bold text-slate-800 dark:text-slate-100 mb-0.5">{item.title}</p>
                                                                    <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">{item.message}</p>
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>
                                </div>
                            )}

                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
