import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, UserPlus, Bell } from 'lucide-react';
import useAuth from '../../auth/hooks/useAuth';
import WeatherWidget from './WeatherWidget';
import { useLanguage } from '../../../context/LanguageContext';
import axios from 'axios';
import { AnimatePresence } from 'framer-motion';
import heroBg from '../../../assets/images/hero.png';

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
        <section className="relative pt-20 pb-10 lg:pt-28 lg:pb-24 overflow-hidden">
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
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 lg:px-6 lg:py-2.5 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-2 sm:w-fit whitespace-nowrap"
                            >
                                {t.predictYield} <TrendingUp size={20} />
                            </button>

                            {user?.role === 'farmer' && (
                                <button
                                    onClick={onJoinClick}
                                    className="bg-white dark:bg-slate-800 border-2 border-emerald-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-slate-600 hover:bg-emerald-50 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-400 px-5 py-2 lg:px-6 lg:py-2.5 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-2 sm:w-fit whitespace-nowrap"
                                >
                                    {t.joinAgronomist || (language === 'hi' ? 'एग्रोनोमिस्ट के रूप में जुड़ें' : "Join as Agronomist")} <UserPlus size={20} />
                                </button>
                            )}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="relative rounded-[3.5rem] overflow-hidden shadow-2xl border border-emerald-100/20"
                    >
                        {/* Wheat Field Background - Now Outside/Below the container */}
                        <img 
                            src={heroBg} 
                            alt="Background" 
                            className="absolute inset-0 w-full h-full object-cover" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 to-transparent z-0" />

                        {/* Main Container - Now a Glassy Card floating on the background */}
                        <div className="aspect-square relative p-4 flex flex-col justify-center gap-3 z-10 backdrop-blur-[2px]">
                            {/* Weather Widget Wrapper */}
                            <div className="relative z-10 scale-[0.95]">
                                <WeatherWidget />
                            </div>

                            {/* Recent Alerts Section - Glass Style */}
                            {alerts.length > 0 && (
                                <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-4 rounded-[2.5rem] border border-white/40 dark:border-slate-800/40 shadow-lg relative overflow-hidden z-10 scale-[0.95]">
                                    <div className="flex items-center justify-between mb-2 relative z-10">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-emerald-100/50 dark:bg-emerald-900/30 rounded-full text-emerald-800 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50">
                                                <Bell size={18} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-slate-800 dark:text-slate-200 text-[10px] tracking-wider">{t.recentAlerts || (language === 'hi' ? 'हालिया अलर्ट' : "Recent alerts")}</span>
                                                    <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"></span>
                                                </div>
                                                <p className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">
                                                    {translations?.forms?.common?.lastUpdated || "Last updated"}: {alerts.length > 0 ? new Date(Math.max(...alerts.map(a => new Date(a.createdAt)))).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : '---'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="relative h-[195px] overflow-hidden">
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
                                                            <div key={item._id} className="bg-emerald-50/60 dark:bg-emerald-900/20 backdrop-blur-sm p-3 rounded-2xl text-sm border border-white/50 dark:border-slate-800/50 shadow-sm flex gap-4">
                                                            <div className="flex flex-col items-center justify-center border-r border-emerald-200/50 dark:border-emerald-800/50 pr-3 min-w-[50px] shrink-0">
                                                                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-tighter">{translations?.forms?.common?.live || "Live"}</span>
                                                                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                                                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                                                                </span>
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="font-bold text-slate-800 dark:text-slate-200 mb-0.5 truncate">{item.title}</p>
                                                                <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-tight line-clamp-2">{item.message}</p>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    [0, 1].map(offset => {
                                                        const idx = (activeAlertIndex + offset) % alerts.length;
                                                        const item = alerts[idx];
                                                        return (
                                                            <div key={item._id} className="bg-emerald-50/60 backdrop-blur-sm p-3 rounded-2xl text-sm border border-white/50 shadow-sm flex gap-4">
                                                                <div className="flex flex-col items-center justify-center border-r border-emerald-200/50 pr-3 min-w-[50px] shrink-0">
                                                                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">{translations?.forms?.common?.live || "Live"}</span>
                                                                    <span className="text-[11px] font-semibold text-slate-500">
                                                                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                                                                    </span>
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="font-bold text-slate-800 mb-0.5 truncate">{item.title}</p>
                                                                    <p className="text-slate-600 text-[11px] leading-tight line-clamp-2">{item.message}</p>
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
