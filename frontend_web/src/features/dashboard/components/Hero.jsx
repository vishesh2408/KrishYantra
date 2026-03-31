import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, UserPlus, Bell } from 'lucide-react';
import useAuth from '../../auth/hooks/useAuth';
import WeatherWidget from './WeatherWidget';
import { useLanguage } from '../../../context/LanguageContext';

const Hero = ({ onJoinClick }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { translations } = useLanguage();
    const t = translations?.dashboard || {};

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
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={() => navigate('/yield-predictor')}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-emerald-200 transition-all flex items-center justify-center gap-2"
                            >
                                {t.predictYield} <TrendingUp size={20} />
                            </button>

                            {user?.role === 'farmer' && (
                                <button
                                    onClick={onJoinClick}
                                    className="bg-white dark:bg-slate-800 border-2 border-emerald-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-slate-600 hover:bg-emerald-50 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-400 px-8 py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-2"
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

                            {/* Alert Card Mockup */}
                            <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-5 rounded-3xl border border-white/50 dark:border-slate-700/50">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-2 bg-red-100 text-red-500 rounded-full">
                                        <Bell size={18} />
                                    </div>
                                    <span className="font-bold text-slate-700">Recent Alerts</span>
                                </div>
                                <div className="space-y-3">
                                    <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-2xl text-sm text-slate-600 dark:text-slate-300 shadow-sm">
                                        ⚠️ Heavy rainfall predicted tomorrow. Secure irrigation.
                                    </div>
                                    <div className="bg-white/80 dark:bg-slate-900/80 p-3 rounded-2xl text-sm text-slate-600 dark:text-slate-300 shadow-sm">
                                        🌱 Optimal sowing window for Wheat opens next week.
                                    </div>
                                </div>
                            </div>

                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
